"""A made-up charger with a switch, a plug, power, energy and a price sensor."""

from collections.abc import Callable
from datetime import timedelta
from typing import Any

import pytest
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant.common import MockConfigEntry, async_fire_time_changed

from custom_components.ev_charge_planner.const import DOMAIN

SWITCH = "switch.example_charger"
OPTIONS: dict[str, Any] = {
    "method": "switch",
    "switch": SWITCH,
    "charging_entity": "binary_sensor.charging",
    "power_entity": "sensor.power",
    "energy_entity": "sensor.energy",
    "full_entity": "sensor.charger_status",
    "full_states": ["Waiting"],
    "start_on_plug": False,
    "reassert": 25,
    "plug_entity": "binary_sensor.plug",
    "location_entity": "device_tracker.car",
    "soc_entity": "sensor.soc",
    "capacity": 20,
    "estimate": False,
    "settle": 15,
    "price_kind": "sensor",
    "price_entity": "sensor.price",
    "price_unit": "hundredths",
    "charging_power": 4,
    "learn": False,
    "shortest_run": 15,
    "margin": 0,
}

ENTITIES = [
    *(f"select.{key}" for key in ("mode", "schedule", "target", "after_scheduled", "after_always", "after_blocked")),
    *(f"number.{key}" for key in ("limit", "schedule_limit", "target_time", "target_energy", "target_percent")),
    *(f"switch.{key}" for key in ("enabled", "schedule_limit_on")),
    *(f"time.{key}" for key in ("window_start", "window_end", "ready_by")),
    *(f"sensor.{key}" for key in ("status", "session_energy", "session_cost", "month_energy", "month_cost")),
    "binary_sensor.problem",
    "event.event",
]


class Charger:
    """Plays the charger: the switch works while it obeys."""

    def __init__(self, hass: HomeAssistant, freezer: Any) -> None:
        self.hass, self.freezer = hass, freezer
        self.obeys = True
        self.calls: list[str] = []
        hass.services.async_register("homeassistant", "turn_on", self._on)
        hass.services.async_register("homeassistant", "turn_off", self._off)

    async def _on(self, call: ServiceCall) -> None:
        self.calls.append("on")
        if self.obeys:
            self.set(SWITCH, "on")

    async def _off(self, call: ServiceCall) -> None:
        self.calls.append("off")
        if self.obeys:
            self.set(SWITCH, "off")

    def set(self, entity_id: str, state: Any, **attributes: Any) -> None:
        self.hass.states.async_set(entity_id, str(state), attributes)

    async def settle(self) -> None:
        for _ in range(3):
            await self.hass.async_block_till_done()

    async def pass_time(self, minutes: float, step: float = 1) -> None:
        for _ in range(round(minutes / step)):
            self.freezer.tick(timedelta(minutes=step))
            async_fire_time_changed(self.hass, dt_util.utcnow())
            await self.settle()


@pytest.fixture
def charger(hass: HomeAssistant, freezer: Any) -> Charger:
    freezer.move_to("2026-01-10T10:00:15+00:00")
    charger = Charger(hass, freezer)
    charger.set(SWITCH, "off")
    charger.set("binary_sensor.charging", "off")
    charger.set("sensor.power", 0, unit_of_measurement="kW")
    charger.set("sensor.energy", 3, unit_of_measurement="kWh")
    charger.set("sensor.charger_status", "Ready")
    charger.set("binary_sensor.plug", "on")
    charger.set("device_tracker.car", "home")
    charger.set("sensor.soc", 50, unit_of_measurement="%")
    charger.set("sensor.price", 5, unit_of_measurement="c/kWh")
    return charger


@pytest.fixture
def setup(hass: HomeAssistant, charger: Charger) -> Callable[..., Any]:
    async def _setup(**changes: Any) -> MockConfigEntry:
        await hass.config.async_set_time_zone("Europe/Helsinki")
        options = {key: value for key, value in {**OPTIONS, **changes}.items() if value is not None}
        entry = MockConfigEntry(domain=DOMAIN, title="Car", options=options)
        entry.add_to_hass(hass)
        # Entity IDs by key, so that they don't change with the texts. What isn't made is removed at setup.
        for entity_id in ENTITIES:
            domain, key = entity_id.split(".")
            er.async_get(hass).async_get_or_create(
                domain, DOMAIN, f"{entry.entry_id}_{key}", suggested_object_id=f"car_{key}", config_entry=entry
            )
        assert await hass.config_entries.async_setup(entry.entry_id)
        await charger.settle()
        return entry

    return _setup


@pytest.fixture
def entry() -> MockConfigEntry:
    """A charger with only a switch."""
    options = {"method": "switch", "switch": SWITCH, "price_kind": "none", "estimate": False, "learn": False}
    return MockConfigEntry(domain=DOMAIN, title="Car", options=options)
