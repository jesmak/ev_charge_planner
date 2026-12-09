"""Driving a charger through Home Assistant: the modes, the retries, the sessions and what survives a restart."""

from datetime import UTC, datetime, time
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from custom_components.ev_charge_planner.controller import next_time

from .conftest import SWITCH, Charger


async def choose(hass: HomeAssistant, entity_id: str, value: Any) -> None:
    domain = entity_id.split(".")[0]
    service, key = {"select": ("select_option", "option"), "number": ("set_value", "value"), "time": ("set_value", "time")}[domain]
    await hass.services.async_call(domain, service, {"entity_id": entity_id, key: value}, blocking=True)
    await hass.async_block_till_done()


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


async def test_price_mode_follows_the_limit(hass, charger: Charger, setup) -> None:
    await setup()
    await choose(hass, "number.car_limit", 6)
    await choose(hass, "select.car_mode", "price")
    assert hass.states.get(SWITCH).state == "on"
    charger.set("sensor.price", 6)
    await charger.pass_time(1)
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "price_too_high")


@pytest.mark.parametrize(("safe", "expected"), [({}, "off"), ({"safe_start": "00:00:00", "safe_end": "00:00:00"}, "on")])
async def test_a_missing_price_charges_only_in_the_safe_window(hass, charger: Charger, setup, safe, expected) -> None:
    charger.set("sensor.price", "unavailable")
    await setup(**safe)
    await choose(hass, "select.car_mode", "price")
    await charger.settle()
    assert hass.states.get(SWITCH).state == expected


async def test_three_tries_and_then_the_fallback(hass, charger: Charger, setup) -> None:
    charger.obeys = False
    fallback = []
    hass.services.async_register("example", "start", lambda call: fallback.append(call))
    await setup(fallback_start=[{"action": "example.start"}])
    await charger.pass_time(5, step=0.5)
    assert charger.calls == ["on"] * 3
    assert len(fallback) == 1
    await charger.pass_time(2)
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
    await setup()
    await choose(hass, "select.car_after_always", "price")
    charger.set("device_tracker.car", "unavailable")
    charger.set("device_tracker.car", "not_home")
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "price"


async def test_a_car_that_left_during_a_restart_changes_the_mode(hass, charger: Charger, setup) -> None:
    entry = await setup()
    await choose(hass, "select.car_after_always", "price")
    await hass.config_entries.async_unload(entry.entry_id)
    charger.set("device_tracker.car", "not_home")
    await hass.config_entries.async_setup(entry.entry_id)
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "price"


async def test_the_home_location_may_be_another_zone(hass, charger: Charger, setup) -> None:
    charger.set("zone.cabin", 0, friendly_name="The cabin")
    charger.set("device_tracker.car", "not_home", in_zones=["zone.cabin"])
    await setup(home_zone="zone.cabin")
    await choose(hass, "select.car_after_always", "price")
    charger.set("device_tracker.car", "Pier", in_zones=["zone.pier", "zone.cabin"])
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "always"
    charger.set("device_tracker.car", "Pier", in_zones=["zone.pier"])
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "price"


async def test_a_tracker_without_its_zones_is_in_the_one_it_names(hass, charger: Charger, setup) -> None:
    charger.set("zone.cabin", 0, friendly_name="The cabin")
    charger.set("device_tracker.car", "The cabin")
    await setup(home_zone="zone.cabin")
    await choose(hass, "select.car_after_always", "price")
    charger.set("device_tracker.car", "home")
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "price"


@pytest.mark.parametrize("attributes", [{}, {"in_zones": []}])
async def test_a_removed_home_location_is_not_leaving(hass, charger: Charger, setup, attributes) -> None:
    charger.set("zone.cabin", 0, friendly_name="The cabin")
    charger.set("device_tracker.car", "The cabin")
    await setup(home_zone="zone.cabin")
    await choose(hass, "select.car_after_always", "price")
    hass.states.async_remove("zone.cabin")
    charger.set("device_tracker.car", "not_home", **attributes)
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "always"


async def test_choosing_another_home_location_is_not_leaving(hass, charger: Charger, setup) -> None:
    charger.set("zone.cabin", 0, friendly_name="The cabin")
    entry = await setup()
    await choose(hass, "select.car_after_always", "price")
    hass.config_entries.async_update_entry(entry, options={**entry.options, "home_zone": "zone.cabin"})
    await hass.config_entries.async_reload(entry.entry_id)
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "always"


async def test_the_window_ends_in_the_chosen_mode(hass, charger: Charger, setup) -> None:
    await setup()
    await choose(hass, "time.car_window_start", "11:00:00")
    await choose(hass, "time.car_window_end", "12:30:00")
    await choose(hass, "select.car_schedule", "window")
    await choose(hass, "select.car_after_scheduled", "blocked")
    await choose(hass, "select.car_mode", "scheduled")
    assert hass.states.get(SWITCH).state == "on"
    await charger.pass_time(31)
    assert hass.states.get("select.car_mode").state == "blocked"
    assert hass.states.get(SWITCH).state == "off"


async def test_ready_by_takes_the_cheapest_slots_and_stops_at_the_target(hass, charger: Charger, setup) -> None:
    # 12 to 16 local, an hour each: the second is the cheapest.
    rows = [{"time": f"2026-01-10T{10 + h}:{m:02}:00+00:00", "price": p} for h, p in enumerate((9, 1, 5, 7)) for m in (0, 15, 30, 45)]
    charger.set("sensor.price", 9, prices_today=rows, prices_tomorrow=[])
    await setup()
    await choose(hass, "time.car_ready_by", "16:00:00")
    await choose(hass, "select.car_target", "time")
    await choose(hass, "number.car_target_time", 1)
    await choose(hass, "select.car_mode", "scheduled")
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
    await client.send_json_auto_id({"type": "ev_charge_planner/charger", "entry_id": entry.entry_id})
    result = (await client.receive_json())["result"]
    assert result["entities"]["mode"] == "select.car_mode"
    assert (result["last_session"]["energy"], result["price_unit"], result["forecast"]) == (2, "c/kWh", False)
    await client.send_json_auto_id({"type": "ev_charge_planner/sessions", "entry_id": entry.entry_id})
    assert [session["energy"] for session in (await client.receive_json())["result"]] == [2]
    await client.send_json_auto_id({"type": "ev_charge_planner/charger", "entry_id": "gone"})
    assert (await client.receive_json())["error"]["code"] == "not_found"


async def test_a_reload_keeps_the_session_and_the_settings(hass, charger: Charger, setup) -> None:
    entry = await setup()
    await choose(hass, "select.car_mode", "price")
    charger.set("binary_sensor.charging", "on")
    await charger.settle()
    charger.set("sensor.energy", 4, unit_of_measurement="kWh")
    await charger.settle()
    assert await hass.config_entries.async_unload(entry.entry_id)
    charger.set("sensor.energy", 6, unit_of_measurement="kWh")
    await charger.pass_time(5)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "price"
    assert float(hass.states.get("sensor.car_session_energy").state) == 3


async def test_targets_wait_for_the_learned_power(hass, charger: Charger, setup) -> None:
    await setup(charging_power=None, learn=True)
    assert hass.states.get("select.car_target").attributes["options"] == ["time"]
    assert hass.states.get("sensor.car_status").attributes["targets"]["percent"] == "learning"
    charger.set("binary_sensor.charging", "on")
    charger.set("sensor.power", 3500, unit_of_measurement="W")
    await charger.pass_time(60)
    charger.set("sensor.power", 0, unit_of_measurement="W")
    charger.set("binary_sensor.charging", "off")
    charger.set("binary_sensor.plug", "off")
    await charger.settle()
    assert hass.states.get("sensor.car_status").attributes["charging_power"] == pytest.approx(3.5, abs=0.05)
    assert hass.states.get("select.car_target").attributes["options"] == ["percent", "energy", "time"]


async def test_the_target_is_at_first_the_best_there_is(hass, charger: Charger, setup) -> None:
    entry = await setup()
    assert hass.states.get("select.car_target").state == "percent"
    await choose(hass, "select.car_target", "energy")
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get("select.car_target").state == "energy"


async def test_the_target_is_at_first_time_when_nothing_else_is_known(hass, charger: Charger, setup) -> None:
    await setup(charging_power=None)
    assert hass.states.get("select.car_target").state == "time"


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


async def test_a_charger_alone_has_only_what_it_can_do(hass, charger: Charger, setup) -> None:
    only = {key: None for key in ("charging_entity", "power_entity", "energy_entity", "full_entity", "full_states", "plug_entity")}
    only |= {key: None for key in ("location_entity", "soc_entity", "capacity", "price_entity", "charging_power")}
    entry = await setup(**only, price_kind="none")
    entities = {
        entity.unique_id.removeprefix(f"{entry.entry_id}_")
        for entity in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
    }
    assert entities == {
        "mode", "schedule", "target", "after_scheduled", "target_time", "window_start", "window_end", "ready_by",
        "status", "problem", "event", "enabled",
    }  # fmt: skip
    assert hass.states.get("select.car_mode").attributes["options"] == ["always", "blocked", "scheduled"]
    assert status(hass) == "charging"


async def test_own_actions_drive_the_charger(hass, charger: Charger, setup) -> None:
    def action(state: str) -> list[dict[str, Any]]:
        return [{"action": f"homeassistant.turn_{state}", "target": {"entity_id": SWITCH}}]

    await setup(method="actions", switch=None, start_action=action("on"), stop_action=action("off"), allowed_entity=SWITCH)
    assert (charger.calls, hass.states.get(SWITCH).state) == (["on"], "on")


async def test_a_removed_setting_removes_its_entities(hass, charger: Charger, setup) -> None:
    entry = await setup()
    assert hass.states.get("select.car_after_always")
    hass.config_entries.async_update_entry(entry, options={key: v for key, v in entry.options.items() if key != "location_entity"})
    await charger.settle()
    assert er.async_get(hass).async_get("select.car_after_always") is None


async def test_ready_by_can_be_unreachable(hass, charger: Charger, setup) -> None:
    await setup()
    await choose(hass, "time.car_ready_by", "13:00:00")
    await choose(hass, "number.car_target_time", 3)
    await choose(hass, "select.car_mode", "scheduled")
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
    rows = [{"time": f"2026-01-10T{10 + h}:{m:02}:00+00:00", "price": 1 + h} for h in range(4) for m in (0, 15, 30, 45)]
    charger.set("sensor.price", 1, prices_today=rows, prices_tomorrow=[])
    await setup()
    await choose(hass, "time.car_ready_by", "16:00:00")
    await choose(hass, "select.car_target", "percent")
    await choose(hass, "number.car_target_percent", 60)
    await choose(hass, "select.car_mode", "scheduled")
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
    await setup()
    await choose(hass, "select.car_after_always", "price")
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
    await setup()
    await choose(hass, "number.car_limit", 5)
    await choose(hass, "select.car_mode", "price")
    charger.set("sensor.price", 4)
    await charger.pass_time(1)
    charger.set("binary_sensor.charging", "on")
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    charger.set("binary_sensor.plug", "off")
    await charger.settle()
    assert hass.states.get("event.car_event").attributes["held"] is True


async def test_a_new_plug_in_starts_the_target_over(hass, charger: Charger, setup) -> None:
    await setup()
    await choose(hass, "select.car_target", "time")
    await choose(hass, "number.car_target_time", 0.25)
    await choose(hass, "select.car_mode", "scheduled")
    charger.set("binary_sensor.charging", "on")
    await charger.pass_time(16)
    charger.set("binary_sensor.charging", "off")
    await charger.settle()
    assert status(hass) == "target_reached"
    charger.set("binary_sensor.plug", "off")
    await charger.settle()
    charger.set("binary_sensor.plug", "on")
    await charger.settle()
    assert status(hass) != "target_reached"


def forecast(*prices: float) -> dict[str, Any]:
    rows = [{"time": f"2026-01-10T{10 + h}:{m:02}:00+00:00", "price": p} for h, p in enumerate(prices) for m in (0, 15, 30, 45)]
    return {"prices_today": rows, "prices_tomorrow": []}


async def test_a_forecast_outlasts_the_sensor(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 9, **forecast(9, 1))
    await setup()
    await choose(hass, "number.car_limit", 5)
    await choose(hass, "select.car_mode", "price")
    charger.set("sensor.price", "unavailable")
    await charger.pass_time(62)
    assert hass.states.get(SWITCH).state == "on"


async def test_another_price_sensor_starts_over(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 9, **forecast(9, 9))
    entry = await setup()
    await choose(hass, "number.car_limit", 5)
    await choose(hass, "select.car_mode", "price")
    assert hass.states.get(SWITCH).state == "off"
    charger.set("sensor.other", 2)
    hass.config_entries.async_update_entry(entry, options={**entry.options, "price_entity": "sensor.other"})
    await charger.settle()
    assert hass.states.get(SWITCH).state == "on"


async def test_a_schedule_that_ended_during_a_restart_changes_the_mode(hass, charger: Charger, setup) -> None:
    entry = await setup()
    await choose(hass, "time.car_ready_by", "13:00:00")
    await choose(hass, "select.car_after_scheduled", "blocked")
    await choose(hass, "select.car_mode", "scheduled")
    await hass.config_entries.async_unload(entry.entry_id)
    await charger.pass_time(90, step=30)
    await hass.config_entries.async_setup(entry.entry_id)
    await charger.settle()
    assert hass.states.get("select.car_mode").state == "blocked"


async def test_a_target_in_energy_stops_when_it_is_charged(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 1, **forecast(1, 2, 3, 4))
    await setup()
    await choose(hass, "time.car_ready_by", "16:00:00")
    await choose(hass, "select.car_target", "energy")
    await choose(hass, "number.car_target_energy", 2)
    await choose(hass, "select.car_mode", "scheduled")
    assert hass.states.get(SWITCH).state == "on"
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "target_reached")


async def test_the_fallback_stop_runs_when_stopping_fails(hass, charger: Charger, setup) -> None:
    charger.set(SWITCH, "on")
    charger.set("binary_sensor.charging", "on")
    calls = []
    hass.services.async_register("example", "stop", lambda call: calls.append(call))
    await setup(fallback_stop=[{"action": "example.stop"}])
    charger.obeys = False
    await choose(hass, "select.car_mode", "blocked")
    await charger.pass_time(5, step=0.5)
    assert len(calls) == 1
    charger.set("binary_sensor.charging", "off")
    await charger.pass_time(1)
    assert hass.states.get("binary_sensor.car_problem").state == "off"


async def test_a_price_in_whole_currency(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 0.2)
    await setup(price_unit="currency")
    charger.set("binary_sensor.charging", "on")
    await charger.settle()
    charger.set("sensor.energy", 5, unit_of_measurement="kWh")
    await charger.settle()
    assert float(hass.states.get("sensor.car_session_cost").state) == pytest.approx(0.4)


async def test_a_later_session_is_not_held_by_an_earlier_price(hass, charger: Charger, setup) -> None:
    await setup()
    await choose(hass, "number.car_limit", 5)
    await choose(hass, "select.car_mode", "price")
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
        await choose(hass, "select.car_mode", "price")
        await choose(hass, "select.car_mode", "always")
        charger.set("sensor.charger_status", "Ready")
        await charger.settle()


@pytest.mark.parametrize(
    ("now", "expected"),
    [
        # The clocks go forward on 29 March and back on 25 October.
        (datetime(2026, 3, 28, 20, tzinfo=UTC), datetime(2026, 3, 29, 4, tzinfo=UTC)),
        (datetime(2026, 10, 24, 20, tzinfo=UTC), datetime(2026, 10, 25, 5, tzinfo=UTC)),
        (datetime(2026, 10, 25, 5, tzinfo=UTC), datetime(2026, 10, 26, 5, tzinfo=UTC)),
    ],
)
async def test_the_next_seven_by_the_local_clock(hass, now, expected) -> None:
    await hass.config.async_set_time_zone("Europe/Helsinki")
    assert next_time(now, time(7)) == expected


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
    await setup(**WALLBOX)
    await choose(hass, "number.car_limit", 6)
    await choose(hass, "select.car_mode", "price")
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


async def test_the_hard_limit_holds_the_price_mode_under_a_higher_limit(hass, charger: Charger, setup) -> None:
    await setup(hard_limit=True)
    await choose(hass, "number.car_limit", 20)
    await choose(hass, "number.car_hard_limit", 8)
    await choose(hass, "select.car_mode", "price")
    assert hass.states.get(SWITCH).state == "on"
    charger.set("sensor.price", 8)
    await charger.pass_time(1)
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "over_hard_limit")


async def test_always_on_obeys_the_hard_limit_only_when_told(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 40)
    await setup(hard_limit=True)
    assert hass.states.get(SWITCH).state == "on"
    await hass.services.async_call("switch", "turn_on", {"entity_id": "switch.car_always_hard_limit"}, blocking=True)
    await charger.settle()
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "over_hard_limit")


async def test_without_the_option_there_is_no_hard_limit(hass, charger: Charger, setup) -> None:
    await setup()
    assert hass.states.get("number.car_hard_limit") is None
    assert hass.states.get("switch.car_always_hard_limit") is None


async def test_off_touches_nothing_and_tells_what_the_charger_does(hass, charger: Charger, setup) -> None:
    await setup()
    await hass.services.async_call("switch", "turn_off", {"entity_id": "switch.car_enabled"}, blocking=True)
    await choose(hass, "select.car_mode", "blocked")
    await choose(hass, "select.car_after_blocked", "price")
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


@pytest.mark.parametrize(("mode", "calls"), [("price", ["off"]), ("blocked", ["off"]), ("always", ["off"]), ("scheduled", [])])
async def test_a_charge_that_starts_by_itself_is_stopped_at_once_where_price_says_no(hass, charger: Charger, setup, mode, calls) -> None:
    charger.set("sensor.price", 9)
    await setup(hard_limit=True)
    await choose(hass, "number.car_hard_limit", 8)
    await hass.services.async_call("switch", "turn_on", {"entity_id": "switch.car_always_hard_limit"}, blocking=True)
    await choose(hass, "number.car_limit", 5)
    await choose(hass, "select.car_target", "time")
    await choose(hass, "number.car_target_time", 0.25)
    await choose(hass, "time.car_ready_by", "11:30:00")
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


async def test_ready_by_obeys_the_hard_limit_without_coming_prices(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 9)
    await setup(hard_limit=True, safe_start="00:00:00", safe_end="00:00:00")
    await choose(hass, "number.car_hard_limit", 8)
    await choose(hass, "time.car_ready_by", "13:00:00")
    await choose(hass, "number.car_target_time", 3)
    await choose(hass, "select.car_mode", "scheduled")
    assert (hass.states.get(SWITCH).state, status(hass)) == ("off", "over_hard_limit")


async def test_the_hard_limit_alone_can_make_the_target_unreachable(hass, charger: Charger, setup) -> None:
    charger.set("sensor.price", 9, **forecast(9, 9, 1, 9))
    await setup(hard_limit=True)
    await choose(hass, "number.car_hard_limit", 8)
    await choose(hass, "time.car_ready_by", "13:00:00")
    await choose(hass, "number.car_target_time", 1)
    await choose(hass, "select.car_mode", "scheduled")
    assert hass.states.get("event.car_event").attributes["event_type"] == "target_unreachable"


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
