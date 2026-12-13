"""Control on or off, and whether the schedule has a price limit."""

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import PlannerConfigEntry
from .entity import PlannerEntity


async def async_setup_entry(hass: HomeAssistant, entry: PlannerConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    """Add the switches."""
    controller = entry.runtime_data
    entities = [PlannerSwitch(controller, "enabled")]
    if controller.has_schedule_limit:
        entities.append(PlannerSwitch(controller, "schedule_limit_on"))
    async_add_entities(entities)


class PlannerSwitch(PlannerEntity, SwitchEntity):
    """A setting that is on or off, kept by the controller."""

    @property
    def is_on(self) -> bool:
        """Return the setting."""
        return bool(self._controller.settings[self._key])

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Turn the setting on."""
        self._controller.set(self._key, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Turn the setting off."""
        self._controller.set(self._key, False)
