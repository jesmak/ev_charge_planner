"""The websocket command the card reads what isn't in the entities with."""

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from .const import DOMAIN


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the command."""
    websocket_api.async_register_command(hass, ws_charger)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/charger", vol.Required("entry_id"): str})
@callback
def ws_charger(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Send a charger's entities, prices, plan and sessions."""
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    if entry is None or entry.domain != DOMAIN or entry.state is not ConfigEntryState.LOADED:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "No such charger")
        return
    controller = entry.runtime_data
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
            "prices": [[slot.isoformat(), price] for slot, price in sorted(controller.prices.items())],
            "planned": [slot.isoformat() for slot in controller.planned_slots(dt_util.utcnow())],
            "charged": [slot.isoformat() for slot in controller.charged_slots],
            "session": controller.session.as_dict() if controller.session else None,
            "sessions": [session.as_dict() for session in controller.sessions],
        },
    )
