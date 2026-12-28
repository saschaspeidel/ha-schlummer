"""WebSocket API for the card. Changes go through the actions."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from datetime import date, datetime, time, timedelta
from typing import Any, Final

import probatio

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util

from .logic import DaySummary, NightSummary, day_of
from .manager import ChildManager
from .models import SleepPhase
from .services import async_get_manager

# Days in the live view of the card, today included
LIVE_DAYS: Final = 7
MAX_HISTORY_DAYS: Final = 366


@callback
def async_setup_websocket_api(hass: HomeAssistant) -> None:
    """Register the commands."""
    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_history)


def _seconds(duration: timedelta | None) -> int | None:
    """Return a duration in seconds."""
    return None if duration is None else round(duration.total_seconds())


def _time(value: datetime | None) -> str | None:
    """Return a point in time as text."""
    return None if value is None else value.isoformat()


def _night(night: NightSummary | None) -> dict[str, Any] | None:
    """Return a night for the card."""
    if night is None:
        return None
    return {
        "start": _time(night.start),
        "end": _time(night.end),
        "net_sleep": _seconds(night.net_sleep),
        "awake": _seconds(night.awake),
        "interruptions": night.interruptions,
    }


def _day(day: DaySummary) -> dict[str, Any]:
    """Return a day for the card."""
    return {
        "day": day.day.isoformat(),
        "night": _night(day.night),
        "naps": day.naps,
        "nap_sleep": _seconds(day.nap_sleep),
        "awake": _seconds(day.awake),
    }


def _period(manager: ChildManager, first: date, last: date) -> dict[str, Any]:
    """Return the summaries and all sleep phases that belong to a period.

    A phase also belongs to it if only a part of it lies within, as the timeline
    of the card shows calendar days.
    """
    tz = dt_util.get_default_time_zone()
    begin = datetime.combine(first, time.min, tz)
    finish = datetime.combine(last + timedelta(days=1), time.min, tz)

    def phase(item: SleepPhase, day: date) -> dict[str, Any]:
        return {**item.as_dict(), "day": day.isoformat()}

    phases = []
    for item in manager.records.sleeps:
        day = day_of(item, manager.settings, tz)
        visible = item.start < finish and (item.end is None or item.end > begin)
        if first <= day <= last or visible:
            phases.append(phase(item, day))
    return {
        "days": [_day(day) for day in manager.async_summarize(first, last)],
        "sleeps": phases,
    }


def _snapshot(manager: ChildManager, user_id: str) -> dict[str, Any]:
    """Return everything the card shows without further requests."""
    overview = manager.overview
    settings = manager.settings
    suggestion = overview.suggestion
    today = overview.today.day
    return {
        "name": manager.name,
        "now": _time(dt_util.utcnow()),
        "current": overview.current.as_dict() if overview.current else None,
        "since": _time(overview.since),
        "last_night": _night(overview.last_night),
        "suggestion": {
            "type": suggestion.sleep_type.value,
            "earliest": _time(suggestion.earliest),
            "suggested": _time(suggestion.suggested),
            "latest": _time(suggestion.latest),
            "bedtime": _time(suggestion.bedtime),
        }
        if suggestion
        else None,
        "interruption_minutes": settings.interruption.total_seconds() / 60,
        "caregivers": [
            {"id": item.caregiver_id, "label": item.label}
            for item in settings.caregivers
        ],
        "preselected_caregiver": manager.async_preselected_caregiver(user_id),
        **_period(manager, today - timedelta(days=LIVE_DAYS - 1), today),
    }


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "schlummer/subscribe",
        probatio.Required("device_id"): str,
    }
)
@callback
def ws_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send the live view now and after every change."""
    try:
        manager = async_get_manager(hass, msg["device_id"])
    except HomeAssistantError as err:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, str(err))
        return

    @callback
    def send() -> None:
        connection.send_event(msg["id"], _snapshot(manager, connection.user.id))

    connection.subscriptions[msg["id"]] = manager.async_add_listener(send)
    connection.send_result(msg["id"])
    send()


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "schlummer/history",
        probatio.Required("device_id"): str,
        probatio.Required("first"): cv.date,
        probatio.Required("last"): cv.date,
    }
)
@callback
def ws_history(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send the summaries and sleep phases of a past period."""
    first: date = msg["first"]
    last: date = msg["last"]
    if not timedelta(0) <= last - first < timedelta(days=MAX_HISTORY_DAYS):
        connection.send_error(
            msg["id"], websocket_api.ERR_INVALID_FORMAT, "Invalid period"
        )
        return
    try:
        manager = async_get_manager(hass, msg["device_id"])
    except HomeAssistantError as err:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, str(err))
        return
    connection.send_result(msg["id"], _period(manager, first, last))
