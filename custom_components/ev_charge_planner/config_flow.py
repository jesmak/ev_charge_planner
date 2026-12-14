"""Setting up a charger, its car, the price and the planning, each a step of its own."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.const import CONF_NAME
from homeassistant.core import HomeAssistant, callback
from homeassistant.data_entry_flow import section
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.script import async_validate_actions_config
from homeassistant.helpers.selector import (
    ActionSelector,
    BooleanSelector,
    EntitySelector,
    EntitySelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TimeSelector,
)
from homeassistant.util import dt as dt_util

from .const import (
    CONF_ADVANCED,
    CONF_ALLOWED_ENTITY,
    CONF_ALLOWED_STATES,
    CONF_CAPACITY,
    CONF_CHARGING_ENTITY,
    CONF_CHARGING_STATES,
    CONF_ENERGY_ENTITY,
    CONF_ESTIMATE,
    CONF_FALLBACK_START,
    CONF_FALLBACK_STOP,
    CONF_FIXED_PRICE,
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
    CONF_START_ACTION,
    CONF_START_ON_PLUG,
    CONF_STOP_ACTION,
    CONF_SWITCH,
    DEFAULT_HOME_ZONE,
    DEFAULT_MARGIN,
    DEFAULT_REASSERT,
    DEFAULT_SETTLE,
    DEFAULT_SHORTEST_RUN,
    DOMAIN,
    METHOD_ACTIONS,
    METHOD_SWITCH,
    PRICE_FIXED,
    PRICE_NONE,
    PRICE_SENSOR,
    UNIT_CURRENCY,
    UNIT_HUNDREDTHS,
)
from .prices import SLOT, read_prices

_ADVANCED = (CONF_START_ON_PLUG, CONF_REASSERT, CONF_FALLBACK_START, CONF_FALLBACK_STOP)
_ANY = EntitySelector()
_SENSOR = EntitySelector(EntitySelectorConfig(domain="sensor"))
_STATES = SelectSelector(SelectSelectorConfig(options=[], custom_value=True, multiple=True))


def _entity(*domains: str) -> EntitySelector:
    return EntitySelector(EntitySelectorConfig(domain=list(domains)))


def _number(low: float, high: float, step: float | str, unit: str | None = None) -> NumberSelector:
    config = NumberSelectorConfig(min=low, max=high, step=step, mode=NumberSelectorMode.BOX)
    if unit:
        config["unit_of_measurement"] = unit
    return NumberSelector(config)


def _choice(options: list[str], key: str) -> SelectSelector:
    return SelectSelector(SelectSelectorConfig(options=options, translation_key=key, mode=SelectSelectorMode.LIST))


def _optional(key: str, values: Mapping[str, Any]) -> vol.Optional:
    # A suggested value rather than a default, so that a field can be emptied.
    return vol.Optional(key, description={"suggested_value": values.get(key)})


def charger_schema(values: Mapping[str, Any], creating: bool) -> vol.Schema:
    """Return the charger's form."""
    fields: dict[Any, Any] = {}
    if creating:
        fields[vol.Required(CONF_NAME, default=values.get(CONF_NAME, vol.UNDEFINED))] = TextSelector()
    fields |= {
        vol.Required(CONF_METHOD, default=values.get(CONF_METHOD, METHOD_SWITCH)): _choice([METHOD_SWITCH, METHOD_ACTIONS], "method"),
        _optional(CONF_SWITCH, values): _entity("switch", "input_boolean"),
        _optional(CONF_CHARGING_ENTITY, values): _ANY,
        _optional(CONF_CHARGING_STATES, values): _STATES,
        _optional(CONF_POWER_ENTITY, values): _SENSOR,
        _optional(CONF_ENERGY_ENTITY, values): _SENSOR,
        _optional(CONF_FULL_ENTITY, values): _ANY,
        _optional(CONF_FULL_STATES, values): _STATES,
        vol.Required(CONF_ADVANCED): section(
            vol.Schema(
                {
                    vol.Required(CONF_START_ON_PLUG, default=values.get(CONF_START_ON_PLUG, False)): BooleanSelector(),
                    vol.Required(CONF_REASSERT, default=values.get(CONF_REASSERT, DEFAULT_REASSERT)): _number(10, 240, 1, "min"),
                    _optional(CONF_FALLBACK_START, values): ActionSelector(),
                    _optional(CONF_FALLBACK_STOP, values): ActionSelector(),
                }
            ),
            {"collapsed": True},
        ),
    }
    return vol.Schema(fields)


def actions_schema(values: Mapping[str, Any]) -> vol.Schema:
    """Return the form of the user's own start and stop."""
    return vol.Schema(
        {
            vol.Required(CONF_START_ACTION, default=values.get(CONF_START_ACTION, vol.UNDEFINED)): ActionSelector(),
            vol.Required(CONF_STOP_ACTION, default=values.get(CONF_STOP_ACTION, vol.UNDEFINED)): ActionSelector(),
            vol.Required(CONF_ALLOWED_ENTITY, default=values.get(CONF_ALLOWED_ENTITY, vol.UNDEFINED)): _ANY,
            _optional(CONF_ALLOWED_STATES, values): _STATES,
        }
    )


def car_schema(values: Mapping[str, Any]) -> vol.Schema:
    """Return the car's form."""
    return vol.Schema(
        {
            _optional(CONF_PLUG_ENTITY, values): _ANY,
            _optional(CONF_PLUG_STATES, values): _STATES,
            _optional(CONF_LOCATION_ENTITY, values): _entity("device_tracker", "person"),
            vol.Required(CONF_HOME_ZONE, default=values.get(CONF_HOME_ZONE, DEFAULT_HOME_ZONE)): _entity("zone"),
            _optional(CONF_SOC_ENTITY, values): _SENSOR,
            _optional(CONF_CAPACITY, values): _number(1, 300, "any", "kWh"),
            vol.Required(CONF_ESTIMATE, default=values.get(CONF_ESTIMATE, False)): BooleanSelector(),
            vol.Required(CONF_SETTLE, default=values.get(CONF_SETTLE, DEFAULT_SETTLE)): _number(0, 120, 1, "min"),
            _optional(CONF_REMIND, values): _number(1, 240, 1, "min"),
        }
    )


def price_schema(values: Mapping[str, Any]) -> vol.Schema:
    """Return the price's form."""
    kinds = [PRICE_NONE, PRICE_FIXED, PRICE_SENSOR]
    units = [UNIT_CURRENCY, UNIT_HUNDREDTHS]
    return vol.Schema(
        {
            vol.Required(CONF_PRICE_KIND, default=values.get(CONF_PRICE_KIND, PRICE_NONE)): _choice(kinds, "price_kind"),
            _optional(CONF_FIXED_PRICE, values): _number(-1000, 1000, "any"),
            _optional(CONF_PRICE_ENTITY, values): _SENSOR,
            vol.Required(CONF_PRICE_UNIT, default=values.get(CONF_PRICE_UNIT, UNIT_CURRENCY)): _choice(units, "price_unit"),
        }
    )


def planning_schema(values: Mapping[str, Any]) -> vol.Schema:
    """Return the planning's form."""
    return vol.Schema(
        {
            _optional(CONF_POWER, values): _number(0.1, 400, "any", "kW"),
            vol.Required(CONF_LEARN, default=values.get(CONF_LEARN, False)): BooleanSelector(),
            vol.Required(CONF_SHORTEST_RUN, default=values.get(CONF_SHORTEST_RUN, DEFAULT_SHORTEST_RUN)): _number(15, 240, 15, "min"),
            vol.Required(CONF_MARGIN, default=values.get(CONF_MARGIN, DEFAULT_MARGIN)): _number(0, 240, 1, "min"),
            _optional(CONF_SAFE_START, values): TimeSelector(),
            _optional(CONF_SAFE_END, values): TimeSelector(),
        }
    )


async def _check_actions(hass: HomeAssistant, values: Mapping[str, Any], keys: tuple[str, ...], errors: dict[str, str], field: str) -> None:
    for key in keys:
        try:
            await async_validate_actions_config(hass, cv.SCRIPT_SCHEMA(values.get(key) or []))
        except (vol.Invalid, HomeAssistantError):
            errors[field or key] = "invalid_action"


def _counts_energy(values: Mapping[str, Any]) -> bool:
    return bool(values.get(CONF_ENERGY_ENTITY) or values.get(CONF_POWER_ENTITY))


async def check_charger(hass: HomeAssistant, values: Mapping[str, Any]) -> dict[str, str]:
    """Return the charger's errors."""
    errors: dict[str, str] = {}
    if values[CONF_METHOD] == METHOD_SWITCH and not values.get(CONF_SWITCH):
        errors[CONF_SWITCH] = "required"
    if values.get(CONF_FULL_ENTITY) and not values.get(CONF_FULL_STATES):
        errors[CONF_FULL_STATES] = "required"
    if (values.get(CONF_LEARN) or values.get(CONF_ESTIMATE)) and not _counts_energy(values):
        errors[CONF_ENERGY_ENTITY] = "required"
    await _check_actions(hass, values, (CONF_FALLBACK_START, CONF_FALLBACK_STOP), errors, "base")
    return errors


async def check_actions(hass: HomeAssistant, values: Mapping[str, Any]) -> dict[str, str]:
    """Return the actions' errors."""
    errors = {key: "required" for key in (CONF_START_ACTION, CONF_STOP_ACTION) if not values.get(key)}
    await _check_actions(hass, values, (CONF_START_ACTION, CONF_STOP_ACTION), errors, "")
    return errors


async def check_car(hass: HomeAssistant, values: Mapping[str, Any]) -> dict[str, str]:
    """Return the car's errors."""
    needed = {CONF_PLUG_ENTITY, CONF_LOCATION_ENTITY} if values.get(CONF_REMIND) else set()
    if values[CONF_ESTIMATE]:
        needed |= {CONF_PLUG_ENTITY, CONF_SOC_ENTITY, CONF_CAPACITY}
    errors = {key: "required" for key in needed if not values.get(key)}
    if values[CONF_ESTIMATE] and not _counts_energy(values):
        errors[CONF_ESTIMATE] = "needs_energy"
    return errors


async def check_price(hass: HomeAssistant, values: Mapping[str, Any]) -> dict[str, str]:
    """Return the price's errors."""
    if values[CONF_PRICE_KIND] == PRICE_FIXED and values.get(CONF_FIXED_PRICE) is None:
        return {CONF_FIXED_PRICE: "required"}
    if values[CONF_PRICE_KIND] != PRICE_SENSOR:
        return {}
    if not values.get(CONF_PRICE_ENTITY):
        return {CONF_PRICE_ENTITY: "required"}
    state = hass.states.get(values[CONF_PRICE_ENTITY])
    if state is None:
        return {CONF_PRICE_ENTITY: "not_found"}
    try:
        read_prices(state.attributes)
    except (KeyError, TypeError, ValueError):
        return {CONF_PRICE_ENTITY: "unreadable_prices"}
    return {}


def found_prices(hass: HomeAssistant, values: Mapping[str, Any]) -> tuple[str, dict[str, str]] | None:
    """Return the step that tells what the price sensor has, with its figures."""
    state = hass.states.get(values[CONF_PRICE_ENTITY]) if values[CONF_PRICE_KIND] == PRICE_SENSOR else None
    if state is None:
        return None
    if prices := read_prices(state.attributes):
        until = dt_util.as_local(max(prices) + SLOT)
        return "price_forecast", {"until": f"{until:%Y-%m-%d %H:%M}"}
    return "price_current", {"price": state.state, "unit": state.attributes.get("unit_of_measurement", "")}


async def check_planning(hass: HomeAssistant, values: Mapping[str, Any]) -> dict[str, str]:
    """Return the planning's errors."""
    if bool(values.get(CONF_SAFE_START)) != bool(values.get(CONF_SAFE_END)):
        return {CONF_SAFE_END if values.get(CONF_SAFE_START) else CONF_SAFE_START: "required"}
    if values[CONF_LEARN] and not _counts_energy(values):
        return {CONF_LEARN: "needs_energy"}
    return {}


SCHEMAS = {"actions": actions_schema, "car": car_schema, "price": price_schema, "planning": planning_schema}
CHECKS = {"charger": check_charger, "actions": check_actions, "car": check_car, "price": check_price, "planning": check_planning}


def _flat(user_input: dict[str, Any]) -> dict[str, Any]:
    values = {key: value for key, value in user_input.items() if key != CONF_ADVANCED}
    return values | user_input.get(CONF_ADVANCED, {})


def _keys(step: str) -> set[str]:
    schema = charger_schema({}, False) if step == "charger" else SCHEMAS[step]({})
    return {str(key) for key in schema.schema} - {CONF_ADVANCED} | (set(_ADVANCED) if step == "charger" else set())


class PlannerConfigFlow(ConfigFlow, domain=DOMAIN):
    """Adds a charger."""

    VERSION = 1

    def __init__(self) -> None:
        """Start with nothing filled in."""
        self._values: dict[str, Any] = {}

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> PlannerOptionsFlow:
        """Return the flow of the settings."""
        return PlannerOptionsFlow()

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Ask for the charger."""
        errors: dict[str, str] = {}
        if user_input is not None:
            values = _flat(user_input)
            errors = await check_charger(self.hass, values)
            if not errors:
                self._values = values
                return await (self.async_step_actions() if values[CONF_METHOD] == METHOD_ACTIONS else self.async_step_car())
            user_input = values
        return self.async_show_form(step_id="user", data_schema=charger_schema(user_input or {}, True), errors=errors)

    async def async_step_actions(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Ask for the user's own start and stop."""
        return await self._async_step("actions", user_input, self.async_step_car)

    async def async_step_car(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Ask for the car."""
        return await self._async_step("car", user_input, self.async_step_price)

    async def async_step_price(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Ask for the price."""
        return await self._async_step("price", user_input, self._async_price_read)

    async def _async_price_read(self) -> ConfigFlowResult:
        if found := found_prices(self.hass, self._values):
            return self.async_show_form(step_id=found[0], data_schema=vol.Schema({}), description_placeholders=found[1])
        return await self.async_step_planning()

    async def async_step_price_forecast(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Tell that the sensor has coming prices."""
        return await self.async_step_planning()

    async def async_step_price_current(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Tell that the sensor has only the current price."""
        return await self.async_step_planning()

    async def async_step_planning(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Ask for the planning."""
        return await self._async_step("planning", user_input, self._async_create)

    async def _async_create(self) -> ConfigFlowResult:
        return self.async_create_entry(title=self._values.pop(CONF_NAME), data={}, options=self._values)

    async def _async_step(self, step: str, user_input: dict[str, Any] | None, following: Any) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            errors = await CHECKS[step](self.hass, self._values | user_input)
            if not errors:
                self._values |= user_input
                return await following()
        return self.async_show_form(step_id=step, data_schema=SCHEMAS[step](user_input or {}), errors=errors)


class PlannerOptionsFlow(OptionsFlow):
    """Changes a charger's settings, one step at a time."""

    def __init__(self) -> None:
        """Start with nothing changed."""
        self._values: dict[str, Any] = {}

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Offer the steps."""
        return self.async_show_menu(step_id="init", menu_options=["charger", "car", "price", "planning"])

    async def async_step_charger(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Change the charger."""
        errors: dict[str, str] = {}
        values: Mapping[str, Any] = self.config_entry.options
        if user_input is not None:
            values = _flat(user_input)
            merged = self._merged("charger", values)
            errors = await check_charger(self.hass, merged)
            if not errors:
                self._values = merged
                return await self.async_step_actions() if values[CONF_METHOD] == METHOD_ACTIONS else self._save()
        return self.async_show_form(step_id="charger", data_schema=charger_schema(values, False), errors=errors)

    async def async_step_actions(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Change the user's own start and stop."""
        return await self._async_step("actions", user_input)

    async def async_step_car(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Change the car."""
        return await self._async_step("car", user_input)

    async def async_step_price(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Change the price."""
        return await self._async_step("price", user_input)

    async def async_step_price_forecast(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Tell that the sensor has coming prices."""
        return self._save()

    async def async_step_price_current(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Tell that the sensor has only the current price."""
        return self._save()

    async def async_step_planning(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Change the planning."""
        return await self._async_step("planning", user_input)

    async def _async_step(self, step: str, user_input: dict[str, Any] | None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            merged = self._merged(step, user_input)
            errors = await CHECKS[step](self.hass, merged)
            if not errors:
                self._values = merged
                if step == "price" and (found := found_prices(self.hass, user_input)):
                    return self.async_show_form(step_id=found[0], data_schema=vol.Schema({}), description_placeholders=found[1])
                return self._save()
        values = self.config_entry.options if user_input is None else user_input
        return self.async_show_form(step_id=step, data_schema=SCHEMAS[step](values), errors=errors)

    def _merged(self, step: str, values: Mapping[str, Any]) -> dict[str, Any]:
        # A field left empty isn't in the input, so the step's old values go first.
        gone = _keys(step)
        if values.get(CONF_METHOD) == METHOD_SWITCH:
            gone |= _keys("actions")
        kept = {key: value for key, value in (self._values or self.config_entry.options).items() if key not in gone}
        return {**kept, **values}

    def _save(self) -> ConfigFlowResult:
        return self.async_create_entry(data=self._values)
