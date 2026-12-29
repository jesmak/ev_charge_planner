"""Decides what charging should do and why, and keeps what has been charged."""

import logging
from collections.abc import Callable, Mapping, Sequence
from datetime import datetime, time, timedelta
from typing import Any
from uuid import uuid4

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import STATE_HOME, STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN, UnitOfEnergy, UnitOfPower
from homeassistant.core import CALLBACK_TYPE, Event, EventStateChangedData, HomeAssistant, State, callback
from homeassistant.helpers.event import async_call_later, async_track_state_change_event, async_track_time_change
from homeassistant.helpers.storage import Store
from homeassistant.helpers.translation import async_get_translations
from homeassistant.util import dt as dt_util
from homeassistant.util.unit_conversion import EnergyConverter, PowerConverter

from .const import (
    CONF_ALLOWED_ENTITY,
    CONF_ALLOWED_STATES,
    CONF_CAPACITY,
    CONF_CHARGING_ENTITY,
    CONF_CHARGING_STATES,
    CONF_ENERGY_ENTITY,
    CONF_ESTIMATE,
    CONF_FIXED_PRICE,
    CONF_FREE_ENTITY,
    CONF_FREE_STATES,
    CONF_FULL_ENTITY,
    CONF_FULL_STATES,
    CONF_HOME_ZONE,
    CONF_LEARN,
    CONF_LOCATION_ENTITY,
    CONF_MARGIN,
    CONF_METHOD,
    CONF_PLUG_ENTITY,
    CONF_PLUG_STATES,
    CONF_POWER,
    CONF_POWER_ENTITY,
    CONF_PRICE_ENTITY,
    CONF_PRICE_KIND,
    CONF_PRICE_UNIT,
    CONF_REASSERT,
    CONF_REMIND,
    CONF_SAFE_END,
    CONF_SAFE_START,
    CONF_SETTLE,
    CONF_SHORTEST_RUN,
    CONF_SOC_ENTITY,
    CONF_START_ON_PLUG,
    CONF_SWITCH,
    DEFAULT_HOME_ZONE,
    DEFAULT_MARGIN,
    DEFAULT_REASSERT,
    DEFAULT_SETTLE,
    DEFAULT_SHORTEST_RUN,
    DOMAIN,
    METHOD_SWITCH,
    PRICE_FIXED,
    PRICE_NONE,
    PRICE_SENSOR,
    READY_WAIT,
    STAY,
    UNIT_HUNDREDTHS,
    Mode,
    Status,
    Target,
)
from .driver import Driver
from .learning import SAMPLE_STEP, Lesson, SocEstimate, learn, learned_power, learned_slow_extra
from .planner import Plan, PlanState, Window, floor_slot, needed_time, plan_ready_by, price_allows, slots_between
from .prices import SLOT, read_prices
from .programs import Kind, Period, Program, Rule, Stretch, stretches
from .renames import with_new_id
from .sessions import Session, is_idle

_LOGGER = logging.getLogger(__name__)

_SAVE_DELAY = 60
# A sensor's parts change one after the other, and a current price is dropped once it has been gone for a while.
_PRICE_DELAY = 5
_PRICE_HOLD = timedelta(minutes=1)
_PAST_PRICES = timedelta(hours=36)
# Without a plug sensor, a session is over when nothing has been charged for this long.
_IDLE_END = timedelta(hours=6)
_LESSONS = 20
# The card shows at most MAX_HISTORY_DAYS (frontend/src/types.ts) of history, by local days, so a day more covers its first.
_HISTORY_DAYS = 60
_UNKNOWN = (STATE_UNAVAILABLE, STATE_UNKNOWN)

# How far ahead the plan is told.
_HORIZON = timedelta(hours=36)

DEFAULTS: dict[str, Any] = {
    "enabled": True,
    "mode": Mode.ALWAYS,
    "program": "",
    # What to change to when the car leaves: STAY, a mode or a program's id.
    "leaving": STAY,
}

_PLAN_STATUS = {
    PlanState.PLANNED: Status.WAITING_FOR_SLOT,
    PlanState.WAITING_FOR_PRICES: Status.WAITING_FOR_PRICES,
    PlanState.NO_PRICES: Status.WAITING_FOR_SLOT,
    PlanState.REACHED: Status.TARGET_REACHED,
    PlanState.TOO_LATE: Status.TOO_LATE,
}


class Controller:
    """One charger and the car on it."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        """Take the settings of the entry."""
        self.hass = hass
        self.entry = entry
        self.options: Mapping[str, Any] = entry.options
        self._store: Store[dict[str, Any]] = Store(hass, 1, f"{DOMAIN}.{entry.entry_id}")
        self._save_pending = False
        self._listeners: set[Callable[[], None]] = set()
        self._event_listeners: dict[str, Callable[[dict[str, Any]], None]] = {}
        self._unsubscribe: list[CALLBACK_TYPE] = []
        self._price_timer: CALLBACK_TYPE | None = None
        self.settings = dict(DEFAULTS)
        self.programs: list[Program] = []
        self.entity_keys: set[str] = set()
        self.sessions: list[Session] = []
        self.session: Session | None = None
        self.lessons: list[Lesson] = []
        self.month = {"month": "", "energy": 0.0, "cost": 0.0}
        self.prices: dict[datetime, float] = {}
        self._price_now: float | None = None
        self._price_seen: datetime | None = None
        self._forecast = False
        self._unreadable = False
        self._plugged = True
        self._home: bool | None = None
        # When the car came home, until it is plugged in or leaves. Unplugging at home is the start of a trip, and a car's
        # location may tell of the trip only at its end.
        self._arrived: datetime | None = None
        self._told_unplugged = False
        self._soc: float | None = None
        self._estimate: SocEstimate | None = None
        self._energy: float | None = None
        self._energy_at: datetime | None = None
        self._power_at: datetime | None = None
        self._power_held: float = 0.0
        self._counted_at: datetime | None = None
        self._was_charging = False
        # Since when the charger has told that it isn't charging, and when charging last began after that.
        self._paused_at: datetime | None = None
        self._charging_from: datetime | None = None
        # Whether the charger still tells of charging after the car was unplugged.
        self._lags = False
        # What the charger last told, for when it can't be read.
        self._last_charging = False
        self._last_full = False
        # What the current period has had so far, for targets in energy and time.
        self._cycle_energy = 0.0
        self._cycle_time = timedelta(0)
        self._period: str | None = None
        self._told_unreachable = False
        self._held = False
        self._plan: Plan | None = None
        self._plan_key: Any = None
        self._plans_ahead: dict[Any, list[datetime]] = {}
        self._running_slots: list[datetime] = []
        self._ready = False
        self._force = False
        self._start_time: datetime | None = None
        self.charged_slots: list[datetime] = []
        self.status = Status.NOT_PLUGGED
        self.attributes: dict[str, Any] = {}
        self._driver = Driver(hass, self.options, self.allowed, self._charging_or_last, self._full_or_last, self._async_changed)

    # Setting up

    async def async_load(self) -> None:
        """Load what was stored, and the user's actions."""
        if data := await self._store.async_load():
            self.settings.update(data["settings"])
            self.programs = [Program.from_dict(program) for program in data["programs"]]
            self.sessions = [Session.from_dict(row) for row in data["sessions"]]
            self._prune_sessions(dt_util.utcnow())
            self.session = Session.from_dict(data["session"]) if data["session"] else None
            self.lessons = [
                Lesson(row["power"], None if row["slow_extra"] is None else timedelta(seconds=row["slow_extra"])) for row in data["lessons"]
            ]
            self.month = data["month"]
            # Another sensor's prices would be held on to as a forecast.
            if data["price_entity"] == self._price_source:
                self.prices = {datetime.fromisoformat(slot): price for slot, price in data["prices"]}
                self._forecast = data["forecast"]
            self._plugged, self._soc = data["plugged"], data["soc"]
            # Where another tracker was, or whether the car was in another zone, tells nothing of its leaving.
            if data["home_of"] == self._home_of:
                self._home = data["home"]
                self._arrived = datetime.fromisoformat(data["arrived"]) if data["arrived"] else None
                self._told_unplugged = data["told_unplugged"]
            self._energy = data["energy"]
            self._energy_at = datetime.fromisoformat(data["energy_at"]) if data["energy_at"] else None
            self._cycle_energy, self._cycle_time = data["cycle_energy"], timedelta(seconds=data["cycle_time"])
            self._period = data["period"]
            self.charged_slots = [datetime.fromisoformat(slot) for slot in data["charged_slots"]]
            if data["estimate"] is not None and self._estimates:
                self._estimate = SocEstimate.restore(self.options[CONF_CAPACITY], self._has_full_state, data["estimate"])
        if not self.programs:
            self.programs = [await self._first_program()]
        if self.settings["program"] not in [program.id for program in self.programs]:
            self.settings["program"] = self.programs[0].id
        await self._driver.async_prepare()

    async def _first_program(self) -> Program:
        """Return a program to begin with: under a price limit, or by night when there is no price to follow."""
        texts = await async_get_translations(self.hass, self.hass.config.language, "common", [DOMAIN])
        by_price = self.options[CONF_PRICE_KIND] == PRICE_SENSOR
        name = texts[f"component.{DOMAIN}.common.{'price_program' if by_price else 'night_program'}"]
        if by_price:
            return Program(uuid4().hex, name, Rule(Kind.PRICE, limit=0.1 / self.price_scale))
        night = Period(tuple(range(7)), time(22), time(7), Rule(Kind.ALWAYS))
        return Program(uuid4().hex, name, Rule(Kind.NONE), (night,))

    async def async_start(self) -> None:
        """Follow the entities and the clock."""
        self._start_time = dt_util.utcnow()
        entities = {
            self.options.get(key)
            for key in (
                CONF_SWITCH,
                CONF_ALLOWED_ENTITY,
                CONF_CHARGING_ENTITY,
                CONF_POWER_ENTITY,
                CONF_ENERGY_ENTITY,
                CONF_FULL_ENTITY,
                CONF_PLUG_ENTITY,
                CONF_FREE_ENTITY,
                CONF_LOCATION_ENTITY,
                CONF_SOC_ENTITY,
                CONF_PRICE_ENTITY,
            )
        } - {None}
        if entities:
            self._unsubscribe.append(async_track_state_change_event(self.hass, list(entities), self._async_state_changed))
        self._unsubscribe.append(async_track_time_change(self.hass, self._async_tick, second=10))
        if self.has_location:
            # The car may have left while Home Assistant was down.
            self._location_changed(self.hass.states.get(self.options[CONF_LOCATION_ENTITY]))
        self._read_price()
        self.async_evaluate()

    async def async_stop(self) -> None:
        """Stop following, and store everything."""
        while self._unsubscribe:
            self._unsubscribe.pop()()
        if self._price_timer:
            self._price_timer()
        self._driver.stop()
        await self._store.async_save(self._data())

    def renamed(self, old: str, new: str) -> None:
        """Keep the prices and where the car is when their entity's ID changes, as they are stored with it."""
        self.options = with_new_id(self.options, old, new)

    async def async_remove(self) -> None:
        """Remove what was stored."""
        await self._store.async_remove()

    def _data(self) -> dict[str, Any]:
        self._save_pending = False
        return {
            "settings": self.settings,
            "programs": [program.as_dict() for program in self.programs],
            "sessions": [session.as_dict() for session in self.sessions],
            "session": self.session.as_dict(samples=True) if self.session else None,
            "lessons": [
                {"power": lesson.power, "slow_extra": None if lesson.slow_extra is None else lesson.slow_extra.total_seconds()}
                for lesson in self.lessons
            ],
            "month": self.month,
            "prices": [[slot.isoformat(), price] for slot, price in self.prices.items()],
            "forecast": self._forecast,
            "price_entity": self._price_source,
            "plugged": self._plugged,
            "home": self._home,
            "home_of": self._home_of,
            "arrived": self._arrived.isoformat() if self._arrived else None,
            "told_unplugged": self._told_unplugged,
            "soc": self._soc,
            "estimate": self._estimate.as_dict() if self._estimate else None,
            "energy": self._energy,
            "energy_at": self._energy_at.isoformat() if self._energy_at else None,
            "cycle_energy": self._cycle_energy,
            "cycle_time": self._cycle_time.total_seconds(),
            "period": self._period,
            "charged_slots": [slot.isoformat() for slot in self.charged_slots],
        }

    # The user's settings

    @property
    def program(self) -> Program:
        """Return the program in use, which the program mode follows."""
        return next(program for program in self.programs if program.id == self.settings["program"])

    @property
    def targets(self) -> dict[Target, str]:
        """Return what ready-by's target can be given in: ok, or learning when the charging power isn't known yet."""
        power = "ok" if self.power else "learning" if self.options.get(CONF_LEARN) else None
        targets = {}
        if power and self.options.get(CONF_SOC_ENTITY) and self.options.get(CONF_CAPACITY):
            targets[Target.PERCENT] = power
        if power and self.counts_energy:
            targets[Target.ENERGY] = power
        targets[Target.TIME] = "ok"
        return targets

    @property
    def problem(self) -> bool:
        """Tell whether the charger doesn't obey."""
        return self._driver.problem

    @property
    def problem_reason(self) -> str | None:
        """Return what the charger fails to do."""
        if not self.problem:
            return None
        return "not_starting" if self._driver.wanted else "not_stopping"

    @property
    def latest_session(self) -> Session | None:
        """Return the session under way, or the last one."""
        return self.session or (self.sessions[-1] if self.sessions else None)

    @property
    def has_location(self) -> bool:
        """Tell whether the car's leaving can be seen."""
        return bool(self.options.get(CONF_LOCATION_ENTITY))

    @property
    def enabled(self) -> bool:
        """Tell whether the integration controls the charger at all."""
        return bool(self.settings["enabled"])

    @callback
    def set(self, key: str, value: Any) -> None:
        """Change a setting."""
        if self.settings[key] == value:
            return
        self.settings[key] = value
        self._changed()

    @callback
    def save_program(self, data: Mapping[str, Any]) -> Program:
        """Change a program, or add one without an id. Raises ValueError with the reason when it can't be followed."""
        program = Program.from_dict({**data, "id": data.get("id") or uuid4().hex})
        others = [other for other in self.programs if other.id != program.id]
        if problem := program.problem():
            raise ValueError(problem)
        # The leaving select has the modes' keys beside the names.
        if program.name in (STAY, *Mode) or program.name.casefold() in [other.name.casefold() for other in others]:
            raise ValueError("name_taken")
        if len(others) == len(self.programs):
            self.programs = [*self.programs, program]
        else:
            self.programs = [program if other.id == program.id else other for other in self.programs]
        self._changed()
        return program

    @callback
    def delete_program(self, program_id: str) -> None:
        """Remove a program. The last one stays, as there is always one to follow."""
        programs = [program for program in self.programs if program.id != program_id]
        if not programs:
            raise ValueError("last_program")
        self.programs = programs
        if self.settings["leaving"] == program_id:
            self.settings["leaving"] = STAY
        if self.settings["program"] == program_id:
            self.settings["program"] = programs[0].id
        self._changed()

    def _changed(self) -> None:
        self._plan_key = None
        self._plans_ahead = {}
        self._told_unreachable = False
        self._save()
        self.async_evaluate()

    @callback
    def add_listener(self, listener: Callable[[], None]) -> CALLBACK_TYPE:
        """Call the listener after every evaluation."""
        self._listeners.add(listener)
        return lambda: self._listeners.discard(listener)

    @callback
    def set_event_listener(self, event: str, listener: Callable[[dict[str, Any]], None]) -> None:
        """Call the listener when the event happens."""
        self._event_listeners[event] = listener

    # Reading the entities

    def _state(self, key: str) -> str | None:
        entity_id = self.options.get(key)
        state = self.hass.states.get(entity_id) if entity_id else None
        return None if state is None or state.state in _UNKNOWN else state.state

    def _is(self, key: str, states_key: str) -> bool | None:
        state = self._state(key)
        return None if state is None else state in (self.options.get(states_key) or [STATE_ON])

    def _number(self, key: str) -> float | None:
        try:
            return float(self._state(key) or "")
        except ValueError:
            return None

    def allowed(self) -> bool | None:
        """Tell whether the charger allows charging, None when it can't be read."""
        if self.options[CONF_METHOD] == METHOD_SWITCH:
            state = self._state(CONF_SWITCH)
            return None if state is None else state == STATE_ON
        return self._is(CONF_ALLOWED_ENTITY, CONF_ALLOWED_STATES)

    def _read_charging(self) -> bool | None:
        if self.options.get(CONF_CHARGING_ENTITY):
            return self._is(CONF_CHARGING_ENTITY, CONF_CHARGING_STATES)
        if self.options.get(CONF_POWER_ENTITY):
            power = self._read_power()
            return None if power is None else power > 0.1
        # A switch may stay on with no car to charge.
        allowed = self.allowed()
        return None if allowed is None else allowed and self._plugged and not self.full()

    def _read_full(self) -> bool | None:
        return self._is(CONF_FULL_ENTITY, CONF_FULL_STATES) if self._has_full_state else False

    def charging(self) -> bool:
        """Tell whether the car is charging, from the best there is to tell it."""
        return bool(self._read_charging())

    def full(self) -> bool:
        """Tell whether the charger says that the battery is full."""
        return bool(self._read_full())

    def _charging_or_last(self) -> bool:
        # Only a charger that can't be read at all is judged by what it last told.
        charging = self._read_charging()
        return self._last_charging if charging is None and self.allowed() is None else bool(charging)

    def _full_or_last(self) -> bool:
        full = self._read_full()
        return self._last_full if full is None and self.allowed() is None else bool(full)

    def _remember(self) -> None:
        if (charging := self._read_charging()) is not None:
            self._last_charging = charging
        if (full := self._read_full()) is not None:
            self._last_full = full

    @property
    def _has_full_state(self) -> bool:
        return bool(self.options.get(CONF_FULL_ENTITY) and self.options.get(CONF_FULL_STATES))

    @property
    def counts_energy(self) -> bool:
        """Tell whether the energy taken can be counted."""
        return bool(self.options.get(CONF_ENERGY_ENTITY) or self.options.get(CONF_POWER_ENTITY))

    @property
    def _estimates(self) -> bool:
        return bool(self.options.get(CONF_ESTIMATE) and self.options.get(CONF_CAPACITY) and self.counts_energy)

    def _unit(self, key: str) -> str | None:
        state = self.hass.states.get(self.options[key])
        return state.attributes.get("unit_of_measurement") if state else None

    def _read_power(self) -> float | None:
        value = self._number(CONF_POWER_ENTITY)
        unit = self._unit(CONF_POWER_ENTITY) if value is not None else None
        return PowerConverter.convert(value, unit, UnitOfPower.KILO_WATT) if unit in PowerConverter.VALID_UNITS else value

    def _read_energy(self) -> float | None:
        value = self._number(CONF_ENERGY_ENTITY)
        unit = self._unit(CONF_ENERGY_ENTITY) if value is not None else None
        return EnergyConverter.convert(value, unit, UnitOfEnergy.KILO_WATT_HOUR) if unit in EnergyConverter.VALID_UNITS else value

    @property
    def soc(self) -> float | None:
        """Return the state of charge, estimated when that is asked for."""
        return self._estimate.soc if self._estimate else self._soc

    @property
    def power(self) -> float | None:
        """Return the charging power to plan with."""
        learned = learned_power(self.lessons) if self.options.get(CONF_LEARN) else None
        return learned or self.options.get(CONF_POWER)

    # The price

    @property
    def price_scale(self) -> float:
        """Return what turns the price's unit into currency."""
        return 0.01 if self.options.get(CONF_PRICE_UNIT) == UNIT_HUNDREDTHS else 1.0

    @property
    def _price_source(self) -> str | None:
        return self.options[CONF_PRICE_ENTITY] if self.options[CONF_PRICE_KIND] == PRICE_SENSOR else None

    @property
    def price_unit(self) -> str | None:
        """Return the price sensor's unit."""
        return self._unit(CONF_PRICE_ENTITY) if self._price_source else None

    @property
    def forecast(self) -> bool:
        """Tell whether the price sensor has coming prices."""
        return self._forecast

    @property
    def power_now(self) -> float | None:
        """Return the power charging takes now."""
        return self._read_power() if self.options.get(CONF_POWER_ENTITY) else None

    def price_at(self, moment: datetime) -> float | None:
        """Return the price of the moment's quarter."""
        kind = self.options[CONF_PRICE_KIND]
        if kind == PRICE_NONE:
            return None
        if kind == PRICE_FIXED:
            return self.options[CONF_FIXED_PRICE]
        slot = floor_slot(moment)
        # The price right now tells nothing of the coming ones.
        if self._forecast or slot > floor_slot(dt_util.utcnow()):
            return self.prices.get(slot)
        return self.prices.get(slot, self._price_now)

    def _cost_at(self, moment: datetime) -> float | None:
        price = self.price_at(moment)
        return None if price is None else price * self.price_scale

    @callback
    def _read_price(self) -> None:
        if self.options[CONF_PRICE_KIND] != PRICE_SENSOR:
            return
        now = dt_util.utcnow()
        state = self.hass.states.get(self.options[CONF_PRICE_ENTITY])
        if state is not None:
            try:
                prices = read_prices(state.attributes)
            except (KeyError, TypeError, ValueError) as err:
                if not self._unreadable:
                    _LOGGER.warning("The prices of %s can't be read: %s", state.entity_id, err)
                self._unreadable = True
                prices = {}
            else:
                self._unreadable = False
            if prices:
                self._forecast = True
                self.prices.update(prices)
                self.prices = {slot: price for slot, price in self.prices.items() if slot > now - _PAST_PRICES}
                return
        if self._forecast:
            return
        value = self._number(CONF_PRICE_ENTITY)
        if value is not None:
            self._price_now, self._price_seen = value, now
            # The past quarters keep the price they had, for a session's cost.
            self.prices[floor_slot(now)] = value
            self.prices = {slot: price for slot, price in self.prices.items() if slot > now - _PAST_PRICES}
        elif self._price_seen and now - self._price_seen > _PRICE_HOLD:
            self._price_now = None

    # Events

    @callback
    def _async_state_changed(self, event: Event[EventStateChangedData]) -> None:
        entity_id, new, old = event.data["entity_id"], event.data["new_state"], event.data["old_state"]
        if entity_id == self.options.get(CONF_PRICE_ENTITY):
            if self._price_timer is None:
                self._price_timer = async_call_later(self.hass, _PRICE_DELAY, self._async_price_changed)
        if entity_id == self.options.get(CONF_LOCATION_ENTITY):
            before = self.settings["mode"], self._home
            self._location_changed(new)
            if (self.settings["mode"], self._home) != before:
                self.async_evaluate()
        if old is None or new is None or old.state != new.state:
            self._driver.news()
            if entity_id != self.options.get(CONF_PRICE_ENTITY):
                self.async_evaluate()

    @callback
    def _async_price_changed(self, _: datetime) -> None:
        self._price_timer = None
        self._read_price()
        self._plan_key = None
        self.async_evaluate()

    @property
    def _home_of(self) -> list[str | None]:
        return [self.options.get(CONF_LOCATION_ENTITY), self.options.get(CONF_HOME_ZONE, DEFAULT_HOME_ZONE)]

    def _is_home(self, state: State) -> bool | None:
        zone = self.options.get(CONF_HOME_ZONE, DEFAULT_HOME_ZONE)
        found = self.hass.states.get(zone)
        if found is None and zone != DEFAULT_HOME_ZONE:
            # A zone removed or renamed isn't one the car has left.
            return None
        if (zones := state.attributes.get("in_zones")) is not None:
            return zone in zones
        # A tracker that doesn't list its zones has the zone's name as its state.
        if zone == DEFAULT_HOME_ZONE:
            return state.state == STATE_HOME
        return state.state == found.name

    @callback
    def _location_changed(self, state: State | None) -> None:
        if state is None or state.state in _UNKNOWN:
            return
        if (home := self._is_home(state)) is None:
            return
        was_home, self._home = self._home, home
        if not home:
            self._arrived = None
        elif was_home is False:
            self._arrived, self._told_unplugged = dt_util.utcnow(), False
            self._save()
        if not self.enabled:
            return
        leaving = self.settings["leaving"]
        if was_home and not self._home and leaving != STAY:
            if leaving in (Mode.ALWAYS, Mode.BLOCKED):
                self.settings["mode"] = Mode(leaving)
            else:
                self.settings.update(mode=Mode.PROGRAM, program=leaving)
            self._plan_key = None
            self._save()

    @callback
    def _async_tick(self, _: datetime) -> None:
        self._read_price()
        self.async_evaluate()

    @callback
    def _async_changed(self) -> None:
        self.async_evaluate()

    def _fire(self, event: str, data: dict[str, Any]) -> None:
        if not self.enabled:
            return
        if listener := self._event_listeners.get(event):
            listener(data)

    def _save(self) -> None:
        # Each call would put a save already waiting off again, and a charge changes more often than the delay is long.
        if not self._save_pending:
            self._save_pending = True
            self._store.async_delay_save(self._data, _SAVE_DELAY)

    # Deciding

    @callback
    def async_evaluate(self) -> None:
        """Work everything out again: what has been charged, what is wanted, and why."""
        now = dt_util.utcnow()
        self._remember()
        was_charging = self._was_charging
        self._count(now)
        self._follow_plug(now)
        self._remind(now)
        self._follow_session(now)
        self._follow_period(now)
        wanted, reason = self._decide(now) if self.enabled else (None, Status.OFF)
        if not self._ready and self._start_time and (self.allowed() is not None or now - self._start_time >= READY_WAIT):
            self._ready = True
        if self._ready:
            # A car that starts by itself, as one preconditioning on a full battery does, is stopped at once where the
            # price or the user says no. A ready-by period leaves it to the reassert, as stopping it there would take
            # what the plan charged.
            stretch = self._stretch(now)
            started = self._was_charging and not was_charging and wanted is False and not (stretch and stretch.rule.kind is Kind.READY)
            force = (self._force and bool(wanted)) or started
            # Kept while off, so a charger that starts only when told still starts once control is back.
            self._force = self._force and not self.enabled
            self._driver.drive(wanted, now, timedelta(minutes=self.options.get(CONF_REASSERT, DEFAULT_REASSERT)), force)
        self._held = self._held or (reason == Status.PRICE_TOO_HIGH and not self.full())
        self._describe(now, wanted, reason)
        for listener in list(self._listeners):
            listener()

    def _on_charger(self) -> bool | None:
        """Tell whether the car is plugged into this charger, None when it can't be told."""
        free = self._is(CONF_FREE_ENTITY, CONF_FREE_STATES)
        if free:
            # A car that says it is plugged in is plugged in elsewhere, or hasn't told yet that it was unplugged here.
            return False
        plugged = self._is(CONF_PLUG_ENTITY, CONF_PLUG_STATES)
        return None if plugged and free is None and self.options.get(CONF_FREE_ENTITY) else plugged

    def _follow_plug(self, now: datetime) -> None:
        if not self.options.get(CONF_PLUG_ENTITY):
            self._plugged = True
            self._read_soc(now)
            return
        plugged = self._on_charger()
        was, self._plugged = self._plugged, self._plugged if plugged is None else plugged
        if self._plugged != was:
            # Whatever the charger told last was about another visit.
            self._last_charging, self._last_full = self.charging(), self.full()
            self._lags = not self._plugged and self.charging()
        if self._plugged and not was:
            self._start_cycle()
            self._held = False
            self._force = bool(self.options.get(CONF_START_ON_PLUG))
            self._read_soc(now)
            if self._estimates and self._soc is not None:
                self._begin_estimate(now)
        elif was and not self._plugged:
            self._end_session(now)
            self._estimate = None
        self._read_soc(now)
        if self._plugged or self._is(CONF_PLUG_ENTITY, CONF_PLUG_STATES):
            self._arrived = None

    @property
    def _forgotten(self) -> bool:
        """Tell whether the car has come home and not been plugged in, when that is to be told."""
        return bool(self.options.get(CONF_REMIND)) and self._arrived is not None and self.settings["mode"] != Mode.BLOCKED

    def _remind(self, now: datetime) -> None:
        if not self.enabled or not self._forgotten or self._told_unplugged:
            return
        if now - self._arrived < timedelta(minutes=self.options[CONF_REMIND]) or self._is(CONF_PLUG_ENTITY, CONF_PLUG_STATES) is None:
            return
        self._told_unplugged = True
        self._fire("not_plugged_in", {"arrived": self._arrived.isoformat()})
        self._save()

    def _begin_estimate(self, now: datetime) -> None:
        settle = timedelta(minutes=self.options.get(CONF_SETTLE, DEFAULT_SETTLE))
        self._estimate = SocEstimate(self.options[CONF_CAPACITY], now + settle, self._soc or 0.0, self._has_full_state)

    def _read_soc(self, now: datetime) -> None:
        soc = self._number(CONF_SOC_ENTITY)
        if soc is None:
            return
        changed, self._soc = soc != self._soc, soc
        if self._estimate and changed:
            self._estimate.add_reading(now, soc)

    def _count(self, now: datetime) -> None:
        """Count the energy taken since the last time."""
        charging, since = self.charging(), self._counted_at
        was_charging, self._was_charging = self._was_charging, charging
        self._counted_at = now
        if self._read_charging() is False:
            self._paused_at, self._lags = self._paused_at or now, False
        elif charging and self._paused_at:
            self._paused_at, self._charging_from = None, now
        if since and was_charging:
            self._cycle_time += now - since
            slot = floor_slot(since)
            if not self.charged_slots or self.charged_slots[-1] != slot:
                self.charged_slots = [kept for kept in self.charged_slots if kept > now - timedelta(hours=24)] + [slot]
        added, since = 0.0, since or now
        power = self._read_power() if self.options.get(CONF_POWER_ENTITY) else None
        if self.options.get(CONF_ENERGY_ENTITY):
            energy = self._read_energy()
            if energy is not None:
                if self._energy is not None:
                    added = energy - self._energy if energy >= self._energy else energy
                    since = self._energy_at or now
                if added or self._energy is None:
                    self._energy_at = now
                self._energy = energy
        elif power is not None and self._power_at is not None:
            added, since = self._power_held * ((now - self._power_at) / timedelta(hours=1)), self._power_at
        if self.options.get(CONF_POWER_ENTITY):
            self._power_at, self._power_held = (now, power) if power is not None else (None, 0.0)
        if charging and self.session is None and not self.full() and not self._lags:
            self.session = Session(now, now, held=self._held)
            self._charging_from = now
        # The first energy after a pause was taken since charging began again, not since the last energy before it. A charger
        # may tell of that energy before it tells of charging, and of a charge's last energy after it has ended.
        began = now if self._paused_at and now - self._paused_at > SLOT else self._charging_from
        if began:
            since = max(since, began)
        if added > 0:
            self._take(added, since, now)
        if self.session and self.counts_energy:
            shown = power if power is not None else added / ((now - since) / timedelta(hours=1)) if added and now > since else None
            if not charging:
                shown = 0.0
            last = self.session.samples[-1][1] if self.session.samples else None
            if shown is not None and (last is None or abs(shown - last) > SAMPLE_STEP * max(shown, last)):
                self.session.samples.append((now, shown))

    def _take(self, energy: float, since: datetime, now: datetime) -> None:
        self._cycle_energy += energy
        if self._estimate:
            self._estimate.add_energy(energy)
        if self.session:
            self.session.add(energy, since, now, self._cost_at)
            month = dt_util.as_local(now).strftime("%Y-%m")
            if self.month["month"] != month:
                self.month = {"month": month, "energy": 0.0, "cost": 0.0}
            self.month["energy"] += energy
            part = Session(now, now)
            part.add(energy, since, now, self._cost_at)
            self.month["cost"] += part.cost or 0.0
        self._save()

    def _follow_session(self, now: datetime) -> None:
        if self.session is None:
            return
        if self.charging():
            self.session.end = now
            if self._estimate:
                self._estimate.set_full(False)
        self.session.held = self.session.held or self._held
        if self.full():
            self.session.full = True
            if self._estimate:
                self._estimate.set_full(True)
            self._end_session(now)
        elif not self.options.get(CONF_PLUG_ENTITY) and is_idle(self.session, now, _IDLE_END):
            self._end_session(now)

    def _end_session(self, now: datetime) -> None:
        session, self.session = self.session, None
        self._held = False
        if session is None:
            return
        if self.options.get(CONF_LEARN) and session.samples:
            if lesson := learn([*session.samples, (now, 0.0)], session.full):
                self.lessons = [*self.lessons, lesson][-_LESSONS:]
        session.samples = []
        if session.energy > 0 or not self.counts_energy:
            self.sessions.append(session)
            self._prune_sessions(now)
            self._fire("session_ended", {**session.as_dict(), "energy": round(session.energy, 3)})
        self._save()

    def _prune_sessions(self, now: datetime) -> None:
        """Drop the sessions older than the card can show, but the last one, which the sensors tell of."""
        oldest = now - timedelta(days=_HISTORY_DAYS + 1)
        self.sessions = [session for session in self.sessions[:-1] if session.start >= oldest] + self.sessions[-1:]

    # The program

    def _ahead(self, now: datetime) -> list[Stretch]:
        """Return what the program does from now on, as far as the plan is told. Nothing in the other modes."""
        if self.settings["mode"] != Mode.PROGRAM:
            return []
        return stretches(self.program, now, now + _HORIZON, dt_util.get_default_time_zone())

    def _stretch(self, now: datetime) -> Stretch | None:
        return next(iter(self._ahead(now)), None)

    def limits(self, slots: Sequence[datetime]) -> list[float | None]:
        """Return the price limit in force in each of the consecutive quarters."""
        if self.settings["mode"] != Mode.PROGRAM or not slots:
            return [None] * len(slots)
        parts = iter(stretches(self.program, slots[0], slots[-1] + SLOT, dt_util.get_default_time_zone()))
        part, limits = next(parts), []
        for slot in slots:
            while slot >= part.end:
                part = next(parts)
            limits.append(part.rule.limit)
        return limits

    def _start_cycle(self) -> None:
        self._told_unreachable = False
        self._plan_key = None
        self._cycle_energy, self._cycle_time = 0.0, timedelta(0)

    def _follow_period(self, now: datetime) -> None:
        """Count a target's energy and time from the start of its period, whatever the mode is meanwhile."""
        stretch = stretches(self.program, now, now + SLOT, dt_util.get_default_time_zone())[0]
        period = f"{self.program.id} {stretch.start.isoformat()}" if stretch.in_period else None
        if period != self._period:
            self._period = period
            self._start_cycle()
            self._save()

    def _needed(self, rule: Rule, soc: float | None, energy: float, spent: timedelta) -> timedelta | None:
        """Return the charging time left to the rule's target, from a state of charge and what its period has had."""
        if rule.target == Target.TIME:
            return max(timedelta(0), timedelta(hours=rule.amount) - spent)
        if self.targets.get(rule.target) != "ok":
            return None
        capacity = self.options.get(CONF_CAPACITY)
        if rule.target == Target.PERCENT:
            # A state of charge never seen is taken as empty, as the promise is to reach the target.
            soc = soc or 0.0
            left = (rule.amount - soc) / 100 * capacity
        else:
            left = rule.amount - energy
        slow_extra = learned_slow_extra(self.lessons) if self.options.get(CONF_LEARN) else None
        return needed_time(left, self.power or 1.0, capacity, soc, slow_extra)

    @property
    def safe_window(self) -> Window | None:
        """Return the window for missing prices."""
        start, end = self.options.get(CONF_SAFE_START), self.options.get(CONF_SAFE_END)
        return Window(time.fromisoformat(start), time.fromisoformat(end)) if start and end else None

    def _plan_ready(self, start: datetime, stretch: Stretch, needed: timedelta, running: int = 0) -> Plan:
        return plan_ready_by(
            start,
            stretch.end,
            needed,
            self.prices if self._forecast else {},
            dt_util.get_default_time_zone(),
            expects_prices=self._forecast,
            margin=timedelta(minutes=self.options.get(CONF_MARGIN, DEFAULT_MARGIN)),
            shortest_run=int(self.options.get(CONF_SHORTEST_RUN, DEFAULT_SHORTEST_RUN)) // 15,
            running=running,
            safe_window=self.safe_window,
            limit=stretch.rule.limit,
        )

    def _ready_now(self, now: datetime, stretch: Stretch) -> Plan | None:
        """Return the plan of the ready-by period under way."""
        needed = self._needed(stretch.rule, self.soc, self._cycle_energy, self._cycle_time)
        if not needed:
            self._plan_key = None
            return None if needed is None else Plan((), PlanState.REACHED)
        # Within a quarter the plan stays, as the need shrinking by a quarter must not end the one being charged.
        key = (floor_slot(now), self._plugged, self._period)
        if key != self._plan_key or self._plan is None:
            slot = floor_slot(now)
            running = 0
            while slot - SLOT * (running + 1) in self._running_slots:
                running += 1
            self._plan = self._plan_ready(now, stretch, needed, running)
            self._plan_key = key
            if not self._plan.reachable and not self._told_unreachable and self._plugged:
                self._told_unreachable = True
                self._fire("target_unreachable", {"ready_by": stretch.end.isoformat()})
        return self._plan

    def _ready_ahead(self, now: datetime, stretch: Stretch, charged: int) -> list[datetime]:
        """Return the quarters of a ready-by period to come, after as many charged before it."""
        soc, capacity = self.soc, self.options.get(CONF_CAPACITY)
        if soc is not None and self.power and capacity:
            soc = min(100.0, soc + charged * self.power / 4 / capacity * 100)
        # The level rises all the time while charging, and a percentage is enough for a plan still to come.
        key = (floor_slot(now), stretch.start, None if soc is None else round(soc), self.power, len(self.prices))
        if key not in self._plans_ahead:
            needed = self._needed(stretch.rule, soc, 0.0, timedelta(0))
            self._plans_ahead = {kept: plan for kept, plan in self._plans_ahead.items() if kept[0] == key[0]}
            self._plans_ahead[key] = list(self._plan_ready(stretch.start, stretch, needed).slots) if needed else []
        return self._plans_ahead[key]

    def _decide(self, now: datetime) -> tuple[bool | None, Status | None]:
        """Return whether to charge, and the reason when not. None leaves the charger alone."""
        if not self._plugged:
            return None, Status.NOT_PLUGGED
        mode = self.settings["mode"]
        if mode == Mode.ALWAYS:
            return True, None
        if mode == Mode.BLOCKED:
            return False, Status.BLOCKED
        stretch = self._stretch(now)
        rule, price = stretch.rule, self.price_at(now)
        if rule.kind is Kind.ALWAYS:
            return True, None
        if rule.kind is Kind.NONE:
            return False, Status.WAITING_FOR_PERIOD
        if rule.kind is Kind.PRICE:
            safe = self.safe_window is not None and self.safe_window.contains(now, dt_util.get_default_time_zone())
            if not price_allows(price, rule.limit, safe):
                return False, Status.NO_PRICE if price is None else Status.PRICE_TOO_HIGH
            return True, None
        plan = self._ready_now(now, stretch)
        if plan is None:
            return False, Status.TARGET_UNAVAILABLE
        slot = floor_slot(now)
        # The plan knows only the prices it was given, and a sensor without coming prices gives none.
        too_high = slot in plan.slots and price is not None and rule.limit is not None and price >= rule.limit
        wanted = slot in plan.slots and not too_high
        self._running_slots = [kept for kept in self._running_slots if kept > slot - timedelta(hours=12) and kept != slot]
        if wanted:
            self._running_slots.append(slot)
        if too_high:
            return False, Status.PRICE_TOO_HIGH
        return wanted, None if wanted else _PLAN_STATUS[plan.state]

    # What the card shows

    def planned_slots(self, now: datetime) -> list[datetime]:
        """Return the quarters charging is expected in, as far as they can be told."""
        mode = self.settings["mode"]
        if not self._plugged or self._full_or_last() or mode == Mode.BLOCKED or not self.enabled:
            return []
        left = None
        if self.power and self.soc is not None and (capacity := self.options.get(CONF_CAPACITY)):
            extra = learned_slow_extra(self.lessons) if self.options.get(CONF_LEARN) else None
            left = -(-needed_time((100 - self.soc) / 100 * capacity, self.power, capacity, self.soc, extra) // SLOT)
        if mode == Mode.ALWAYS:
            # How much the car takes isn't known, so always on has no end to show.
            return [] if left is None else slots_between(now, now + _HORIZON)[:left]
        slots: list[datetime] = []
        for index, stretch in enumerate(self._ahead(now)):
            own = [slot for slot in slots_between(max(now, stretch.start), stretch.end + SLOT) if slot < stretch.end]
            if stretch.rule.kind is Kind.READY and index == 0:
                own = [slot for slot in self._plan.slots if slot >= floor_slot(now)] if self._plan and self._plan_key else []
            elif stretch.rule.kind is Kind.READY:
                if self._forecast and any(slot not in self.prices for slot in own):
                    # Its quarters are chosen once its prices are out.
                    break
                own = self._ready_ahead(now, stretch, len(slots))
            elif stretch.rule.kind is Kind.PRICE:
                if self._price_source and not self._forecast:
                    # Whether its quarters are cheap enough is known only as they come.
                    break
                own = [slot for slot in own if (price := self.price_at(slot)) is not None and price < stretch.rule.limit]
            elif stretch.rule.kind is Kind.NONE:
                own = []
            # A quarter that two rules share is the earlier one's.
            slots += [slot for slot in own if not slots or slot > slots[-1]]
            if own and stretch.rule.kind is Kind.READY:
                # The plan is to its first target, and what comes after that is another plan's.
                break
        return slots[:left]

    def _describe(self, now: datetime, wanted: bool | None, reason: Status | None) -> None:
        if not self.enabled:
            self.status = Status.OFF
        elif not self._plugged:
            self.status = Status.HOME_NOT_PLUGGED if self._forgotten else Status.NOT_PLUGGED
        elif self._driver.problem:
            self.status = Status.NOT_RESPONDING
        elif self._full_or_last():
            self.status = Status.FULL
        elif self._charging_or_last():
            self.status = Status.CHARGING
        else:
            self.status = reason or Status.WAITING_FOR_CAR
        slots, ahead = self.planned_slots(now), self._ahead(now)
        ready = next((stretch for stretch in ahead if stretch.rule.kind is Kind.READY), None)
        energy = len(slots) * self.power / 4 if self.power and slots else None
        prices = [self._cost_at(slot) for slot in slots]
        cost = sum(price * self.power / 4 for price in prices) if self.power and slots and None not in prices else None
        later = [slot for slot in slots if slot > now]
        self.attributes = {
            "next_start": later[0].isoformat() if later and self.status is not Status.CHARGING else None,
            "finish": (slots[-1] + SLOT).isoformat() if slots else None,
            "planned_energy": None if energy is None else round(energy, 2),
            "planned_cost": None if cost is None else round(cost, 2),
            "state_of_charge": None if self.soc is None else round(self.soc, 1),
            "charging_power": None if self.power is None else round(self.power, 2),
            "reachable": self._plan.reachable if self._plan and self._plan_key else None,
            # The limit in force, and the target under way or the next to come.
            "limit": ahead[0].rule.limit if ahead else None,
            "ready_by": ready.end.isoformat() if ready else None,
            "target": str(ready.rule.target) if ready else None,
            "target_amount": ready.rule.amount if ready else None,
            "targets": {str(target): state for target, state in self.targets.items()},
            # What the charger does by itself, for when the integration is off.
            "charger": None if self.enabled else self._charger_state(),
        }

    def _charger_state(self) -> str:
        if not self._plugged:
            return "not_plugged"
        if self.allowed() is None:
            return "unavailable"
        if self._full_or_last():
            return "full"
        return "charging" if self._charging_or_last() else "paused"
