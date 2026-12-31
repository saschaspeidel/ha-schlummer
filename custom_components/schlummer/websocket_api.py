"""WebSocket API for the card. Changes go through the actions."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from datetime import date, datetime, time, timedelta
from typing import Any, Final

import probatio

from homeassistant.components import websocket_api
from homeassistant.config_entries import (
    SIGNAL_CONFIG_ENTRY_CHANGED,
    ConfigEntry,
    ConfigEntryChange,
)
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .frontend import CARD_VERSION
from .growth import CURVES, MeasurementKind
from .logic import DaySummary, NightSummary, day_of
from .manager import ChildManager
from .models import Measurement, SleepPhase
from .services import async_get_manager
from .sounds import SoundPlayer

# Days in the live view of the card, today included
LIVE_DAYS: Final = 7
MAX_HISTORY_DAYS: Final = 366


@callback
def async_setup_websocket_api(hass: HomeAssistant) -> None:
    """Register the commands."""
    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_history)
    websocket_api.async_register_command(hass, ws_growth_curves)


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
    # The assignment to a day is too expensive for the records of several years.
    # The margin covers night sleep that starts on the day before.
    relevant = begin - timedelta(days=2)
    for item in manager.records.sleeps:
        if item.end is not None and item.end < relevant:
            continue
        day = day_of(item, manager.settings, tz)
        visible = item.start < finish and (item.end is None or item.end > begin)
        if first <= day <= last or visible:
            phases.append(phase(item, day))
    return {
        "days": [_day(day) for day in manager.async_summarize(first, last)],
        "sleeps": phases,
    }


def _sound(sound: SoundPlayer) -> dict[str, Any] | None:
    """Return the state of the sound, or None if no sound is set up."""
    if sound.settings is None:
        return None
    return {
        "ends_at": _time(sound.session.ends_at) if sound.session else None,
        "until_wake": sound.session is not None and sound.session.until_wake,
        "minutes": sound.settings.duration.total_seconds() / 60,
        "error": sound.error,
    }


def _measurement(manager: ChildManager, item: Measurement) -> dict[str, Any]:
    """Return a measurement with its percentiles."""

    def percentile(kind: MeasurementKind, value: float | None) -> float | None:
        return None if value is None else manager.percentile(kind, item.day, value)

    return {
        **item.as_dict(),
        "weight_percentile": percentile(MeasurementKind.WEIGHT, item.weight),
        "height_percentile": percentile(MeasurementKind.HEIGHT, item.height),
    }


def _snapshot(manager: ChildManager, user_id: str) -> dict[str, Any]:
    """Return everything the card shows without further requests."""
    overview = manager.overview
    settings = manager.settings
    suggestion = overview.suggestion
    today = overview.today.day
    return {
        "available": True,
        # Lets a card from the browser cache notice that it is outdated
        "version": CARD_VERSION,
        "name": manager.name,
        "now": _time(dt_util.utcnow()),
        "current": overview.current.as_dict() if overview.current else None,
        "since": _time(overview.since),
        # Somebody puts the child to bed, but it does not sleep yet
        "settling": {
            "since": _time(overview.settling.since),
            "caregiver_id": overview.settling.caregiver_id,
            "is_decided": overview.settling.is_decided,
        }
        if overview.settling
        else None,
        "last_night": _night(overview.last_night),
        "suggestion": {
            "type": suggestion.sleep_type.value,
            "earliest": _time(suggestion.earliest),
            "suggested": _time(suggestion.suggested),
            "latest": _time(suggestion.latest),
            "bedtime": _time(suggestion.bedtime),
            "basis": suggestion.basis.value,
        }
        if suggestion
        else None,
        "wake_up": {
            "earliest": _time(overview.wake_up.earliest),
            "expected": _time(overview.wake_up.expected),
            "latest": _time(overview.wake_up.latest),
            "original": _time(overview.wake_up.original),
        }
        if overview.wake_up
        else None,
        "sound": _sound(manager.sound),
        "interruption_minutes": settings.interruption.total_seconds() / 60,
        "caregivers": [
            {"id": item.caregiver_id, "label": item.label}
            for item in settings.caregivers
        ],
        "preselected_caregiver": manager.async_preselected_caregiver(user_id),
        "birth_date": settings.birth_date.isoformat(),
        # Without the sex, there are no percentiles
        "percentiles": settings.sex is not None,
        # A few per month at most, so all of them fit into the live view
        "measurements": [
            _measurement(manager, item) for item in manager.records.measurements
        ],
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
    """Send the live view now and after every change.

    The subscription outlives a reload, which follows every change of the
    settings. In between, or if the child was removed, the view is unavailable.
    """
    followed: ChildManager | None = None
    stop_following: CALLBACK_TYPE | None = None

    @callback
    def send() -> None:
        if followed is None:
            connection.send_event(msg["id"], {"available": False})
        else:
            connection.send_event(msg["id"], _snapshot(followed, connection.user.id))

    @callback
    def follow() -> bool:
        """Listen to the current manager of the child. Returns if it changed."""
        nonlocal followed, stop_following
        try:
            manager = async_get_manager(hass, msg["device_id"])
        except HomeAssistantError:
            manager = None
        if manager is followed:
            return False
        if stop_following is not None:
            stop_following()
        followed = manager
        stop_following = manager.async_add_listener(send) if manager else None
        return True

    @callback
    def entry_changed(_change: ConfigEntryChange, entry: ConfigEntry) -> None:
        if entry.domain == DOMAIN and follow():
            send()

    stop_waiting = async_dispatcher_connect(
        hass, SIGNAL_CONFIG_ENTRY_CHANGED, entry_changed
    )

    @callback
    def unsubscribe() -> None:
        stop_waiting()
        if stop_following is not None:
            stop_following()

    follow()
    connection.subscriptions[msg["id"]] = unsubscribe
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


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "schlummer/growth_curves",
        probatio.Required("device_id"): str,
    }
)
@callback
def ws_growth_curves(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send the lines of the WHO percentiles from birth until today."""
    try:
        manager = async_get_manager(hass, msg["device_id"])
    except HomeAssistantError as err:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, str(err))
        return
    today = dt_util.now().date()
    connection.send_result(
        msg["id"],
        {
            "percentiles": CURVES,
            **{
                kind.value: manager.growth_reference.curves(
                    kind, manager.settings, today
                )
                for kind in MeasurementKind
            },
        },
    )
