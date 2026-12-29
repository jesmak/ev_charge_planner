"""What charging is doing and why, and what it has taken and cost."""

from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import UnitOfEnergy
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from . import PlannerConfigEntry
from .const import CONF_PRICE_KIND, PRICE_NONE, Status
from .controller import Controller
from .entity import PlannerEntity


async def async_setup_entry(hass: HomeAssistant, entry: PlannerConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    """Add the sensors."""
    controller = entry.runtime_data
    entities: list[PlannerEntity] = [StatusSensor(controller, "status")]
    if controller.counts_energy:
        entities += [SessionSensor(controller, "session_energy", cost=False), MonthSensor(controller, "month_energy", cost=False)]
        if controller.options[CONF_PRICE_KIND] != PRICE_NONE:
            entities += [SessionSensor(controller, "session_cost", cost=True), MonthSensor(controller, "month_cost", cost=True)]
    async_add_entities(entities)


class StatusSensor(PlannerEntity, SensorEntity):
    """What charging is doing, or the reason it isn't."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = [str(status) for status in Status]

    @property
    def native_value(self) -> str:
        """Return the status."""
        return str(self._controller.status)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return what the plan comes to."""
        return self._controller.attributes


class AmountSensor(PlannerEntity, SensorEntity):
    """An energy or a cost."""

    _attr_state_class = SensorStateClass.TOTAL
    _attr_suggested_display_precision = 2

    def __init__(self, controller: Controller, key: str, cost: bool) -> None:
        """Take which it is."""
        super().__init__(controller, key)
        self._cost = cost
        self._attr_device_class = SensorDeviceClass.MONETARY if cost else SensorDeviceClass.ENERGY
        self._attr_native_unit_of_measurement = controller.hass.config.currency if cost else UnitOfEnergy.KILO_WATT_HOUR


class SessionSensor(AmountSensor):
    """The session under way, or the last one."""

    @property
    def native_value(self) -> float | None:
        """Return the session's amount."""
        session = self._controller.latest_session
        value = (session.cost if self._cost else session.energy) if session else None
        return None if value is None else round(value, 4)

    @property
    def last_reset(self) -> datetime | None:
        """Return when the session started."""
        session = self._controller.latest_session
        return session.start if session else None


class MonthSensor(AmountSensor):
    """This month so far."""

    @property
    def native_value(self) -> float:
        """Return the month's amount."""
        month = self._controller.month
        if month["month"] != dt_util.now().strftime("%Y-%m"):
            return 0.0
        return round(month["cost" if self._cost else "energy"], 4)

    @property
    def last_reset(self) -> datetime:
        """Return the start of the month."""
        return dt_util.start_of_local_day(dt_util.now().replace(day=1))
