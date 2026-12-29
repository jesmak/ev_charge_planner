"""Driving a charger through Home Assistant: the modes, the retries, the sessions and what survives a restart."""

from datetime import UTC, datetime
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant.common import MockConfigEntry

from custom_components.ev_charging_programs.planner import slots_between
from custom_components.ev_charging_programs.prices import SLOT

from .conftest import SWITCH, Charger


async def choose(hass: HomeAssistant, entity_id: str, option: str) -> None:
    await hass.services.async_call("select", "select_option", {"entity_id": entity_id, "option": option}, blocking=True)
    await hass.async_block_till_done()


def under(limit: float) -> dict[str, Any]:
    return {"kind": "price", "limit": limit}


def ready(target: str, amount: float, limit: float | None = None) -> dict[str, Any]:
    return {"kind": "ready", "target": target, "amount": amount, "limit": limit}


NONE = {"kind": "none"}


def period(start: str, end: str, rule: dict[str, Any], days: tuple[int, ...] = tuple(range(7))) -> dict[str, Any]:
    return {"days": list(days), "start": start, "end": end, "rule": rule}


async def follow(hass: HomeAssistant, entry: MockConfigEntry, base: dict[str, Any], *periods: dict[str, Any]) -> str:
    """Put a program in place of the one in use, and follow it."""
    controller = entry.runtime_data
    program = {"id": controller.program.id, "name": "Own", "base": base, "periods": list(periods)}
    controller.save_program(program)
    await choose(hass, "select.car_mode", "program")
    return controller.program.id


def leaving(entry: MockConfigEntry) -> None:
    """Have the program in use be changed to when the car leaves."""
    entry.runtime_data.set("leaving", entry.runtime_data.program.id)


def status(hass: HomeAssistant) -> str:
    return hass.states.get("sensor.car_status").state


async def test_always_on_starts_and_blocked_stops(hass, charger: Charger, setup) -> None:
    await setup()
    assert (charger.calls, status(hass)) == (["on"], "waiting_for_car")
    await choose(hass, "select.car_mode", "blocked")
    await charger.settle()
    assert (charger.calls, status(hass)) == (["on", "off"], "blocked")


async def test_nothing_is_commanded_with_no_car(hass, charger: Charger, setup) -> None:
    charger.set("binary_sensor.plug", "off")
    charger.set(SWITCH, "unavailable")
    await setup()
    await charger.pass_time(10)
    assert (charger.calls, status(hass)) == ([], "not_plugged")
    assert hass.states.get("binary_sensor.car_problem").state == "off"


FREE = {"free_entity": "sensor.charger_status", "free_states": ["Ready"]}


async def test_a_car_plugged_in_elsewhere_leaves_the_charger_alone(hass, charger: Charger, setup) -> None:
    charger.obeys = False
    charger.set("binary_sensor.plug", "off")
    charger.set(SWITCH, "unavailable")
    await setup(**FREE)
    charger.set("binary_sensor.plug", "on")
    await charger.pass_time(20)
    assert (charger.calls, status(hass)) == ([], "not_plugged")
    assert hass.states.get("binary_sensor.car_problem").state == "off"


async def test_a_car_is_on_the_charger_once_the_charger_is_not_free(hass, charger: Charger, setup) -> None:
    charger.set("binary_sensor.plug", "off")
    await setup(**FREE, start_on_plug=True)
    charger.set("binary_sensor.plug", "on")
    await charger.pass_time(1)
    assert charger.calls == []
    charger.set("sensor.charger_status", "Paused")
    await charger.settle()
    assert (charger.calls, status(hass)) == (["on"], "waiting_for_car")
    # A charger that can't be read for a while still has the car.
    charger.set("sensor.charger_status", "unavailable")
    await charger.pass_time(5)
    assert status(hass) == "waiting_for_car"
    # The charger tells of the unplugging before the car, or while the car can't be read.
    charger.set("binary_sensor.plug", "unavailable")
    charger.set("sensor.charger_status", "Ready")
    await charger.settle()
    assert status(hass) == "not_plugged"


async def test_price_mode_follows_the_limit(hass, charger: Charger, setup) -> None:
    entry = await setup()
    await follow(hass, entry, under(6))
    assert hass.states.get(SWITCH).state == "on"
    charger.set("sensor.price", 6)
    await charger.pass_time(1)
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "price_too_high")


@pytest.mark.parametrize(("safe", "expected"), [({}, "off"), ({"safe_start": "00:00:00", "safe_end": "00:00:00"}, "on")])
async def test_a_missing_price_charges_only_in_the_safe_window(hass, charger: Charger, setup, safe, expected) -> None:
    charger.set("sensor.price", "unavailable")
    await setup(**safe)
    await choose(hass, "select.car_mode", "program")
    await charger.settle()
    assert hass.states.get(SWITCH).state == expected


async def test_three_tries_and_then_a_problem(hass, charger: Charger, setup) -> None:
    charger.obeys = False
    await setup()
    await charger.pass_time(5, step=0.5)
    assert charger.calls == ["on"] * 3
    assert hass.states.get("binary_sensor.car_problem").state == "on"
    assert hass.states.get("binary_sensor.car_problem").attributes["reason"] == "not_starting"
    assert status(hass) == "not_responding"
    charger.set(SWITCH, "on")
    await charger.settle()
    assert hass.states.get("binary_sensor.car_problem").state == "off"


async def test_an_unreachable_charger_with_a_car_is_a_problem(hass, charger: Charger, setup) -> None:
    charger.set(SWITCH, "unavailable")
    charger.obeys = False
    await setup()
    await charger.pass_time(4)
    assert charger.calls == []
    await charger.pass_time(7)
    assert hass.states.get("binary_sensor.car_problem").state == "on"


async def test_a_full_battery_is_no_problem(hass, charger: Charger, setup) -> None:
    charger.obeys = False
    charger.set("sensor.charger_status", "Waiting")
    await setup()
    await charger.pass_time(7)
    assert hass.states.get("binary_sensor.car_problem").state == "off"
    assert status(hass) == "full"


async def test_the_state_is_reasserted(hass, charger: Charger, setup) -> None:
    await setup()
    charger.set(SWITCH, "off")
    await charger.pass_time(20)
    assert charger.calls == ["on"]
    await charger.pass_time(7)
    assert charger.calls == ["on", "on"]


async def test_a_start_is_sent_on_plug_in_though_charging_is_allowed(hass, charger: Charger, setup) -> None:
    charger.set("binary_sensor.plug", "off")
    charger.set(SWITCH, "on")
    await setup(start_on_plug=True)
    charger.set("binary_sensor.plug", "on")
    await charger.settle()
    assert charger.calls == ["on"]


async def test_a_mode_changes_when_the_car_leaves(hass, charger: Charger, setup) -> None:
    entry = await setup()
    leaving(entry)
    charger.set("device_tracker.car", "unavailable")
    charger.set("device_tracker.car", "not_home")
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "program"


async def test_a_car_that_left_during_a_restart_changes_the_mode(hass, charger: Charger, setup) -> None:
    entry = await setup()
    leaving(entry)
    await hass.config_entries.async_unload(entry.entry_id)
    charger.set("device_tracker.car", "not_home")
    await hass.config_entries.async_setup(entry.entry_id)
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "program"


async def test_the_home_location_may_be_another_zone(hass, charger: Charger, setup) -> None:
    charger.set("zone.cabin", 0, friendly_name="The cabin")
    charger.set("device_tracker.car", "not_home", in_zones=["zone.cabin"])
    entry = await setup(home_zone="zone.cabin")
    leaving(entry)
    charger.set("device_tracker.car", "Pier", in_zones=["zone.pier", "zone.cabin"])
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "always"
    charger.set("device_tracker.car", "Pier", in_zones=["zone.pier"])
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "program"


async def test_a_tracker_without_its_zones_is_in_the_one_it_names(hass, charger: Charger, setup) -> None:
    charger.set("zone.cabin", 0, friendly_name="The cabin")
    charger.set("device_tracker.car", "The cabin")
    entry = await setup(home_zone="zone.cabin")
    leaving(entry)
    charger.set("device_tracker.car", "home")
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "program"


@pytest.mark.parametrize("attributes", [{}, {"in_zones": []}])
async def test_a_removed_home_location_is_not_leaving(hass, charger: Charger, setup, attributes) -> None:
    charger.set("zone.cabin", 0, friendly_name="The cabin")
    charger.set("device_tracker.car", "The cabin")
    entry = await setup(home_zone="zone.cabin")
    leaving(entry)
    hass.states.async_remove("zone.cabin")
    charger.set("device_tracker.car", "not_home", **attributes)
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "always"


async def test_choosing_another_home_location_is_not_leaving(hass, charger: Charger, setup) -> None:
    charger.set("zone.cabin", 0, friendly_name="The cabin")
    entry = await setup()
    leaving(entry)
    hass.config_entries.async_update_entry(entry, options={**entry.options, "home_zone": "zone.cabin"})
    await hass.config_entries.async_reload(entry.entry_id)
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "always"


async def test_a_period_replaces_the_base_rule_for_its_time(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 20)
    entry = await setup()
    await follow(hass, entry, under(10), period("12:30", "13:00", {"kind": "always"}), period("13:00", "14:00", NONE))
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "price_too_high")
    await charger.pass_time(31)
    assert hass.states.get(SWITCH).state == "on"
    charger.set("sensor.price", 5)
    await charger.pass_time(30)
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "waiting_for_period")
    await charger.pass_time(60)
    assert hass.states.get(SWITCH).state == "on"


async def test_a_night_is_planned_by_day_after_what_the_day_charges(hass, charger: Charger, setup) -> None:
    # From noon local: expensive but for an hour at 15, then a night from 20 whose third hour is the cheapest.
    charger.set("sensor.price", 30, **forecast(30, 30, 30, 8, 30, 30, 30, 30, 20, 20, 12, 20, 40))
    entry = await setup()
    # 10 kWh are missing, 2.5 hours at 4 kW, and the battery's slow end takes a quarter more.
    await follow(hass, entry, under(10), period("20:00", "01:00", ready("percent", 100, 30)))
    attributes = hass.states.get("sensor.car_status").attributes
    assert (attributes["limit"], attributes["ready_by"], attributes["target_amount"]) == (10, "2026-01-10T23:00:00+00:00", 100)
    planned = [slot.astimezone(UTC).strftime("%H:%M") for slot in entry.runtime_data.planned_slots(datetime(2026, 1, 10, 10, tzinfo=UTC))]
    assert planned == ["13:00", "13:15", "13:30", "13:45", "18:00", "18:15", "18:30", "20:00", "20:15", "20:30", "20:45"]


async def test_the_card_gets_the_limit_of_each_quarter(hass, charger: Charger, setup) -> None:
    entry = await setup()
    await follow(hass, entry, under(10), period("13:00", "14:00", ready("time", 1, 30)), period("14:00", "14:30", NONE))
    controller = entry.runtime_data
    slots = slots_between(datetime(2026, 1, 10, 10, 30, tzinfo=UTC), datetime(2026, 1, 10, 13, tzinfo=UTC))
    assert controller.limits(slots) == [10, 10, 30, 30, 30, 30, None, None, 10, 10]
    await choose(hass, "select.car_mode", "always")
    assert controller.limits(slots) == [None] * 10


async def test_ready_by_takes_the_cheapest_slots_and_stops_at_the_target(hass, charger: Charger, setup) -> None:
    # 12 to 16 local, an hour each: the second is the cheapest.
    charger.set("sensor.price", 9, **forecast(9, 1, 5, 7))
    entry = await setup()
    await follow(hass, entry, NONE, period("12:00", "16:00", ready("time", 1)))
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "waiting_for_slot")
    attributes = hass.states.get("sensor.car_status").attributes
    assert (attributes["next_start"], attributes["planned_cost"]) == ("2026-01-10T11:00:00+00:00", 0.04)
    await charger.pass_time(60)
    assert hass.states.get(SWITCH).state == "on"
    charger.set("binary_sensor.charging", "on")
    await charger.pass_time(61)
    assert hass.states.get(SWITCH).state == "off"
    charger.set("binary_sensor.charging", "off")
    await charger.settle()
    assert status(hass) == "target_reached"


async def test_a_session_is_counted_priced_and_told(hass, charger: Charger, setup) -> None:
    await setup()
    charger.set("binary_sensor.charging", "on")
    await charger.pass_time(15)
    charger.set("sensor.energy", 4, unit_of_measurement="kWh")
    await charger.pass_time(15)
    charger.set("sensor.price", 10)
    await charger.pass_time(15)
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    assert float(hass.states.get("sensor.car_session_energy").state) == 2
    charger.set("sensor.charger_status", "Waiting")
    charger.set("binary_sensor.charging", "off")
    await charger.settle()
    event = hass.states.get("event.car_event")
    assert event.attributes["event_type"] == "session_ended"
    assert (event.attributes["energy"], event.attributes["full"]) == (2, True)
    # A kilowatt-hour at 5, then one spread over a quarter at 5 and one at 10.
    assert float(hass.states.get("sensor.car_month_cost").state) == pytest.approx(0.125, abs=0.001)


async def test_the_card_gets_the_sessions_over_the_websocket(hass, charger: Charger, setup, hass_ws_client) -> None:
    entry = await setup()
    charger.set("binary_sensor.charging", "on")
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    charger.set("binary_sensor.plug", "off")
    await charger.settle()
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "ev_charging_programs/charger", "entry_id": entry.entry_id})
    result = (await client.receive_json())["result"]
    assert result["entities"]["mode"] == "select.car_mode"
    assert (result["last_session"]["energy"], result["price_unit"], result["forecast"]) == (2, "c/kWh", False)
    await client.send_json_auto_id({"type": "ev_charging_programs/sessions", "entry_id": entry.entry_id})
    assert [session["energy"] for session in (await client.receive_json())["result"]] == [2]
    await client.send_json_auto_id({"type": "ev_charging_programs/charger", "entry_id": "gone"})
    assert (await client.receive_json())["error"]["code"] == "not_found"
    # One that exists but isn't loaded, as while Home Assistant starts, isn't gone.
    await hass.config_entries.async_unload(entry.entry_id)
    await client.send_json_auto_id({"type": "ev_charging_programs/charger", "entry_id": entry.entry_id})
    assert (await client.receive_json())["error"]["code"] == "not_loaded"


def stored_session(start: str) -> dict[str, Any]:
    return {"start": start, "end": start, "energy": 1.0, "cost": 0.1, "held": False, "full": False}


async def test_sessions_are_kept_as_long_as_the_card_can_show_them(hass, charger: Charger, setup, hass_storage) -> None:
    entry = await setup()
    await hass.config_entries.async_unload(entry.entry_id)
    # It is 10 January, and the card shows at most 60 days back.
    starts = ["2025-10-01T10:00:00+00:00", "2025-11-09T10:00:00+00:00", "2025-11-12T10:00:00+00:00"]
    hass_storage[f"ev_charging_programs.{entry.entry_id}"]["data"]["sessions"] = [stored_session(start) for start in starts]
    await hass.config_entries.async_setup(entry.entry_id)
    await charger.settle()
    controller = entry.runtime_data
    assert [session.start.isoformat() for session in controller.sessions] == starts[2:]
    charger.set("binary_sensor.charging", "on")
    await charger.pass_time(3 * 24 * 60, step=60)
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    charger.set("binary_sensor.charging", "off")
    charger.set("binary_sensor.plug", "off")
    await charger.settle()
    assert [session.energy for session in controller.sessions] == [2]
    # The last one is kept however old, as the sensors tell of it.
    await hass.config_entries.async_unload(entry.entry_id)
    hass_storage[f"ev_charging_programs.{entry.entry_id}"]["data"]["sessions"] = [stored_session(starts[0])]
    await hass.config_entries.async_setup(entry.entry_id)
    await charger.settle()
    assert [session.start.isoformat() for session in entry.runtime_data.sessions] == starts[:1]
    assert float(hass.states.get("sensor.car_session_energy").state) == 1


async def test_a_reload_keeps_the_session_and_the_settings(hass, charger: Charger, setup) -> None:
    entry = await setup()
    program = await follow(hass, entry, under(8), period("21:00", "07:00", ready("percent", 90, 30), days=(0, 6)))
    saved = entry.runtime_data.program
    entry.runtime_data.set("leaving", program)
    charger.set("binary_sensor.charging", "on")
    await charger.settle()
    charger.set("sensor.energy", 4, unit_of_measurement="kWh")
    await charger.settle()
    assert await hass.config_entries.async_unload(entry.entry_id)
    charger.set("sensor.energy", 6, unit_of_measurement="kWh")
    await charger.pass_time(5)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "program"
    assert entry.runtime_data.program == saved
    assert entry.runtime_data.settings["leaving"] == program
    assert float(hass.states.get("sensor.car_session_energy").state) == 3


async def test_targets_wait_for_the_learned_power(hass, charger: Charger, setup) -> None:
    await setup(charging_power=None, learn=True)
    assert hass.states.get("sensor.car_status").attributes["targets"] == {"percent": "learning", "energy": "learning", "time": "ok"}
    charger.set("binary_sensor.charging", "on")
    charger.set("sensor.power", 3500, unit_of_measurement="W")
    await charger.pass_time(60)
    charger.set("sensor.power", 0, unit_of_measurement="W")
    charger.set("binary_sensor.charging", "off")
    charger.set("binary_sensor.plug", "off")
    await charger.settle()
    assert hass.states.get("sensor.car_status").attributes["charging_power"] == pytest.approx(3.5, abs=0.05)
    assert hass.states.get("sensor.car_status").attributes["targets"] == {"percent": "ok", "energy": "ok", "time": "ok"}


async def test_a_session_samples_the_power_only_when_it_moves_enough_to_learn_from(hass, charger: Charger, setup) -> None:
    entry = await setup(charging_power=None, learn=True)
    charger.set("binary_sensor.charging", "on")
    for watts in (3500, 3520, 3490, 3510, 2000):
        charger.set("sensor.power", watts, unit_of_measurement="W")
        await charger.pass_time(1)
    assert [power for _, power in entry.runtime_data.session.samples] == [0.0, 3.5, 2.0]


async def test_an_estimate_counts_up_from_the_settled_reading(hass, charger: Charger, setup) -> None:
    charger.set("binary_sensor.plug", "off")
    await setup(estimate=True)
    charger.set("binary_sensor.plug", "on")
    await charger.settle()
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.pass_time(20)
    charger.set("sensor.soc", 0)
    await charger.settle()
    assert hass.states.get("sensor.car_status").attributes["state_of_charge"] == 60


@pytest.mark.parametrize(("car_says", "resumed"), [(60, 70), (100, 100)])
async def test_full_lasts_past_a_pause_only_when_the_car_says_so(hass, charger: Charger, setup, car_says, resumed) -> None:
    def level() -> float:
        return hass.states.get("sensor.car_status").attributes["state_of_charge"]

    def charge(charging: bool) -> None:
        charger.set("binary_sensor.charging", "on" if charging else "off")
        charger.set("sensor.charger_status", "Charging" if charging else "Waiting")

    charger.set("binary_sensor.plug", "off")
    await setup(estimate=True)
    charger.set("binary_sensor.plug", "on")
    charge(True)
    await charger.pass_time(20)
    charger.set("sensor.energy", 7, unit_of_measurement="kWh")
    await charger.settle()
    assert level() == 70
    charger.set("sensor.soc", car_says)
    await charger.settle()
    assert level() == resumed
    charge(False)
    await charger.settle()
    assert level() == 100
    charge(True)
    await charger.settle()
    assert level() == resumed
    charger.set("binary_sensor.plug", "off")
    await charger.settle()
    assert level() == car_says


async def test_a_charger_alone_has_only_what_it_can_do(hass, charger: Charger, setup) -> None:
    only = {key: None for key in ("charging_entity", "power_entity", "energy_entity", "full_entity", "full_states", "plug_entity")}
    only |= {key: None for key in ("location_entity", "soc_entity", "capacity", "price_entity", "charging_power")}
    entry = await setup(**only, price_kind="none")
    entities = {
        entity.unique_id.removeprefix(f"{entry.entry_id}_")
        for entity in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
    }
    assert entities == {"mode", "program", "status", "problem", "event", "enabled"}
    program = entry.runtime_data.program
    assert (program.name, program.base.kind, [p.rule.kind for p in program.periods]) == ("At night", "none", ["always"])
    assert status(hass) == "charging"


async def test_own_actions_drive_the_charger(hass, charger: Charger, setup) -> None:
    def action(state: str) -> list[dict[str, Any]]:
        return [{"action": f"homeassistant.turn_{state}", "target": {"entity_id": SWITCH}}]

    await setup(method="actions", switch=None, start_action=action("on"), stop_action=action("off"), allowed_entity=SWITCH)
    assert (charger.calls, hass.states.get(SWITCH).state) == (["on"], "on")


async def test_a_removed_setting_removes_its_entities(hass, charger: Charger, setup) -> None:
    entry = await setup()
    assert hass.states.get("sensor.car_month_cost")
    hass.config_entries.async_update_entry(entry, options={**entry.options, "price_kind": "none"})
    await charger.settle()
    assert er.async_get(hass).async_get("sensor.car_month_cost") is None


async def test_ready_by_can_be_unreachable(hass, charger: Charger, setup) -> None:
    entry = await setup()
    await follow(hass, entry, NONE, period("12:00", "13:00", ready("time", 3)))
    assert hass.states.get("event.car_event").attributes["event_type"] == "target_unreachable"
    assert hass.states.get(SWITCH).state == "on"


async def test_unplugging_ends_the_session(hass, charger: Charger, setup) -> None:
    await setup()
    charger.set("binary_sensor.charging", "on")
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    charger.set("binary_sensor.charging", "off")
    charger.set("binary_sensor.plug", "off")
    await charger.settle()
    event = hass.states.get("event.car_event").attributes
    assert (event["energy"], event["full"]) == (2, False)


async def test_energy_is_counted_from_power_alone(hass, charger: Charger, setup) -> None:
    await setup(energy_entity=None)
    charger.set("binary_sensor.charging", "on")
    charger.set("sensor.power", 4, unit_of_measurement="kW")
    await charger.pass_time(30)
    assert float(hass.states.get("sensor.car_session_energy").state) == pytest.approx(2, abs=0.01)


async def test_a_ready_by_in_percent_stops_by_the_car(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 1, **forecast(1, 2, 3, 4))
    entry = await setup()
    await follow(hass, entry, NONE, period("12:00", "16:00", ready("percent", 60)))
    assert hass.states.get(SWITCH).state == "on"
    charger.set("sensor.soc", 60)
    await charger.settle()
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "target_reached")


async def test_nothing_is_sent_on_plug_in_when_the_mode_does_not_allow(hass, charger: Charger, setup) -> None:
    charger.set("binary_sensor.plug", "off")
    await setup(start_on_plug=True)
    await choose(hass, "select.car_mode", "blocked")
    charger.set("binary_sensor.plug", "on")
    await charger.settle()
    assert charger.calls == []


async def test_moving_while_away_is_not_leaving(hass, charger: Charger, setup) -> None:
    charger.set("device_tracker.car", "not_home")
    entry = await setup()
    leaving(entry)
    charger.set("device_tracker.car", "Work")
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "always"


async def test_the_energy_counter_may_start_over(hass, charger: Charger, setup) -> None:
    await setup()
    charger.set("binary_sensor.charging", "on")
    for reading in (4, 1.5):
        charger.set("sensor.energy", reading, unit_of_measurement="kWh")
        await charger.settle()
    assert float(hass.states.get("sensor.car_session_energy").state) == 2.5


async def test_a_session_tells_that_price_held_it_back(hass, charger: Charger, setup) -> None:
    entry = await setup()
    await follow(hass, entry, under(5))
    charger.set("sensor.price", 4)
    await charger.pass_time(1)
    charger.set("binary_sensor.charging", "on")
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    charger.set("binary_sensor.plug", "off")
    await charger.settle()
    assert hass.states.get("event.car_event").attributes["held"] is True


async def test_a_new_period_and_a_new_plug_in_start_the_target_over(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 1, **forecast(1, 1, 1))
    entry = await setup()
    target = ready("time", 0.25)
    await follow(hass, entry, NONE, period("12:00", "13:00", target), period("13:00", "14:00", target))

    async def charge() -> None:
        charger.set("binary_sensor.charging", "on")
        await charger.pass_time(16)
        charger.set("binary_sensor.charging", "off")
        await charger.settle()
        assert status(hass) == "target_reached"

    await charge()
    await charger.pass_time(45)
    assert status(hass) == "waiting_for_car"
    await charge()
    charger.set("binary_sensor.plug", "off")
    await charger.settle()
    charger.set("binary_sensor.plug", "on")
    await charger.settle()
    assert status(hass) != "target_reached"


async def test_a_night_without_its_prices_yet_tells_no_start(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 30, **forecast(30, 30, 30, 30))
    entry = await setup()
    await follow(hass, entry, under(10), period("21:00", "07:00", ready("time", 2)))
    assert hass.states.get("sensor.car_status").attributes["next_start"] is None


def forecast(*prices: float) -> dict[str, Any]:
    rows = [{"time": f"2026-01-10T{10 + h}:{m:02}:00+00:00", "price": p} for h, p in enumerate(prices) for m in (0, 15, 30, 45)]
    return {"prices_today": rows, "prices_tomorrow": []}


async def test_a_forecast_outlasts_the_sensor(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 9, **forecast(9, 1))
    entry = await setup()
    await follow(hass, entry, under(5))
    charger.set("sensor.price", "unavailable")
    await charger.pass_time(62)
    assert hass.states.get(SWITCH).state == "on"


async def test_another_price_sensor_starts_over(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 9, **forecast(9, 9))
    entry = await setup()
    await follow(hass, entry, under(5))
    assert hass.states.get(SWITCH).state == "off"
    charger.set("sensor.other", 2)
    hass.config_entries.async_update_entry(entry, options={**entry.options, "price_entity": "sensor.other"})
    await charger.settle()
    assert hass.states.get(SWITCH).state == "on"


async def test_a_target_in_energy_counts_from_its_period(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 1, **forecast(1, 2, 3, 4))
    entry = await setup()
    charger.set("sensor.energy", 4, unit_of_measurement="kWh")
    await charger.settle()
    await follow(hass, entry, {"kind": "price", "limit": 10}, period("12:30", "16:00", ready("energy", 2)))
    charger.set("sensor.energy", 8, unit_of_measurement="kWh")
    await charger.pass_time(31)
    assert hass.states.get(SWITCH).state == "on"
    charger.set("sensor.energy", 10, unit_of_measurement="kWh")
    await charger.settle()
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "target_reached")


@pytest.mark.parametrize("mode", ["always", "blocked"])
async def test_a_target_remembers_its_period_through_another_mode(hass, charger: Charger, setup, mode) -> None:
    charger.set("sensor.price", 1, **forecast(1, 2, 3, 4))
    entry = await setup()
    charger.set("sensor.energy", 4, unit_of_measurement="kWh")
    await charger.settle()
    await follow(hass, entry, NONE, period("12:00", "16:00", ready("energy", 5)))
    charger.set("sensor.energy", 7, unit_of_measurement="kWh")
    await charger.settle()
    await choose(hass, "select.car_mode", mode)
    charger.set("sensor.energy", 9, unit_of_measurement="kWh")
    await charger.settle()
    await choose(hass, "select.car_mode", "program")
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "target_reached")


async def test_a_reached_target_has_nothing_planned(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 1, **forecast(1, 2, 3, 4))
    entry = await setup()
    await follow(hass, entry, NONE, period("12:00", "16:00", ready("percent", 60)))
    assert hass.states.get("sensor.car_status").attributes["planned_energy"]
    charger.set("sensor.soc", 60)
    await charger.settle()
    told = hass.states.get("sensor.car_status")
    assert (told.state, told.attributes["planned_energy"], told.attributes["finish"]) == ("target_reached", None, None)


async def test_a_stop_that_fails_is_a_problem(hass, charger: Charger, setup) -> None:
    charger.set(SWITCH, "on")
    charger.set("binary_sensor.charging", "on")
    await setup()
    charger.obeys = False
    await choose(hass, "select.car_mode", "blocked")
    await charger.pass_time(7)
    problem = hass.states.get("binary_sensor.car_problem")
    assert (problem.state, problem.attributes["reason"]) == ("on", "not_stopping")


async def test_a_price_in_whole_currency(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 0.2)
    await setup(price_unit="currency")
    charger.set("binary_sensor.charging", "on")
    await charger.settle()
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    assert float(hass.states.get("sensor.car_session_cost").state) == pytest.approx(0.4)


async def test_a_later_session_is_not_held_by_an_earlier_price(hass, charger: Charger, setup) -> None:
    entry = await setup()
    await follow(hass, entry, under(5))
    await choose(hass, "select.car_mode", "always")
    for energy, expected in ((5, True), (7, False)):
        charger.set("binary_sensor.charging", "on")
        charger.set("sensor.energy", energy, unit_of_measurement="kWh")
        await charger.settle()
        charger.set("sensor.charger_status", "Waiting")
        charger.set("binary_sensor.charging", "off")
        await charger.settle()
        assert hass.states.get("event.car_event").attributes["held"] is expected
        # A price too high for a full battery holds nothing back.
        await choose(hass, "select.car_mode", "program")
        await choose(hass, "select.car_mode", "always")
        charger.set("sensor.charger_status", "Ready")
        await charger.settle()


async def test_unreadable_prices_are_logged_once(hass, charger: Charger, setup, caplog) -> None:
    await setup()
    for attributes in ({"prices_today": [{"time": "nonsense", "price": 1}]}, {}, {"prices_today": [{"time": "nonsense", "price": 1}]}):
        charger.set("sensor.price", 5, **attributes)
        await charger.pass_time(3)
    assert caplog.text.count("can't be read") == 2


WALLBOX = {"charging_entity": "sensor.charger_status", "charging_states": ["Charging"]}


def lose(charger: Charger) -> None:
    """Take away everything the charger tells, as a failed poll of its cloud does."""
    charger.obeys = False
    for entity_id in ("sensor.charger_status", "sensor.power", "sensor.energy", SWITCH):
        charger.set(entity_id, "unavailable")


@pytest.mark.parametrize("state", ["Charging", "Waiting"])
async def test_a_charger_lost_while_charging_or_full_is_no_problem(hass, charger: Charger, setup, state) -> None:
    await setup(**WALLBOX)
    charger.set("sensor.charger_status", state)
    await charger.pass_time(2)
    lose(charger)
    await charger.pass_time(40)
    assert hass.states.get("binary_sensor.car_problem").state == "off"


async def test_a_charger_lost_while_charging_cannot_be_stopped(hass, charger: Charger, setup) -> None:
    entry = await setup(**WALLBOX)
    await follow(hass, entry, under(6))
    charger.set("sensor.charger_status", "Charging")
    await charger.pass_time(2)
    lose(charger)
    charger.set("sensor.price", 20)
    await charger.pass_time(10)
    assert hass.states.get("binary_sensor.car_problem").state == "on"
    assert hass.states.get("binary_sensor.car_problem").attributes["reason"] == "not_stopping"
    charger.set(SWITCH, "off")
    await charger.settle()
    assert hass.states.get("binary_sensor.car_problem").state == "off"


async def test_a_charger_lost_before_the_car_came_is_a_problem(hass, charger: Charger, setup) -> None:
    # The status is the full entity too, so the charger last told that the battery was full.
    await setup(**WALLBOX)
    charger.set("sensor.charger_status", "Waiting")
    await charger.pass_time(2)
    charger.set("binary_sensor.plug", "off")
    await charger.settle()
    lose(charger)
    charger.set("binary_sensor.plug", "on")
    await charger.pass_time(10)
    assert hass.states.get("binary_sensor.car_problem").state == "on"


async def test_a_charger_lost_for_a_moment_is_left_alone(hass, charger: Charger, setup) -> None:
    await setup(**WALLBOX)
    charger.set("sensor.charger_status", "Charging")
    await charger.pass_time(2)
    lose(charger)
    await charger.settle()
    charger.obeys = True
    charger.set(SWITCH, "on")
    charger.set("sensor.charger_status", "Charging")
    await charger.pass_time(30)
    assert charger.calls == ["on"]
    assert hass.states.get("binary_sensor.car_problem").state == "off"
    assert status(hass) == "charging"


@pytest.mark.parametrize(("state", "shown"), [("Charging", "charging"), ("Waiting", "full")])
async def test_a_charger_lost_for_a_moment_keeps_the_status(hass, charger: Charger, setup, state, shown) -> None:
    await setup(**WALLBOX)
    charger.set("sensor.charger_status", state)
    await charger.pass_time(2)
    assert status(hass) == shown
    lose(charger)
    await charger.settle()
    assert status(hass) == shown


async def test_off_touches_nothing_and_tells_what_the_charger_does(hass, charger: Charger, setup) -> None:
    entry = await setup()
    await hass.services.async_call("switch", "turn_off", {"entity_id": "switch.car_enabled"}, blocking=True)
    await choose(hass, "select.car_mode", "blocked")
    leaving(entry)
    charger.set("binary_sensor.charging", "on")
    charger.set("device_tracker.car", "not_home")
    await charger.pass_time(60)
    assert charger.calls == ["on"]
    assert status(hass) == "off"
    assert hass.states.get("sensor.car_status").attributes["charger"] == "charging"
    assert hass.states.get("select.car_mode").state == "blocked"


async def test_turned_on_again_it_takes_over_at_once(hass, charger: Charger, setup) -> None:
    await setup()
    await hass.services.async_call("switch", "turn_off", {"entity_id": "switch.car_enabled"}, blocking=True)
    await choose(hass, "select.car_mode", "blocked")
    await hass.services.async_call("switch", "turn_on", {"entity_id": "switch.car_enabled"}, blocking=True)
    await charger.settle()
    assert (charger.calls, status(hass)) == (["on", "off"], "blocked")


@pytest.mark.parametrize(
    ("mode", "rule", "calls"),
    [
        ("program", under(5), ["off"]),
        ("program", NONE, ["off"]),
        ("blocked", NONE, ["off"]),
        # Stopping a car that preconditions would take what the plan charged.
        ("program", ready("time", 0.25, 8), []),
    ],
)
async def test_a_charge_that_starts_by_itself_is_stopped_at_once_outside_ready_by(hass, charger: Charger, setup, mode, rule, calls) -> None:
    charger.set("sensor.price", 9)
    entry = await setup()
    await follow(hass, entry, NONE, period("12:00", "13:30", rule))
    await choose(hass, "select.car_mode", mode)
    await charger.settle()
    # A charger that shows charging allowed and ignores the stop, as a full car's does, until the reassert.
    charger.obeys = False
    charger.set(SWITCH, "on")
    await charger.pass_time(1)
    charger.calls.clear()
    charger.set("binary_sensor.charging", "on")
    await charger.pass_time(1)
    assert charger.calls == calls


async def test_ready_by_obeys_its_limit_without_coming_prices(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 9)
    entry = await setup(safe_start="00:00:00", safe_end="00:00:00")
    await follow(hass, entry, under(50), period("12:00", "13:00", ready("time", 3, 8)))
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "price_too_high")


async def test_the_limit_alone_can_make_the_target_unreachable(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 9, **forecast(9, 9, 1, 9))
    entry = await setup()
    await follow(hass, entry, NONE, period("12:00", "14:00", ready("time", 1, 8)))
    assert hass.states.get("event.car_event").attributes["event_type"] == "target_unreachable"


@pytest.mark.parametrize(
    ("option", "expected"), [("Trip", ("program", "Trip")), ("blocked", ("blocked", "Own")), ("stay", ("always", "Own"))]
)
async def test_the_car_leaving_changes_to_what_is_chosen(hass, charger: Charger, setup, option, expected) -> None:
    entry = await setup()
    entry.runtime_data.save_program({"name": "Trip", "base": NONE, "periods": []})
    await follow(hass, entry, NONE)
    await choose(hass, "select.car_mode", "always")
    await choose(hass, "select.car_leaving", option)
    for _ in range(2):
        charger.set("device_tracker.car", "not_home")
        await charger.settle()
        assert (hass.states.get("select.car_mode").state, hass.states.get("select.car_program").state) == expected
        charger.set("device_tracker.car", "home")
        await charger.settle()
    assert hass.states.get("select.car_leaving").state == option


async def test_programs_are_edited_over_the_websocket(hass, charger: Charger, setup, hass_ws_client) -> None:
    entry = await setup()
    client = await hass_ws_client(hass)

    async def send(command: str, **message: Any) -> Any:
        await client.send_json_auto_id({"type": f"ev_charging_programs/{command}", "entry_id": entry.entry_id, **message})
        answer = await client.receive_json()
        return answer["result"] if answer["success"] else answer["error"]["code"]

    first = (await send("charger"))["programs"][0]
    assert (first["name"], first["base"]["limit"], first["periods"]) == ("By price", 10, [])
    assert await send("delete_program", program_id=first["id"]) == "last_program"
    night = {"name": "Night", "base": NONE, "periods": [period("21:00", "07:00", ready("percent", 100, 30))]}
    saved = await send("save_program", program=night)
    assert saved["periods"][0]["rule"] == ready("percent", 100, 30)
    # The card sends a program back as it got it.
    assert await send("save_program", program=saved) == saved
    assert await send("save_program", program=first) == first
    assert hass.states.get("select.car_program").attributes["options"] == ["By price", "Night"]
    assert await send("save_program", program={**night, "name": " night "}) == "name_taken"
    assert await send("save_program", program={**night, "periods": [period("25:00", "07:00", NONE)]}) == "invalid_format"
    assert await send("save_program", program={**night, "name": "blocked"}) == "name_taken"
    await choose(hass, "select.car_leaving", "By price")
    await choose(hass, "select.car_program", "By price")
    await send("delete_program", program_id=first["id"])
    assert hass.states.get("select.car_leaving").state == "stay"
    assert hass.states.get("select.car_program").state == "Night"


async def test_only_an_admin_edits_programs(hass, charger: Charger, setup, hass_ws_client, hass_read_only_access_token) -> None:
    entry = await setup()
    client = await hass_ws_client(hass, hass_read_only_access_token)

    async def send(command: str, **message: Any) -> Any:
        await client.send_json_auto_id({"type": f"ev_charging_programs/{command}", "entry_id": entry.entry_id, **message})
        answer = await client.receive_json()
        return answer["result"] if answer["success"] else answer["error"]["code"]

    first = (await send("charger"))["programs"][0]
    assert await send("save_program", program={**first, "name": "Mine"}) == "unauthorized"
    assert await send("delete_program", program_id=first["id"]) == "unauthorized"
    assert [program.name for program in entry.runtime_data.programs] == ["By price"]


async def test_a_start_on_plug_waits_while_off(hass, charger: Charger, setup) -> None:
    charger.set("binary_sensor.plug", "off")
    charger.set(SWITCH, "on")
    await setup(start_on_plug=True)
    await hass.services.async_call("switch", "turn_off", {"entity_id": "switch.car_enabled"}, blocking=True)
    charger.set("binary_sensor.plug", "on")
    await charger.settle()
    assert charger.calls == []
    await hass.services.async_call("switch", "turn_on", {"entity_id": "switch.car_enabled"}, blocking=True)
    await charger.settle()
    assert charger.calls == ["on"]


def told(hass: HomeAssistant) -> bool:
    return hass.states.get("event.car_event").attributes.get("event_type") == "not_plugged_in"


async def arrive(charger: Charger) -> None:
    charger.set("binary_sensor.plug", "off")
    charger.set("device_tracker.car", "not_home")
    await charger.settle()
    charger.set("device_tracker.car", "home")
    await charger.settle()


async def test_a_car_left_unplugged_at_home_is_told_once(hass, charger: Charger, setup) -> None:
    entry = await setup(remind=10)
    await arrive(charger)
    assert status(hass) == "home_not_plugged"
    await charger.pass_time(6)
    await hass.config_entries.async_reload(entry.entry_id)
    await charger.settle()
    assert (status(hass), told(hass)) == ("home_not_plugged", False)
    await charger.pass_time(5)
    assert told(hass)
    at = hass.states.get("event.car_event").state
    await hass.config_entries.async_reload(entry.entry_id)
    await charger.pass_time(15)
    assert (hass.states.get("event.car_event").state, status(hass)) == (at, "home_not_plugged")
    charger.set("device_tracker.car", "not_home")
    await charger.settle()
    assert status(hass) == "not_plugged"


async def test_unplugging_at_home_is_not_forgetting(hass, charger: Charger, setup) -> None:
    await setup(remind=10)
    await arrive(charger)
    charger.set("binary_sensor.plug", "on")
    await charger.pass_time(1)
    charger.set("binary_sensor.plug", "off")
    await charger.pass_time(20)
    # A tracker that can't be read for a while hasn't come home again.
    charger.set("device_tracker.car", "unavailable")
    await charger.pass_time(1)
    charger.set("device_tracker.car", "home")
    await charger.pass_time(15)
    assert (status(hass), told(hass)) == ("not_plugged", False)


async def test_a_car_plugged_in_at_home_but_not_to_the_charger_is_not_forgotten(hass, charger: Charger, setup) -> None:
    await setup(**FREE, remind=10)
    await arrive(charger)
    charger.set("binary_sensor.plug", "on")
    await charger.pass_time(15)
    assert (status(hass), told(hass)) == ("not_plugged", False)


@pytest.mark.parametrize(("remind", "mode"), [(None, "always"), (10, "blocked")])
async def test_no_reminder_without_the_setting_or_when_blocked(hass, charger: Charger, setup, remind, mode) -> None:
    await setup(remind=remind)
    await choose(hass, "select.car_mode", mode)
    await arrive(charger)
    await charger.pass_time(15)
    assert (status(hass), told(hass)) == ("not_plugged", False)


async def test_no_reminder_while_the_plug_is_unknown_or_the_control_is_off(hass, charger: Charger, setup) -> None:
    await setup(remind=10)
    await arrive(charger)
    charger.set("binary_sensor.plug", "unavailable")
    await charger.pass_time(15)
    assert not told(hass)
    await hass.services.async_call("switch", "turn_off", {"entity_id": "switch.car_enabled"}, blocking=True)
    charger.set("binary_sensor.plug", "off")
    await charger.pass_time(15)
    assert not told(hass)
    await hass.services.async_call("switch", "turn_on", {"entity_id": "switch.car_enabled"}, blocking=True)
    await charger.pass_time(1)
    assert told(hass)


async def test_renamed_entities_are_followed_with_what_is_stored(hass, charger: Charger, setup) -> None:
    registry = er.async_get(hass)
    for entity_id in ("sensor.price", "device_tracker.car"):
        domain, object_id = entity_id.split(".")
        # Out of the way for a moment, as an ID with a state isn't given to a new entity.
        state = hass.states.get(entity_id)
        hass.states.async_remove(entity_id)
        registry.async_get_or_create(domain, "test", object_id, suggested_object_id=object_id)
        hass.states.async_set(entity_id, state.state, state.attributes)
    entry = await setup()
    prices = dict(entry.runtime_data.prices)
    assert prices

    # The new IDs have no state yet, so what is known comes from the storage.
    for old_id, new_id in (("sensor.price", "sensor.renamed_price"), ("device_tracker.car", "device_tracker.renamed_car")):
        registry.async_update_entity(old_id, new_entity_id=new_id)
        hass.states.async_remove(old_id)
        await charger.settle()
    assert (entry.options["price_entity"], entry.options["location_entity"]) == ("sensor.renamed_price", "device_tracker.renamed_car")
    assert entry.runtime_data.prices == prices

    # The car was at home, so this is leaving.
    leaving(entry)
    await choose(hass, "select.car_mode", "always")
    charger.set("device_tracker.renamed_car", "not_home")
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "program"


def by_hour(*prices: float) -> dict[str, Any]:
    """Return coming prices, one for each hour from the test's first on."""
    first = datetime(2026, 1, 10, 10, tzinfo=UTC)
    return {"prices_today": [{"time": (first + SLOT * at).isoformat(), "price": prices[at // 4]} for at in range(4 * len(prices))]}


@pytest.mark.parametrize(("unplugged", "energy_first"), [(True, False), (False, False), (False, True)])
async def test_the_first_energy_after_a_long_pause_has_its_own_price(hass, charger: Charger, setup, unplugged, energy_first) -> None:
    charger.set("sensor.price", 5, **by_hour(5, *[10] * 49, 7, 7))
    entry = await setup()
    charger.set("binary_sensor.charging", "on")
    await charger.pass_time(5)
    charger.set("sensor.energy", 4, unit_of_measurement="kWh")
    await charger.settle()
    charger.set("binary_sensor.charging", "off")
    if unplugged:
        charger.set("binary_sensor.plug", "off")
    await charger.pass_time(50 * 60, 60)
    charger.set("binary_sensor.plug", "on")
    await charger.settle()
    if energy_first:
        charger.set("sensor.energy", 5, unit_of_measurement="kWh")
        await charger.settle()
    charger.set("binary_sensor.charging", "on")
    await charger.pass_time(2)
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    assert entry.runtime_data.session.cost == pytest.approx(0.07 if unplugged else 0.12)


async def test_a_charge_is_saved_while_it_goes_on(hass, charger: Charger, setup, hass_storage) -> None:
    entry = await setup(energy_entity=None)
    charger.set("binary_sensor.charging", "on")
    for power in (3, 4) * 5:
        charger.set("sensor.power", power, unit_of_measurement="kW")
        await charger.pass_time(0.5, 0.5)
    assert hass_storage[f"ev_charging_programs.{entry.entry_id}"]["data"]["session"]["energy"] > 0.1


async def test_a_switch_left_on_without_a_car_is_no_charge(hass, charger: Charger, setup) -> None:
    entry = await setup(power_entity=None, charging_entity=None, full_entity=None, full_states=None)
    await charger.pass_time(2)
    assert entry.runtime_data.session is not None
    charger.set("binary_sensor.plug", "off")
    await charger.pass_time(5)
    assert (hass.states.get(SWITCH).state, entry.runtime_data.session) == ("on", None)


async def test_a_charger_late_to_tell_of_the_unplugging_starts_no_session(hass, charger: Charger, setup) -> None:
    entry = await setup()
    charger.set("binary_sensor.charging", "on")
    await charger.settle()
    charger.set("binary_sensor.plug", "off")
    await charger.pass_time(2)
    assert entry.runtime_data.session is None
    charger.set("binary_sensor.charging", "off")
    charger.set("binary_sensor.plug", "on")
    await charger.settle()
    charger.set("binary_sensor.charging", "on")
    await charger.settle()
    assert entry.runtime_data.session is not None


async def test_a_plug_sensor_late_to_tell_of_the_car_loses_no_energy(hass, charger: Charger, setup) -> None:
    charger.set("binary_sensor.plug", "off")
    entry = await setup()
    charger.set("binary_sensor.charging", "on")
    await charger.pass_time(3)
    charger.set("sensor.energy", 4, unit_of_measurement="kWh")
    await charger.settle()
    charger.set("binary_sensor.plug", "on")
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    assert entry.runtime_data.session.energy == 2


async def test_without_a_plug_sensor_a_session_ends_after_six_idle_hours(hass, charger: Charger, setup) -> None:
    entry = await setup(plug_entity=None)
    charger.set("binary_sensor.charging", "on")
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    charger.set("binary_sensor.charging", "off")
    await charger.pass_time(5 * 60, 60)
    assert entry.runtime_data.session is not None
    await charger.pass_time(60, 60)
    assert (entry.runtime_data.session, entry.runtime_data.sessions[-1].energy) == (None, 2)


async def test_the_price_right_now_is_not_taken_as_a_coming_one(hass, charger: Charger, setup) -> None:
    entry = await setup()
    told = hass.states.get("sensor.car_status").attributes
    assert told["planned_energy"] > 0
    assert told["planned_cost"] is None
    await follow(hass, entry, under(10))
    told = hass.states.get("sensor.car_status").attributes
    assert (hass.states.get(SWITCH).state, told["finish"], told["planned_energy"]) == ("on", None, None)
