"""Setting a charger up and changing its settings."""

import json
from pathlib import Path

from homeassistant.config_entries import SOURCE_USER
from homeassistant.data_entry_flow import FlowResultType

from custom_components.ev_charging_programs.const import DOMAIN

from .conftest import SWITCH, Charger

ADVANCED = {"start_on_plug": False, "reassert": 25}


async def step(hass, flow, result, **values):
    return await flow.async_configure(result["flow_id"], values)


async def test_the_whole_form_with_own_actions(hass, charger: Charger) -> None:
    flow = hass.config_entries.flow
    result = await flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    result = await step(hass, flow, result, name="Car", method="switch", advanced=ADVANCED)
    assert result["errors"] == {"switch": "required"}
    result = await step(hass, flow, result, name="Car", method="actions", advanced=ADVANCED)
    assert result["step_id"] == "actions"
    bad = {"stop_action": [], "allowed_entity": SWITCH}
    result = await step(hass, flow, result, start_action=[{"nonsense": 1}], **bad)
    assert result["errors"] == {"start_action": "invalid_action", "stop_action": "required"}
    good = [{"action": "homeassistant.turn_on"}]
    result = await step(hass, flow, result, start_action=good, stop_action=good, allowed_entity=SWITCH)
    result = await step(hass, flow, result, estimate=True, settle=15)
    assert set(result["errors"]) == {"plug_entity", "soc_entity", "capacity", "estimate"}
    result = await step(hass, flow, result, estimate=False, settle=15, remind=10)
    assert set(result["errors"]) == {"plug_entity", "location_entity"}
    result = await step(hass, flow, result, estimate=False, settle=15, free_entity="sensor.charger_status")
    assert set(result["errors"]) == {"plug_entity", "free_states"}
    result = await step(hass, flow, result, estimate=False, settle=15)
    result = await step(hass, flow, result, price_kind="sensor", price_unit="currency", price_entity="sensor.price")
    assert (result["step_id"], result["description_placeholders"]["price"]) == ("price_current", "5")
    result = await step(hass, flow, result)
    result = await step(hass, flow, result, learn=False, shortest_run=15, margin=15, safe_start="22:00:00")
    assert result["errors"] == {"safe_end": "required"}
    result = await step(hass, flow, result, learn=False, shortest_run=15, margin=15)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Car"
    assert result["options"]["start_action"] == good


async def test_a_step_is_changed_alone_and_a_field_emptied(hass, charger: Charger, setup) -> None:
    entry = await setup()
    flow = hass.config_entries.options
    result = await flow.async_init(entry.entry_id)
    result = await step(hass, flow, result, next_step_id="car")
    result = await step(hass, flow, result, estimate=False, settle=20, plug_entity="binary_sensor.plug")
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert "soc_entity" not in entry.options
    assert (entry.options["settle"], entry.options["price_kind"]) == (20, "sensor")


async def test_the_forecast_is_told(hass, charger: Charger, setup) -> None:
    entry = await setup()
    charger.set("sensor.price", 5, raw_today=[{"start": "2026-01-10T10:00:00+00:00", "value": 5}], raw_tomorrow=[])
    flow = hass.config_entries.options
    result = await step(hass, flow, await flow.async_init(entry.entry_id), next_step_id="price")
    result = await step(hass, flow, result, price_kind="sensor", price_unit="currency", price_entity="sensor.price")
    assert result["step_id"] == "price_forecast"
    result = await step(hass, flow, result)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()


def test_the_languages_have_the_same_texts() -> None:
    folder = Path(__file__).parent.parent / "custom_components" / DOMAIN / "translations"

    def keys(node, path=""):
        return {path} if isinstance(node, str) else set().union(*(keys(value, f"{path}.{key}") for key, value in node.items()))

    assert keys(json.loads((folder / "en.json").read_text())) == keys(json.loads((folder / "fi.json").read_text()))


async def test_learning_and_estimating_need_the_chargers_figures(hass, charger: Charger, setup) -> None:
    entry = await setup(power_entity=None, energy_entity=None)
    flow = hass.config_entries.options
    result = await step(hass, flow, await flow.async_init(entry.entry_id), next_step_id="planning")
    result = await step(hass, flow, result, learn=True, shortest_run=15, margin=15)
    assert result["errors"] == {"learn": "needs_energy"}
    result = await step(hass, flow, await flow.async_init(entry.entry_id), next_step_id="car")
    car = {"plug_entity": "binary_sensor.plug", "soc_entity": "sensor.soc", "capacity": 20}
    result = await step(hass, flow, result, estimate=True, settle=15, **car)
    assert result["errors"] == {"estimate": "needs_energy"}


async def test_the_figures_learning_uses_cannot_be_removed(hass, charger: Charger, setup) -> None:
    entry = await setup(learn=True)
    flow = hass.config_entries.options
    result = await step(hass, flow, await flow.async_init(entry.entry_id), next_step_id="charger")
    result = await step(hass, flow, result, method="switch", switch=SWITCH, advanced=ADVANCED)
    assert result["errors"] == {"energy_entity": "required"}


async def test_control_is_changed_to_own_actions_and_back(hass, charger: Charger, setup) -> None:
    entry = await setup()
    flow = hass.config_entries.options
    result = await step(hass, flow, await flow.async_init(entry.entry_id), next_step_id="charger")
    result = await step(hass, flow, result, method="actions", advanced=ADVANCED)
    assert result["step_id"] == "actions"
    action = [{"action": "homeassistant.turn_on"}]
    await step(hass, flow, result, start_action=action, stop_action=action, allowed_entity=SWITCH)
    await hass.async_block_till_done()
    assert (entry.options["method"], entry.options["start_action"]) == ("actions", action)
    result = await step(hass, flow, await flow.async_init(entry.entry_id), next_step_id="charger")
    await step(hass, flow, result, method="switch", switch=SWITCH, advanced=ADVANCED)
    await hass.async_block_till_done()
    assert "start_action" not in entry.options
    assert "allowed_entity" not in entry.options


async def test_a_command_on_plug_in_needs_the_plug_sensor(hass, charger: Charger, setup) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    on_plug = ADVANCED | {"start_on_plug": True}
    result = await step(hass, hass.config_entries.flow, result, name="Car", method="switch", switch=SWITCH, advanced=on_plug)
    result = await step(hass, hass.config_entries.flow, result, estimate=False, settle=15)
    assert result["errors"] == {"plug_entity": "required"}
    entry = await setup(plug_entity=None)
    flow = hass.config_entries.options
    result = await step(hass, flow, await flow.async_init(entry.entry_id), next_step_id="charger")
    result = await step(hass, flow, result, method="switch", switch=SWITCH, advanced=on_plug)
    assert result["errors"] == {"base": "needs_plug"}
