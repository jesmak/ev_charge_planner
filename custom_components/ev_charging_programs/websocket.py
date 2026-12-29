"""The websocket commands the card reads what isn't in the entities with, and edits the programs with."""

from collections.abc import Callable
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from .const import CONF_CAPACITY, DOMAIN, Target
from .controller import Controller
from .programs import Kind

_LIMIT = vol.Any(None, vol.Coerce(float))
_RULE = vol.Any(
    {
        vol.Required("kind"): Kind.READY,
        vol.Optional("limit"): _LIMIT,
        vol.Required("target"): vol.Coerce(Target),
        vol.Required("amount"): vol.All(vol.Coerce(float), vol.Range(min=0, min_included=False)),
    },
    vol.Schema({vol.Required("kind"): vol.In([Kind.PRICE, Kind.ALWAYS, Kind.NONE]), vol.Optional("limit"): _LIMIT}, extra=vol.REMOVE_EXTRA),
)
_TIME = vol.Match(r"^([01]\d|2[0-3]):[0-5]\d$")
_PROGRAM = vol.Schema(
    {
        vol.Optional("id"): str,
        vol.Required("name"): str,
        vol.Required("base"): _RULE,
        vol.Required("periods"): [
            {
                vol.Required("days"): [vol.All(int, vol.Range(min=0, max=6))],
                vol.Required("start"): _TIME,
                vol.Required("end"): _TIME,
                vol.Required("rule"): _RULE,
            }
        ],
    }
)


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the commands."""
    websocket_api.async_register_command(hass, ws_charger)
    for command in (ws_sessions, ws_save_program, ws_delete_program):
        websocket_api.async_register_command(hass, command)


def _controller(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> Controller | None:
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    if entry is None or entry.domain != DOMAIN:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "No such charger")
        return None
    if entry.state is not ConfigEntryState.LOADED:
        # Such as while Home Assistant starts. The card then says that the charger is unavailable, not that it is gone.
        connection.send_error(msg["id"], "not_loaded", "The charger isn't loaded")
        return None
    return entry.runtime_data


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/charger", vol.Required("entry_id"): str})
@callback
def ws_charger(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Send a charger's entities, prices and plan, and its latest session."""
    if (controller := _controller(hass, connection, msg)) is None:
        return
    entry = controller.entry
    slots = sorted(controller.prices)
    prefix = f"{entry.entry_id}_"
    entities = er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
    connection.send_result(
        msg["id"],
        {
            "name": entry.title,
            "entities": {entity.unique_id.removeprefix(prefix): entity.entity_id for entity in entities},
            "currency": hass.config.currency,
            "price_kind": entry.options["price_kind"],
            "price_scale": controller.price_scale,
            "price_unit": controller.price_unit,
            "forecast": controller.forecast,
            "power": controller.power_now,
            "capacity": entry.options.get(CONF_CAPACITY),
            "counts_energy": controller.counts_energy,
            # Each quarter's price, and the limit in force then.
            "prices": [
                [slot.isoformat(), controller.prices[slot], limit] for slot, limit in zip(slots, controller.limits(slots), strict=True)
            ],
            "programs": [program.as_dict() for program in controller.programs],
            "program": controller.program.id,
            "planned": [slot.isoformat() for slot in controller.planned_slots(dt_util.utcnow())],
            "charged": [slot.isoformat() for slot in controller.charged_slots],
            "session": controller.session.as_dict() if controller.session else None,
            "last_session": controller.sessions[-1].as_dict() if controller.sessions else None,
        },
    )


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/sessions", vol.Required("entry_id"): str})
@callback
def ws_sessions(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Send every session of a charger, the oldest first."""
    if controller := _controller(hass, connection, msg):
        connection.send_result(msg["id"], [session.as_dict() for session in controller.sessions])


def _change(connection: websocket_api.ActiveConnection, msg: dict[str, Any], change: Callable[[], Any]) -> None:
    """Make the change, or tell why it can't be made."""
    try:
        connection.send_result(msg["id"], change())
    except ValueError as error:
        connection.send_error(msg["id"], str(error), f"The program can't be used: {error}")


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/save_program", vol.Required("entry_id"): str, vol.Required("program"): _PROGRAM}
)
@callback
def ws_save_program(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Change a program, or add one, and send it."""
    if controller := _controller(hass, connection, msg):
        _change(connection, msg, lambda: controller.save_program(msg["program"]).as_dict())


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/delete_program", vol.Required("entry_id"): str, vol.Required("program_id"): str}
)
@callback
def ws_delete_program(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Remove a program."""
    if controller := _controller(hass, connection, msg):
        _change(connection, msg, lambda: controller.delete_program(msg["program_id"]))
