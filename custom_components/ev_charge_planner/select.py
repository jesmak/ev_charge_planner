"""The mode, the program that its program mode follows, and what is changed to when the car leaves."""

from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import PlannerConfigEntry
from .const import STAY, Mode
from .controller import Controller
from .entity import PlannerEntity


async def async_setup_entry(hass: HomeAssistant, entry: PlannerConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    """Add the selects."""
    controller = entry.runtime_data
    entities: list[PlannerEntity] = [ModeSelect(controller), ProgramSelect(controller)]
    if controller.has_location:
        entities.append(LeavingSelect(controller))
    async_add_entities(entities)


class ModeSelect(PlannerEntity, SelectEntity):
    """What decides about charging."""

    _attr_options = [str(mode) for mode in Mode]

    def __init__(self, controller: Controller) -> None:
        """Name the entity."""
        super().__init__(controller, "mode")

    @property
    def current_option(self) -> str:
        """Return the mode."""
        return str(self._controller.settings["mode"])

    async def async_select_option(self, option: str) -> None:
        """Change the mode."""
        self._controller.set("mode", Mode(option))


class ProgramSelect(PlannerEntity, SelectEntity):
    """The program in use, or the one the program mode would follow."""

    def __init__(self, controller: Controller) -> None:
        """Name the entity."""
        super().__init__(controller, "program")

    @property
    def options(self) -> list[str]:
        """Return the programs' names, each of which is in use once."""
        return [program.name for program in self._controller.programs]

    @property
    def current_option(self) -> str:
        """Return the program's name."""
        return self._controller.program.name

    async def async_select_option(self, option: str) -> None:
        """Change the program."""
        self._controller.set("program", next(program.id for program in self._controller.programs if program.name == option))


class LeavingSelect(PlannerEntity, SelectEntity):
    """What is changed to whenever the car leaves: nothing, a mode, or a program by its name."""

    def __init__(self, controller: Controller) -> None:
        """Name the entity."""
        super().__init__(controller, "leaving")

    @property
    def _choices(self) -> dict[str, str]:
        kept = {key: key for key in (STAY, str(Mode.ALWAYS), str(Mode.BLOCKED))}
        return kept | {program.id: program.name for program in self._controller.programs}

    @property
    def options(self) -> list[str]:
        """Return the modes' keys and the programs' names."""
        return list(self._choices.values())

    @property
    def current_option(self) -> str:
        """Return what is chosen."""
        return self._choices[self._controller.settings["leaving"]]

    async def async_select_option(self, option: str) -> None:
        """Choose another."""
        self._controller.set("leaving", next(key for key, name in self._choices.items() if name == option))
