"""The websocket commands the card reads what isn't in the entities with."""

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from .const import CONF_CAPACITY, DOMAIN
from .controller import Controller


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the commands."""
    websocket_api.async_register_command(hass, ws_charger)
    websocket_api.async_register_command(hass, ws_sessions)


def _controller(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> Controller | None:
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    if entry is None or entry.domain != DOMAIN or entry.state is not ConfigEntryState.LOADED:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "No such charger")
        return None
    return entry.runtime_data


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/charger", vol.Required("entry_id"): str})
@callback
def ws_charger(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Send a charger's entities, prices and plan, and its latest session."""
    if (controller := _controller(hass, connection, msg)) is None:
        return
    entry = controller.entry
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
            "prices": [[slot.isoformat(), price] for slot, price in sorted(controller.prices.items())],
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
