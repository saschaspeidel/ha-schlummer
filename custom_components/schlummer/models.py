"""Data models for the recorded data of a child."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from enum import StrEnum
from typing import Any, Self


class SleepType(StrEnum):
    """Kind of a sleep phase."""

    NAP = "nap"
    NIGHT = "night"


class SleepLocation(StrEnum):
    """Place where the child slept."""

    BED = "bed"
    STROLLER = "stroller"
    CAR = "car"
    CARRIER = "carrier"
    OTHER = "other"


def _to_utc_iso(value: datetime) -> str:
    """Serialize a point in time, always in UTC.

    Naive values are refused. They would silently be read as the time zone of
    the host, which is not necessarily the one of Home Assistant.
    """
    if value.tzinfo is None:
        raise ValueError("Points in time need a time zone")
    return value.astimezone(UTC).isoformat()


def _from_iso(value: str) -> datetime:
    """Read a point in time and normalize it to UTC."""
    parsed = datetime.fromisoformat(value)
    if parsed.tzinfo is None:
        raise ValueError("Points in time need a time zone")
    return parsed.astimezone(UTC)


@dataclass(frozen=True, kw_only=True, slots=True)
class Interruption:
    """A time awake within a sleep phase that goes on afterwards."""

    interruption_id: str
    at: datetime
    duration: timedelta

    def as_dict(self) -> dict[str, Any]:
        """Return the JSON serializable form."""
        return {
            "id": self.interruption_id,
            "at": _to_utc_iso(self.at),
            "duration": self.duration.total_seconds(),
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Self:
        """Create an interruption from its JSON serializable form."""
        return cls(
            interruption_id=data["id"],
            at=_from_iso(data["at"]),
            duration=timedelta(seconds=data["duration"]),
        )


@dataclass(frozen=True, kw_only=True, slots=True)
class SleepPhase:
    """One sleep phase. It is still running as long as it has no end."""

    phase_id: str
    sleep_type: SleepType
    start: datetime
    end: datetime | None = None
    # When somebody began to put the child to bed. The time until the start is how
    # long it took to fall asleep. None if nobody recorded it.
    laid_down: datetime | None = None
    interruptions: tuple[Interruption, ...] = ()
    note: str | None = None
    location: SleepLocation | None = None

    # Who put the child to bed. The label is a copy on purpose, it stays readable
    # after the caregiver or the person behind it has been deleted.
    caregiver_id: str | None = None
    caregiver_label: str | None = None

    # Who recorded and who last changed the entry, independent of the caregiver.
    # An automation without a user leaves both empty.
    created_by: str | None = None
    changed_by: str | None = None
    changed_at: datetime

    # Counts up with every change, to detect an edit of outdated data
    revision: int = 1

    def as_dict(self) -> dict[str, Any]:
        """Return the JSON serializable form."""
        return {
            "id": self.phase_id,
            "type": self.sleep_type.value,
            "start": _to_utc_iso(self.start),
            "end": _to_utc_iso(self.end) if self.end is not None else None,
            "laid_down": (
                _to_utc_iso(self.laid_down) if self.laid_down is not None else None
            ),
            "interruptions": [item.as_dict() for item in self.interruptions],
            "note": self.note,
            "location": self.location.value if self.location is not None else None,
            "caregiver_id": self.caregiver_id,
            "caregiver_label": self.caregiver_label,
            "created_by": self.created_by,
            "changed_by": self.changed_by,
            "changed_at": _to_utc_iso(self.changed_at),
            "revision": self.revision,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Self:
        """Create a sleep phase from its JSON serializable form."""
        end = data["end"]
        location = data["location"]
        return cls(
            phase_id=data["id"],
            sleep_type=SleepType(data["type"]),
            start=_from_iso(data["start"]),
            end=_from_iso(end) if end is not None else None,
            laid_down=(
                _from_iso(data["laid_down"]) if data["laid_down"] is not None else None
            ),
            interruptions=tuple(
                Interruption.from_dict(item) for item in data["interruptions"]
            ),
            note=data["note"],
            location=SleepLocation(location) if location is not None else None,
            caregiver_id=data["caregiver_id"],
            caregiver_label=data["caregiver_label"],
            created_by=data["created_by"],
            changed_by=data["changed_by"],
            changed_at=_from_iso(data["changed_at"]),
            revision=data["revision"],
        )


@dataclass(frozen=True, kw_only=True, slots=True)
class Measurement:
    """Weight in kilograms and height in centimeters of one day.

    At least one of them is set. There is only one measurement per day.
    """

    measurement_id: str
    day: date
    weight: float | None = None
    height: float | None = None
    created_by: str | None = None
    changed_by: str | None = None
    changed_at: datetime
    revision: int = 1

    def as_dict(self) -> dict[str, Any]:
        """Return the JSON serializable form."""
        return {
            "id": self.measurement_id,
            "day": self.day.isoformat(),
            "weight": self.weight,
            "height": self.height,
            "created_by": self.created_by,
            "changed_by": self.changed_by,
            "changed_at": _to_utc_iso(self.changed_at),
            "revision": self.revision,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Self:
        """Create a measurement from its JSON serializable form."""
        return cls(
            measurement_id=data["id"],
            day=date.fromisoformat(data["day"]),
            weight=data["weight"],
            height=data["height"],
            created_by=data["created_by"],
            changed_by=data["changed_by"],
            changed_at=_from_iso(data["changed_at"]),
            revision=data["revision"],
        )


@dataclass(frozen=True, kw_only=True, slots=True)
class ChildRecords:
    """Everything recorded for one child.

    Immutable, so a reader never sees a change that is only half done.
    """

    sleeps: tuple[SleepPhase, ...] = ()
    measurements: tuple[Measurement, ...] = ()

    @property
    def is_empty(self) -> bool:
        """Return if nothing has been recorded yet."""
        return not self.sleeps and not self.measurements

    def as_dict(self) -> dict[str, Any]:
        """Return the JSON serializable form."""
        return {
            "sleeps": [phase.as_dict() for phase in self.sleeps],
            "measurements": [item.as_dict() for item in self.measurements],
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Self:
        """Create the records from their JSON serializable form."""
        return cls(
            sleeps=tuple(SleepPhase.from_dict(item) for item in data["sleeps"]),
            measurements=tuple(
                Measurement.from_dict(item) for item in data["measurements"]
            ),
        )
