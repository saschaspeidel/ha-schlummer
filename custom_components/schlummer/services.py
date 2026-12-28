"""Actions for automations and for the card."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from collections.abc import Awaitable, Callable
from datetime import datetime, timedelta
from typing import Any, Final
import uuid

import probatio

from homeassistant.const import ATTR_DEVICE_ID
from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv, device_registry as dr
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .manager import UNSET, ChildManager, PhaseChanges
from .models import Interruption, SleepLocation, SleepPhase, SleepType

ATTR_AT: Final = "at"
ATTR_CAREGIVER: Final = "caregiver"
ATTR_DURATION: Final = "duration"
ATTR_END: Final = "end"
ATTR_ID: Final = "id"
ATTR_INTERRUPTION_ID: Final = "interruption_id"
ATTR_INTERRUPTIONS: Final = "interruptions"
ATTR_LOCATION: Final = "location"
ATTR_NOTE: Final = "note"
ATTR_REVISION: Final = "revision"
ATTR_SLEEP_ID: Final = "sleep_id"
ATTR_START: Final = "start"
ATTR_TYPE: Final = "type"

MAX_NOTE_LENGTH: Final = 1000


def _point_in_time(value: Any) -> datetime:
    """Validate a point in time. Without a time zone, it is local time."""
    return dt_util.as_utc(cv.datetime(value))


def _empty_to_none(validator: Callable[[Any], Any]) -> Callable[[Any], Any]:
    """Accept None and an empty text to clear a value."""

    def validate(value: Any) -> Any:
        return None if value is None or value == "" else validator(value)

    return validate


# A duration in minutes, as in the settings
_DURATION: Final = probatio.All(
    probatio.Coerce(float),
    probatio.Range(min=0, min_included=False, max=1440),
    lambda minutes: timedelta(minutes=minutes),
)

_CHILD: Final = {probatio.Required(ATTR_DEVICE_ID): cv.string}

_INTERRUPTION: Final = probatio.Schema(
    {
        probatio.Optional(ATTR_ID): cv.string,
        probatio.Required(ATTR_AT): _point_in_time,
        probatio.Required(ATTR_DURATION): _DURATION,
    }
)

_DETAILS: Final = {
    probatio.Optional(ATTR_END): _empty_to_none(_point_in_time),
    probatio.Optional(ATTR_TYPE): probatio.Coerce(SleepType),
    probatio.Optional(ATTR_INTERRUPTIONS): [_INTERRUPTION],
    probatio.Optional(ATTR_NOTE): _empty_to_none(
        probatio.All(cv.string, probatio.Length(max=MAX_NOTE_LENGTH))
    ),
    probatio.Optional(ATTR_LOCATION): _empty_to_none(probatio.Coerce(SleepLocation)),
    probatio.Optional(ATTR_CAREGIVER): _empty_to_none(cv.string),
}

_EXISTING: Final = {
    probatio.Required(ATTR_SLEEP_ID): cv.string,
    probatio.Optional(ATTR_REVISION): cv.positive_int,
}


def _changes(data: dict[str, Any]) -> PhaseChanges:
    """Translate the fields of an action to the values of a sleep phase."""
    changes: PhaseChanges = {}
    if ATTR_START in data:
        changes["start"] = data[ATTR_START]
    if ATTR_END in data:
        changes["end"] = data[ATTR_END]
    if ATTR_TYPE in data:
        changes["sleep_type"] = data[ATTR_TYPE]
    if ATTR_NOTE in data:
        changes["note"] = data[ATTR_NOTE]
    if ATTR_LOCATION in data:
        changes["location"] = data[ATTR_LOCATION]
    if ATTR_CAREGIVER in data:
        changes["caregiver"] = data[ATTR_CAREGIVER]
    if ATTR_INTERRUPTIONS in data:
        changes["interruptions"] = tuple(
            Interruption(
                interruption_id=item.get(ATTR_ID) or uuid.uuid4().hex,
                at=item[ATTR_AT],
                duration=item[ATTR_DURATION],
            )
            for item in data[ATTR_INTERRUPTIONS]
        )
    return changes


async def _start_sleep(manager: ChildManager, call: ServiceCall) -> SleepPhase:
    return await manager.async_start_sleep(
        call.context.user_id, call.data.get(ATTR_CAREGIVER, UNSET)
    )


async def _add_interruption(manager: ChildManager, call: ServiceCall) -> SleepPhase:
    return await manager.async_add_interruption(
        call.context.user_id, call.data.get(ATTR_DURATION)
    )


async def _undo_interruption(manager: ChildManager, call: ServiceCall) -> SleepPhase:
    return await manager.async_undo_interruption(
        call.context.user_id, call.data.get(ATTR_INTERRUPTION_ID)
    )


async def _end_sleep(manager: ChildManager, call: ServiceCall) -> SleepPhase:
    return await manager.async_end_sleep(call.context.user_id)


async def _create_sleep(manager: ChildManager, call: ServiceCall) -> SleepPhase:
    return await manager.async_create_phase(call.context.user_id, **_changes(call.data))


async def _update_sleep(manager: ChildManager, call: ServiceCall) -> SleepPhase:
    return await manager.async_update_phase(
        call.context.user_id,
        call.data[ATTR_SLEEP_ID],
        call.data.get(ATTR_REVISION),
        **_changes(call.data),
    )


async def _delete_sleep(manager: ChildManager, call: ServiceCall) -> SleepPhase:
    return await manager.async_delete_phase(
        call.data[ATTR_SLEEP_ID], call.data.get(ATTR_REVISION)
    )


async def _start_sound(manager: ChildManager, call: ServiceCall) -> None:
    await manager.sound.async_start(call.data.get(ATTR_DURATION))


async def _stop_sound(manager: ChildManager, _call: ServiceCall) -> None:
    await manager.sound.async_stop()


type _Handler = Callable[[ChildManager, ServiceCall], Awaitable[SleepPhase]]
type _SoundHandler = Callable[[ChildManager, ServiceCall], Awaitable[None]]

# Name -> handler and fields besides the device
ACTIONS: Final[dict[str, tuple[_Handler, dict[Any, Any]]]] = {
    "start_sleep": (
        _start_sleep,
        {probatio.Optional(ATTR_CAREGIVER): _empty_to_none(cv.string)},
    ),
    "add_interruption": (
        _add_interruption,
        {probatio.Optional(ATTR_DURATION): _DURATION},
    ),
    "undo_interruption": (
        _undo_interruption,
        {probatio.Optional(ATTR_INTERRUPTION_ID): cv.string},
    ),
    "end_sleep": (_end_sleep, {}),
    "create_sleep": (
        _create_sleep,
        {probatio.Required(ATTR_START): _point_in_time, **_DETAILS},
    ),
    "update_sleep": (
        _update_sleep,
        {**_EXISTING, probatio.Optional(ATTR_START): _point_in_time, **_DETAILS},
    ),
    "delete_sleep": (_delete_sleep, _EXISTING),
}

SOUND_ACTIONS: Final[dict[str, tuple[_SoundHandler, dict[Any, Any]]]] = {
    "start_sound": (_start_sound, {probatio.Optional(ATTR_DURATION): _DURATION}),
    "stop_sound": (_stop_sound, {}),
}


@callback
def async_get_manager(hass: HomeAssistant, device_id: str) -> ChildManager:
    """Return the manager of the child behind a device."""
    device = dr.async_get(hass).async_get(device_id)
    if device is not None:
        for entry in hass.config_entries.async_loaded_entries(DOMAIN):
            children: dict[str, ChildManager] = entry.runtime_data.children
            for domain, child_id in device.identifiers:
                if domain == DOMAIN and child_id in children:
                    return children[child_id]
    raise ServiceValidationError(
        translation_domain=DOMAIN, translation_key="unknown_child"
    )


@callback
def async_setup_services(hass: HomeAssistant) -> None:
    """Register all actions."""

    def register(name: str, handler: _Handler, fields: dict[Any, Any]) -> None:
        async def handle(call: ServiceCall) -> ServiceResponse:
            manager = async_get_manager(hass, call.data[ATTR_DEVICE_ID])
            return (await handler(manager, call)).as_dict()

        hass.services.async_register(
            DOMAIN,
            name,
            handle,
            schema=probatio.Schema({**_CHILD, **fields}),
            supports_response=SupportsResponse.OPTIONAL,
        )

    def register_sound(
        name: str, handler: _SoundHandler, fields: dict[Any, Any]
    ) -> None:
        async def handle(call: ServiceCall) -> None:
            await handler(async_get_manager(hass, call.data[ATTR_DEVICE_ID]), call)

        hass.services.async_register(
            DOMAIN, name, handle, schema=probatio.Schema({**_CHILD, **fields})
        )

    for name, (handler, fields) in ACTIONS.items():
        register(name, handler, fields)
    for name, (sound_handler, fields) in SOUND_ACTIONS.items():
        register_sound(name, sound_handler, fields)
