"""Whether the charger obeys."""

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import PlannerConfigEntry
from .entity import PlannerEntity


async def async_setup_entry(hass: HomeAssistant, entry: PlannerConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    """Add the sensor."""
    async_add_entities([ProblemSensor(entry.runtime_data, "problem")])


class ProblemSensor(PlannerEntity, BinarySensorEntity):
    """On while the charger doesn't do what it is told."""

    _attr_device_class = BinarySensorDeviceClass.PROBLEM
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def is_on(self) -> bool:
        """Return whether the charger doesn't obey."""
        return self._controller.problem

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return what the charger fails to do."""
        return {"reason": self._controller.problem_reason}
