"""Events for notices."""

from typing import Any

from homeassistant.components.event import EventEntity
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import PlannerConfigEntry
from .entity import PlannerEntity

EVENTS = ("session_ended", "target_unreachable", "not_plugged_in")


async def async_setup_entry(hass: HomeAssistant, entry: PlannerConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    """Add the event entity."""
    async_add_entities([PlannerEvent(entry.runtime_data, "event")])


class PlannerEvent(PlannerEntity, EventEntity):
    """What has happened to charging."""

    _attr_event_types = list(EVENTS)

    async def async_added_to_hass(self) -> None:
        """Take the controller's events."""
        for event in EVENTS:
            self._controller.set_event_listener(event, lambda data, event=event: self._happened(event, data))

    @callback
    def _happened(self, event: str, data: dict[str, Any]) -> None:
        self._trigger_event(event, data)
        self.async_write_ha_state()
