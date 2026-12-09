"""The price limit, the hard limit and the targets."""

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.const import PERCENTAGE, UnitOfEnergy, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import PlannerConfigEntry
from .const import Mode, Target
from .controller import Controller
from .entity import PlannerEntity


async def async_setup_entry(hass: HomeAssistant, entry: PlannerConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    """Add the numbers."""
    controller = entry.runtime_data
    entities = [PlannerNumber(controller, "target_time", 0.25, 48, 0.25, UnitOfTime.HOURS)]
    if Target.ENERGY in controller.targets:
        entities.append(PlannerNumber(controller, "target_energy", 0.5, 200, 0.5, UnitOfEnergy.KILO_WATT_HOUR))
    if Target.PERCENT in controller.targets:
        entities.append(PlannerNumber(controller, "target_percent", 5, 100, 1, PERCENTAGE))
    if Mode.PRICE in controller.modes:
        entities.append(LimitNumber(controller, "limit", -1000, 1000, 0.001, None))
    if controller.has_hard_limit:
        entities.append(LimitNumber(controller, "hard_limit", -1000, 1000, 0.001, None))
    async_add_entities(entities)


class PlannerNumber(PlannerEntity, NumberEntity):
    """A number kept by the controller."""

    _attr_mode = NumberMode.BOX

    def __init__(self, controller: Controller, key: str, low: float, high: float, step: float, unit: str | None) -> None:
        """Take the number's limits and unit."""
        super().__init__(controller, key)
        self._attr_native_min_value, self._attr_native_max_value = low, high
        self._attr_native_step = step
        self._attr_native_unit_of_measurement = unit

    @property
    def native_value(self) -> float:
        """Return the number."""
        return self._controller.settings[self._key]

    async def async_set_native_value(self, value: float) -> None:
        """Change the number."""
        self._controller.set(self._key, value)


class LimitNumber(PlannerNumber):
    """A price limit, in the price sensor's unit."""

    @property
    def native_unit_of_measurement(self) -> str | None:
        """Return the sensor's unit."""
        return self._controller.price_unit
