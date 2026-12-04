"""Starts and stops charging, and makes sure the charger obeys."""

import asyncio
import logging
from collections.abc import Callable, Mapping
from datetime import datetime, timedelta
from typing import Any

from homeassistant.core import Context, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.script import Script, async_validate_actions_config
from homeassistant.util import dt as dt_util

from .const import (
    CONF_FALLBACK_START,
    CONF_FALLBACK_STOP,
    CONF_METHOD,
    CONF_PLUG_ENTITY,
    CONF_START_ACTION,
    CONF_STOP_ACTION,
    CONF_SWITCH,
    CONFIRM_WAIT,
    DOMAIN,
    METHOD_SWITCH,
    TRIES,
)

_LOGGER = logging.getLogger(__name__)


class Driver:
    """Runs the user's start and stop until the charger confirms, and the fallback when it doesn't."""

    def __init__(
        self,
        hass: HomeAssistant,
        options: Mapping[str, Any],
        allowed: Callable[[], bool | None],
        charging: Callable[[], bool],
        full: Callable[[], bool],
        changed: Callable[[], None],
    ) -> None:
        """Take how to read the charger: whether it allows charging, is charging, or says the battery is full.

        Charging and full give what the charger last told while it can't be read.
        """
        self._hass = hass
        self._options = options
        self._allowed, self._charging, self._full, self._changed = allowed, charging, full, changed
        self._scripts: dict[str, Script] = {}
        self._task: asyncio.Task[None] | None = None
        self.wanted: bool | None = None
        self._driven_at: datetime | None = None
        self._news = asyncio.Event()
        self.problem = False

    async def async_prepare(self) -> None:
        """Validate the user's actions."""
        for key in (CONF_START_ACTION, CONF_STOP_ACTION, CONF_FALLBACK_START, CONF_FALLBACK_STOP):
            if actions := self._options.get(key):
                sequence = await async_validate_actions_config(self._hass, cv.SCRIPT_SCHEMA(actions))
                self._scripts[key] = Script(self._hass, sequence, f"EV charge planner {key}", DOMAIN)

    @callback
    def drive(self, wanted: bool | None, now: datetime, reassert: timedelta, force: bool = False) -> None:
        """Bring the charger to the wanted state. None leaves it alone, as with no car plugged in."""
        if wanted is None:
            self.stop()
            self._set_problem(False)
            return
        due = self._driven_at is None or now - self._driven_at >= reassert
        if wanted == self.wanted and not force and not due:
            return
        if wanted == self.wanted and not force and self._task and not self._task.done():
            return
        self.stop()
        self.wanted, self._driven_at = wanted, now
        self._task = self._hass.async_create_background_task(self._async_drive(wanted, force), f"{DOMAIN} drive")

    @callback
    def stop(self) -> None:
        """Leave off whatever is under way."""
        if self._task:
            self._task.cancel()
        self._task = None
        self.wanted = self._driven_at = None

    @callback
    def news(self) -> None:
        """Take in that the charger's entities have changed."""
        self._news.set()
        if self.problem and self.wanted is not None and self._allowed() == self.wanted:
            self._set_problem(False)

    async def _async_drive(self, wanted: bool, force: bool) -> None:
        for attempt in range(TRIES):
            if self._allowed() == wanted and not (force and attempt == 0):
                break
            await self._async_run(self._async_command(wanted))
            if await self._async_wait(lambda: self._allowed() == wanted):
                break
        if self._allowed() == wanted:
            self._set_problem(False)
            return
        if self._allowed() is None and ((self._charging() or self._full()) if wanted else not self._charging()):
            # Nothing to stop, or nothing to start, at a charger that can't be reached.
            self._set_problem(False)
            return
        if script := self._scripts.get(CONF_FALLBACK_START if wanted else CONF_FALLBACK_STOP):
            _LOGGER.warning("The charger didn't %s, trying the fallback", "start" if wanted else "stop")
            await self._async_run(script.async_run(context=Context()))
            if await self._async_wait(lambda: self._charging() == wanted):
                self._set_problem(False)
                return
        # Without a plug sensor, a charger that can't be reached may only have no car on it.
        unplugged = self._allowed() is None and not self._options.get(CONF_PLUG_ENTITY) and not self._charging()
        self._set_problem(not self._full() and not unplugged)

    async def _async_command(self, wanted: bool) -> None:
        if self._options[CONF_METHOD] == METHOD_SWITCH:
            service = "turn_on" if wanted else "turn_off"
            await self._hass.services.async_call("homeassistant", service, {"entity_id": self._options[CONF_SWITCH]}, blocking=True)
        else:
            await self._scripts[CONF_START_ACTION if wanted else CONF_STOP_ACTION].async_run(context=Context())

    async def _async_run(self, command: Any) -> None:
        # Another integration's failure is an attempt that failed, whatever it raises.
        try:
            await command
        except HomeAssistantError as err:
            _LOGGER.debug("The charger's command failed: %s", err)
        except Exception:
            _LOGGER.exception("The charger's command failed")

    async def _async_wait(self, done: Callable[[], bool]) -> bool:
        end = dt_util.utcnow() + CONFIRM_WAIT
        while not done():
            left = (end - dt_util.utcnow()).total_seconds()
            if left <= 0:
                return False
            self._news.clear()
            try:
                async with asyncio.timeout(left):
                    await self._news.wait()
            except TimeoutError:
                return done()
        return True

    @callback
    def _set_problem(self, problem: bool) -> None:
        if problem != self.problem:
            self.problem = problem
            self._changed()
