"""Constants of the EV charge planner."""

from datetime import timedelta
from enum import StrEnum

DOMAIN = "ev_charge_planner"

# The charger
CONF_METHOD = "method"
METHOD_SWITCH = "switch"
METHOD_ACTIONS = "actions"
CONF_SWITCH = "switch"
CONF_START_ACTION = "start_action"
CONF_STOP_ACTION = "stop_action"
CONF_ALLOWED_ENTITY = "allowed_entity"
CONF_ALLOWED_STATES = "allowed_states"
CONF_CHARGING_ENTITY = "charging_entity"
CONF_CHARGING_STATES = "charging_states"
CONF_POWER_ENTITY = "power_entity"
CONF_ENERGY_ENTITY = "energy_entity"
CONF_FULL_ENTITY = "full_entity"
CONF_FULL_STATES = "full_states"
CONF_ADVANCED = "advanced"
CONF_START_ON_PLUG = "start_on_plug"
CONF_REASSERT = "reassert"
CONF_FALLBACK_START = "fallback_start"
CONF_FALLBACK_STOP = "fallback_stop"

# The car
CONF_PLUG_ENTITY = "plug_entity"
CONF_PLUG_STATES = "plug_states"
CONF_LOCATION_ENTITY = "location_entity"
CONF_HOME_ZONE = "home_zone"
DEFAULT_HOME_ZONE = "zone.home"
CONF_SOC_ENTITY = "soc_entity"
CONF_CAPACITY = "capacity"
CONF_ESTIMATE = "estimate"
CONF_SETTLE = "settle"

# The price
CONF_PRICE_KIND = "price_kind"
PRICE_NONE = "none"
PRICE_FIXED = "fixed"
PRICE_SENSOR = "sensor"
CONF_FIXED_PRICE = "fixed_price"
CONF_PRICE_ENTITY = "price_entity"
CONF_PRICE_UNIT = "price_unit"
UNIT_CURRENCY = "currency"
UNIT_HUNDREDTHS = "hundredths"
CONF_HARD_LIMIT = "hard_limit"

# Planning
CONF_POWER = "charging_power"
CONF_LEARN = "learn"
CONF_SHORTEST_RUN = "shortest_run"
CONF_MARGIN = "margin"
CONF_SAFE_START = "safe_start"
CONF_SAFE_END = "safe_end"

DEFAULT_REASSERT = 25
DEFAULT_SETTLE = 15
DEFAULT_MARGIN = 15
DEFAULT_SHORTEST_RUN = 15

TRIES = 3
CONFIRM_WAIT = timedelta(seconds=90)
READY_WAIT = timedelta(minutes=5)


class Mode(StrEnum):
    """What decides about charging."""

    PRICE = "price"
    ALWAYS = "always"
    BLOCKED = "blocked"
    SCHEDULED = "scheduled"


class Schedule(StrEnum):
    """What the scheduled mode follows."""

    READY_BY = "ready_by"
    WINDOW = "window"


class Target(StrEnum):
    """What ready-by's target is given in."""

    PERCENT = "percent"
    ENERGY = "energy"
    TIME = "time"


STAY = "stay"


class Status(StrEnum):
    """What charging is doing and why."""

    OFF = "off"
    NOT_PLUGGED = "not_plugged"
    NOT_RESPONDING = "not_responding"
    FULL = "full"
    CHARGING = "charging"
    WAITING_FOR_CAR = "waiting_for_car"
    BLOCKED = "blocked"
    PRICE_TOO_HIGH = "price_too_high"
    OVER_HARD_LIMIT = "over_hard_limit"
    NO_PRICE = "no_price"
    WAITING_FOR_WINDOW = "waiting_for_window"
    WAITING_FOR_SLOT = "waiting_for_slot"
    WAITING_FOR_PRICES = "waiting_for_prices"
    TARGET_REACHED = "target_reached"
    TARGET_UNAVAILABLE = "target_unavailable"
    TOO_LATE = "too_late"
