"""Writes docs/screenshots.json, the plan for the README's screenshots (see hass-screenshots).

A January evening at 21:40 with the next day's prices out, dear until the night. A made-up family car waits for the
cheapest quarters of the night, and a small one on always on is charging. Run it after changing the data, then shoot:
python3 docs/screenshots.py && npm run shoot -- <this repo> in hass-screenshots.
"""

import json
import random
from datetime import UTC, datetime, timedelta, timezone
from pathlib import Path

random.seed(20270121)
LOCAL = timezone(timedelta(hours=2))
CLOCK = datetime(2027, 1, 21, 21, 40, tzinfo=LOCAL)
MIDNIGHT = CLOCK.replace(hour=0, minute=0)
QUARTER = timedelta(minutes=15)
DOMAIN = "ev_charge_planner"
DAY_LIMIT, NIGHT_LIMIT = 10, 20
READY_BY = MIDNIGHT + timedelta(days=1, hours=7)
EVERY_DAY = list(range(7))

# The price in c/kWh at hours from the day's midnight, with straight lines between them.
CURVE = [(0, 9), (4, 7), (8, 21), (11, 15), (14, 13), (18, 31), (20, 27), (22, 16), (26, 7), (28, 6), (30, 11), (32, 26), (35, 19)]
CURVE += [(38, 14), (42, 29), (44, 24), (48, 12)]

PROGRAMS = [
    {
        "id": "morning",
        "name": "Ready by morning",
        "base": {"kind": "price", "limit": DAY_LIMIT},
        "periods": [
            {
                "days": EVERY_DAY,
                "start": "21:00",
                "end": "07:00",
                "rule": {"kind": "ready", "limit": NIGHT_LIMIT, "target": "percent", "amount": 90},
            },
            {"days": [5, 6], "start": "11:00", "end": "16:00", "rule": {"kind": "always"}},
        ],
    },
    {"id": "cheap", "name": "Only when cheap", "base": {"kind": "price", "limit": DAY_LIMIT}, "periods": []},
]


def iso(moment: datetime) -> str:
    return moment.astimezone(UTC).isoformat()


def price(hour: float) -> float:
    after = next(index for index, (at, _) in enumerate(CURVE) if at > hour)
    (x0, y0), (x1, y1) = CURVE[after - 1], CURVE[after]
    return round(y0 + (hour - x0) / (x1 - x0) * (y1 - y0) + random.uniform(-0.9, 0.9), 2)


PRICES = {MIDNIGHT + QUARTER * index: price(index / 4) for index in range(192)}
NOW = CLOCK.replace(minute=30)


def night(moment: datetime) -> bool:
    return moment.hour >= 21 or moment.hour < 7


def cheapest(count: int) -> list[datetime]:
    free = [slot for slot, cost in PRICES.items() if NOW <= slot < READY_BY - QUARTER and cost < NIGHT_LIMIT]
    return sorted(sorted(free, key=lambda slot: PRICES[slot])[:count])


def cost(slots: list[datetime], power: float) -> float:
    return round(sum(PRICES[slot] for slot in slots) * power / 4 / 100, 2)


def sessions(power: float) -> list[dict]:
    """Two weeks of nights, some of them skipped, and a short charge on some days."""
    found = []
    for back in range(13, -1, -1):
        if back in (4, 9):
            continue
        start = MIDNIGHT - timedelta(days=back) + timedelta(hours=1, minutes=15 * random.randint(0, 6))
        energy = round(random.uniform(11, 34), 2)
        rate = 6 + 9 * abs((back % 7) - 3) / 3 + random.uniform(-1, 1)
        row = {"end": iso(start + timedelta(hours=energy / power)), "held": True, "full": False}
        found.append({"start": iso(start), **row, "energy": energy, "cost": round(energy * rate / 100, 2)})
        if back % 5 == 1:
            start = start.replace(hour=13)
            energy = round(random.uniform(3, 7), 2)
            row = {"end": iso(start + timedelta(hours=energy / power)), "held": False, "full": False}
            found.append({"start": iso(start), **row, "energy": energy, "cost": round(energy * rate * 1.2 / 100, 2)})
    return found


def charger(key: str, name: str, mode: str, status: dict, **told: object) -> tuple[dict, dict, list[dict]]:
    """Return a charger's states, and its answers to the card's two commands."""
    state = status.pop("state")
    month = {"unit_of_measurement": "kWh", "friendly_name": f"{name} energy this month"}
    states = {
        f"sensor.{key}_status": {"state": state, "attributes": {"friendly_name": f"{name} status", "reachable": True, **status}},
        f"select.{key}_mode": {"state": mode, "attributes": {"options": ["program", "always", "blocked"]}},
        f"select.{key}_program": {"state": PROGRAMS[0]["name"], "attributes": {"options": [each["name"] for each in PROGRAMS]}},
        f"select.{key}_leaving": {
            "state": "stay",
            "attributes": {"options": ["stay", "always", "blocked", *[each["name"] for each in PROGRAMS]]},
        },
        f"switch.{key}_control": {"state": "on", "attributes": {}},
        f"binary_sensor.{key}_problem": {"state": "off", "attributes": {}},
        f"sensor.{key}_month_energy": {"state": "288.4", "attributes": month},
        f"sensor.{key}_month_cost": {"state": "31.62", "attributes": {"unit_of_measurement": "EUR"}},
    }
    past = sessions(told["power_full"])
    following = mode == "program"
    result = {
        "name": name,
        "entities": {
            "status": f"sensor.{key}_status",
            "mode": f"select.{key}_mode",
            "program": f"select.{key}_program",
            "leaving": f"select.{key}_leaving",
            "enabled": f"switch.{key}_control",
            "problem": f"binary_sensor.{key}_problem",
            "month_energy": f"sensor.{key}_month_energy",
            "month_cost": f"sensor.{key}_month_cost",
        },
        "currency": "EUR",
        "price_kind": "sensor",
        "price_scale": 0.01,
        "price_unit": "c/kWh",
        "forecast": True,
        "power": told["power"],
        "capacity": told["capacity"],
        "counts_energy": True,
        "prices": [
            [iso(slot), value, (NIGHT_LIMIT if night(slot) else DAY_LIMIT) if following else None] for slot, value in PRICES.items()
        ],
        "programs": PROGRAMS,
        "program": PROGRAMS[0]["id"],
        "planned": [iso(slot) for slot in told["planned"]],
        "charged": [iso(slot) for slot in told.get("charged", [])],
        "session": told.get("session"),
        "last_session": past[-1],
    }
    answers = [
        {"command": f"{DOMAIN}/charger", "with": {"entry_id": key}, "result": result},
        {"command": f"{DOMAIN}/sessions", "with": {"entry_id": key}, "result": past},
    ]
    return states, result, answers


def history(values: list[float], hours: int = 48) -> list[dict]:
    start = CLOCK.timestamp() - hours * 3600
    return [{"s": str(value), "lu": start + index * hours * 3600 / len(values)} for index, value in enumerate(values)]


def plan() -> dict:
    power, capacity = 11.0, 60
    waiting = cheapest(11)
    family_states, _, family = charger(
        "family_car",
        "Family car",
        "program",
        {
            "state": "waiting_for_slot",
            "state_of_charge": 42,
            "planned_energy": round(len(waiting) * power / 4, 2),
            "planned_cost": cost(waiting, power),
            "charging_power": power,
            "limit": NIGHT_LIMIT,
            "ready_by": iso(READY_BY),
            "target": "percent",
            "target_amount": 90,
            "targets": {"percent": "ok", "energy": "ok", "time": "ok"},
        },
        power=0,
        power_full=power,
        capacity=capacity,
        planned=waiting,
    )
    slow = 7.4
    ahead = [NOW + QUARTER * index for index in range(9)]
    done = [NOW - QUARTER * index for index in range(6, 0, -1)]
    small_states, _, small = charger(
        "small_car",
        "Small car",
        "always",
        {
            "state": "charging",
            "state_of_charge": 61,
            "planned_energy": round(len(ahead) * slow / 4, 2),
            "planned_cost": cost(ahead, slow),
            "charging_power": slow,
            "targets": {"percent": "ok", "energy": "ok", "time": "ok"},
        },
        power=slow,
        power_full=slow,
        capacity=42,
        planned=ahead,
        charged=done,
        session={"start": iso(done[0]), "end": iso(CLOCK), "energy": 12.3, "cost": 3.07, "held": False, "full": False},
    )
    # Every two hours of the last two days, with the charges of both nights.
    ranges = [128, 128, 128, 250, 313, 313, 290, 262, 262, 262, 215, 180, 148, 148, 148, 290, 385, 385, 352, 310, 310, 262, 214, 178]
    driven = [max(0, before - after) for before, after in zip(ranges, ranges[1:], strict=False)]
    odometer = [24862 - sum(driven[index:]) for index in range(len(ranges))]
    car = {
        "sensor.family_car_range": ("Range", "178", "km", "distance", ranges),
        "sensor.family_car_odometer": ("Odometer", "24862", "km", "distance", odometer),
    }
    states = family_states | small_states
    for entity, (name, value, unit, kind, _) in car.items():
        attributes = {"friendly_name": f"Family car {name}", "unit_of_measurement": unit, "device_class": kind}
        states[entity] = {"state": value, "attributes": attributes}
    commands: dict[str, list[dict]] = {
        "history/history_during_period": [{"result": {entity: history(rows) for entity, (*_, rows) in car.items()}}],
    }
    for answer in family + small:
        commands.setdefault(answer.pop("command"), []).append(answer)

    base = {"type": "custom:ev-charge-card"}
    whole = {
        **base,
        "charger": "family_car",
        "history": "button",
        "show_session": False,
        "car_entities": [{"entity": entity, "name": name, "chart_hours": 48} for entity, (name, *_) in car.items()],
    }
    small_card = {**base, "charger": "small_car", "chart": "timeline", "history": "button"}
    parts = ["status", "battery", "plan", "chart", "modes", "settings", "car", "session"]
    past = {**base, "charger": "family_car", "history": "card", **{f"show_{part}": False for part in parts}}
    return {
        "resources": [f"custom_components/{DOMAIN}/www/ev-charge-card.js"],
        "clock": CLOCK.isoformat(),
        "states": states,
        "commands": commands,
        "shots": [
            {
                "name": "dashboard",
                "width": 1280,
                "view": {
                    "type": "sections",
                    "max_columns": 3,
                    "sections": [
                        {"type": "grid", "cards": [{"type": "heading", "heading": "Family car", "icon": "mdi:car-estate"}, whole]},
                        {
                            "type": "grid",
                            "cards": [{"type": "heading", "heading": "Small car", "icon": "mdi:car-hatchback"}, small_card],
                        },
                        {"type": "grid", "cards": [{"type": "heading", "heading": "Charges", "icon": "mdi:history"}, past]},
                    ],
                },
            },
            {"name": "ev-charge-waiting", "width": 450, "card": whole},
            {"name": "ev-charge-charging", "width": 450, "card": small_card},
            {
                # On a view, with a chart high enough for the dialog to fit over the card.
                "name": "ev-charge-program",
                "width": 500,
                "view": {"type": "sections", "max_columns": 1, "sections": [{"type": "grid", "cards": [{**whole, "chart_rows": 4}]}]},
                "clicks": [{"selector": ".icon-button.edit"}],
            },
            {"name": "ev-charge-line", "width": 450, "card": {**whole, "layout": "line"}},
        ],
    }


Path(__file__).with_name("screenshots.json").write_text(json.dumps(plan(), ensure_ascii=False, indent=4) + "\n", encoding="utf-8")
