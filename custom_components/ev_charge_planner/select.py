"""The mode, the schedule's kind and target, and what a mode changes to."""

from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import PlannerConfigEntry
from .const import STAY, Mode, Schedule
from .controller import Controller
from .entity import PlannerEntity


async def async_setup_entry(hass: HomeAssistant, entry: PlannerConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    """Add the selects."""
    controller = entry.runtime_data
    entities = [PlannerSelect(controller, "mode", controller.modes), PlannerSelect(controller, "schedule", list(Schedule))]
    entities.append(TargetSelect(controller, "target", []))
    for mode in (Mode.SCHEDULED, Mode.ALWAYS, Mode.BLOCKED):
        # Without a location the car's leaving can't be seen, so there is nothing to choose.
        if mode is Mode.SCHEDULED or controller.has_location:
            options = [STAY, *(other for other in controller.modes if other is not mode)]
            entities.append(PlannerSelect(controller, f"after_{mode}", options))
    async_add_entities(entities)


class PlannerSelect(PlannerEntity, SelectEntity):
    """A choice kept by the controller."""

    def __init__(self, controller: Controller, key: str, options: list[str]) -> None:
        """Take the options."""
        super().__init__(controller, key)
        self._attr_options = [str(option) for option in options]

    @property
    def current_option(self) -> str | None:
        """Return the choice, or None when it is no longer offered."""
        value = str(self._controller.settings[self._key])
        return value if value in self.options else None

    async def async_select_option(self, option: str) -> None:
        """Make the choice."""
        self._controller.set(self._key, option)


class TargetSelect(PlannerSelect):
    """What the target is given in, only what can be planned with."""

    @property
    def options(self) -> list[str]:
        """Return the targets available now."""
        return [str(target) for target, state in self._controller.targets.items() if state == "ok"]
