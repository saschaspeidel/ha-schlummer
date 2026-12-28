"""Settings of a child, read from its config subentry."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, time, timedelta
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
    CONF_WAKE_WINDOW_MAX,
    CONF_WAKE_WINDOW_MIN,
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
class ChildSettings:
    """Settings of a child in the types the sleep logic works with."""

    birth_date: date
    due_date: date | None = None
    night_start: time = time(19)
    night_end: time = time(7)
    # None uses the guide values for the age of the child
    wake_window: WakeWindow | None = None
    no_naps: bool = False
    interruption: timedelta = timedelta(minutes=5)
    caregivers: tuple[Caregiver, ...] = ()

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
        )
