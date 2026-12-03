"""The window's ends and the ready-by time."""

from datetime import time

from homeassistant.components.time import TimeEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import PlannerConfigEntry
from .entity import PlannerEntity


async def async_setup_entry(hass: HomeAssistant, entry: PlannerConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    """Add the times."""
    async_add_entities(PlannerTime(entry.runtime_data, key) for key in ("window_start", "window_end", "ready_by"))


class PlannerTime(PlannerEntity, TimeEntity):
    """A time kept by the controller."""

    @property
    def native_value(self) -> time:
        """Return the time."""
        return time.fromisoformat(self._controller.settings[self._key])

    async def async_set_value(self, value: time) -> None:
        """Change the time."""
        self._controller.set(self._key, value.isoformat())
