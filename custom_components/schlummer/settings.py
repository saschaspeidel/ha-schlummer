"""Settings of a child, read from its config subentry."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, time, timedelta
from enum import StrEnum
from typing import Any, Self

from .const import (
    CONF_BIRTH_DATE,
    CONF_CAREGIVER_ID,
    CONF_CAREGIVER_LABEL,
    CONF_CAREGIVER_PERSON_ID,
    CONF_CAREGIVERS,
    CONF_DUE_DATE,
    CONF_INTERRUPTION_MINUTES,
    CONF_NIGHT_END,
    CONF_NIGHT_START,
    CONF_NO_NAPS,
    CONF_NOTIFY_ENABLED,
    CONF_NOTIFY_LEAD_MINUTES,
    CONF_NOTIFY_MEASUREMENT_DAYS,
    CONF_NOTIFY_QUIET_END,
    CONF_NOTIFY_QUIET_START,
    CONF_NOTIFY_RECIPIENTS,
    CONF_SEX,
    CONF_SOUND_AFTER_MINUTES,
    CONF_SOUND_AUTOMATIC,
    CONF_SOUND_FADE_MINUTES,
    CONF_SOUND_LIGHT,
    CONF_SOUND_LIGHT_BRIGHTNESS,
    CONF_SOUND_MEDIA,
    CONF_SOUND_MINUTES,
    CONF_SOUND_PLAYER,
    CONF_SOUND_UNTIL_WAKE,
    CONF_SOUND_VOLUME,
    CONF_SOUND_VOLUME_MAX,
    CONF_SOUND_VOLUME_NIGHT,
    CONF_WAKE_WINDOW_MAX,
    CONF_WAKE_WINDOW_MIN,
    DEFAULT_NOTIFY_LEAD_MINUTES,
)


@dataclass(frozen=True, kw_only=True, slots=True)
class Caregiver:
    """Somebody who can put the child to bed."""

    caregiver_id: str
    label: str
    person_id: str | None


@dataclass(frozen=True, kw_only=True, slots=True)
class WakeWindow:
    """Time awake after which the child should sleep again."""

    minimum: timedelta
    maximum: timedelta

    @property
    def middle(self) -> timedelta:
        """Return the time awake to aim for."""
        return (self.minimum + self.maximum) / 2


@dataclass(frozen=True, kw_only=True, slots=True)
class NotificationSettings:
    """When to tell whom that the child gets tired or has to be measured.

    Entities are stored by their registry ID, as an entity ID can be renamed.
    """

    # Only for the message before the next sleep
    enabled: bool = False
    recipients: tuple[str, ...] = ()
    lead: timedelta = timedelta(minutes=DEFAULT_NOTIFY_LEAD_MINUTES)
    # Time after the latest measurement until the reminder, None without one
    measurement_interval: timedelta | None = None
    quiet_start: time | None = None
    quiet_end: time | None = None

    def is_quiet(self, local_time: time) -> bool:
        """Return if no message may be sent at a time of day."""
        if self.quiet_start is None or self.quiet_end is None:
            return False
        if self.quiet_start <= self.quiet_end:
            return self.quiet_start <= local_time < self.quiet_end
        return local_time >= self.quiet_start or local_time < self.quiet_end


class UntilWake(StrEnum):
    """When the sound lasts until the child gets up."""

    NEVER = "never"
    # Only during the night sleep
    NIGHT = "night"
    ALWAYS = "always"


@dataclass(frozen=True, kw_only=True, slots=True)
class SoundSettings:
    """What to play where. Volumes are between 0 and 1."""

    player: str
    media_id: str
    media_type: str
    automatic: bool
    # Until the sound stops, unless the child falls asleep before
    duration: timedelta
    # From falling asleep on. None leaves the timer as it is.
    after: timedelta | None
    until_wake: UntilWake
    fade: timedelta
    volume: float
    volume_night: float
    volume_max: float
    light: str | None
    # In percent
    light_brightness: int

    def lasts_until_wake(self, is_night: bool) -> bool:
        """Return if the sound goes on until the child gets up."""
        return self.until_wake is UntilWake.ALWAYS or (
            is_night and self.until_wake is UntilWake.NIGHT
        )


def _notifications(config: Mapping[str, Any]) -> NotificationSettings:
    """Read the settings of the notifications, missing before version 0.2."""
    quiet_start = config.get(CONF_NOTIFY_QUIET_START)
    quiet_end = config.get(CONF_NOTIFY_QUIET_END)
    days = config.get(CONF_NOTIFY_MEASUREMENT_DAYS)
    return NotificationSettings(
        enabled=config.get(CONF_NOTIFY_ENABLED, False),
        recipients=tuple(config.get(CONF_NOTIFY_RECIPIENTS, ())),
        lead=timedelta(
            minutes=config.get(CONF_NOTIFY_LEAD_MINUTES, DEFAULT_NOTIFY_LEAD_MINUTES)
        ),
        # Missing before version 1.4. The reminder stays off until somebody saves
        # the settings again.
        measurement_interval=timedelta(days=days) if days else None,
        quiet_start=time.fromisoformat(quiet_start) if quiet_start else None,
        quiet_end=time.fromisoformat(quiet_end) if quiet_end else None,
    )


def _sound(config: Mapping[str, Any]) -> SoundSettings | None:
    """Read the settings of the sound, or None if no sound is set up."""
    if CONF_SOUND_PLAYER not in config or CONF_SOUND_MEDIA not in config:
        return None
    media = config[CONF_SOUND_MEDIA]
    after = config.get(CONF_SOUND_AFTER_MINUTES)
    maximum = config[CONF_SOUND_VOLUME_MAX] / 100
    return SoundSettings(
        player=config[CONF_SOUND_PLAYER],
        media_id=media["media_content_id"],
        media_type=media["media_content_type"],
        automatic=config[CONF_SOUND_AUTOMATIC],
        duration=timedelta(minutes=config[CONF_SOUND_MINUTES]),
        # Both are missing before version 1.8
        after=timedelta(minutes=after) if after is not None else None,
        until_wake=UntilWake(config.get(CONF_SOUND_UNTIL_WAKE, UntilWake.NEVER)),
        fade=timedelta(minutes=config[CONF_SOUND_FADE_MINUTES]),
        volume=min(config[CONF_SOUND_VOLUME] / 100, maximum),
        volume_night=min(config[CONF_SOUND_VOLUME_NIGHT] / 100, maximum),
        volume_max=maximum,
        light=config.get(CONF_SOUND_LIGHT),
        light_brightness=config[CONF_SOUND_LIGHT_BRIGHTNESS],
    )


@dataclass(frozen=True, kw_only=True, slots=True)
class ChildSettings:
    """Settings of a child in the types the sleep logic works with."""

    birth_date: date
    due_date: date | None = None
    # Only used for the percentiles
    sex: str | None = None
    night_start: time = time(19)
    night_end: time = time(7)
    # None uses the guide values for the age of the child
    wake_window: WakeWindow | None = None
    no_naps: bool = False
    interruption: timedelta = timedelta(minutes=5)
    caregivers: tuple[Caregiver, ...] = ()
    notifications: NotificationSettings = NotificationSettings()
    # None if no sound is set up
    sound: SoundSettings | None = None

    @classmethod
    def from_config(cls, config: Mapping[str, Any]) -> Self:
        """Create the settings from the data of a subentry."""
        due_date = config.get(CONF_DUE_DATE)
        wake_window = None
        if CONF_WAKE_WINDOW_MIN in config and CONF_WAKE_WINDOW_MAX in config:
            wake_window = WakeWindow(
                minimum=timedelta(minutes=config[CONF_WAKE_WINDOW_MIN]),
                maximum=timedelta(minutes=config[CONF_WAKE_WINDOW_MAX]),
            )
        return cls(
            birth_date=date.fromisoformat(config[CONF_BIRTH_DATE]),
            due_date=date.fromisoformat(due_date) if due_date else None,
            sex=config.get(CONF_SEX),
            night_start=time.fromisoformat(config[CONF_NIGHT_START]),
            night_end=time.fromisoformat(config[CONF_NIGHT_END]),
            wake_window=wake_window,
            no_naps=config[CONF_NO_NAPS],
            interruption=timedelta(minutes=config[CONF_INTERRUPTION_MINUTES]),
            caregivers=tuple(
                Caregiver(
                    caregiver_id=item[CONF_CAREGIVER_ID],
                    label=item[CONF_CAREGIVER_LABEL],
                    person_id=item[CONF_CAREGIVER_PERSON_ID],
                )
                for item in config[CONF_CAREGIVERS]
            ),
            notifications=_notifications(config),
            sound=_sound(config),
        )
