"""Import of records from a CSV file in the format of the export.

An import only adds. Existing records are never changed, and a row that does not
fit is left out and reported with its line. So the same file can be imported
again without any harm.
"""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from bisect import bisect_left
import csv
from dataclasses import dataclass, field, replace
from datetime import datetime, timedelta
from http import HTTPStatus
import io
from typing import Any, Final
import uuid

from aiohttp import web

from homeassistant.components.http import KEY_HASS, KEY_HASS_USER, HomeAssistantView
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util

from .export import FORMULA, RECORD_MEASUREMENT, RECORD_SLEEP
from .logic import SleepError, validate
from .manager import ChildManager
from .models import (
    ChildRecords,
    Interruption,
    Measurement,
    SleepLocation,
    SleepPhase,
    SleepType,
)
from .services import MAX_NOTE_LENGTH, async_get_manager

# About ten times the records of a child from birth to school
MAX_BYTES: Final = 10_000_000
# More would not help anybody to correct the file
MAX_PROBLEMS: Final = 50

REQUIRED_COLUMNS: Final = {"record", "start"}


@dataclass(frozen=True, slots=True)
class Problem:
    """A row that is left out, with the key of the reason."""

    line: int
    key: str


@dataclass(slots=True)
class ParsedFile:
    """The readable rows with their lines, and the problems of the others."""

    sleeps: list[tuple[int, SleepPhase]] = field(default_factory=list)
    measurements: list[tuple[int, Measurement]] = field(default_factory=list)
    problems: list[Problem] = field(default_factory=list)


@dataclass(slots=True)
class ImportResult:
    """What an import adds."""

    sleeps: int = 0
    measurements: int = 0
    # Rows that are already recorded
    known: int = 0
    problems: list[Problem] = field(default_factory=list)

    def as_dict(self) -> dict[str, Any]:
        """Return the JSON serializable form."""
        problems = sorted(self.problems, key=lambda problem: problem.line)
        return {
            "sleeps": self.sleeps,
            "measurements": self.measurements,
            "known": self.known,
            "skipped": len(problems),
            "problems": [
                {"line": problem.line, "key": problem.key}
                for problem in problems[:MAX_PROBLEMS]
            ],
        }


def _time(text: str) -> datetime:
    """Read a point in time. Without an offset, it is local time."""
    return dt_util.as_utc(datetime.fromisoformat(text))


def _text(text: str) -> str | None:
    """Read a free text, without the protection the export adds."""
    if text.startswith("'") and FORMULA.match(text[1:]):
        text = text[1:]
    return text or None


def _number(text: str) -> float | None:
    """Read a number, also with the decimal comma of a German spreadsheet."""
    return float(text.replace(",", ".")) if text else None


def _interruption(text: str) -> Interruption:
    """Read an interruption like ``2026-12-01 23:15:00+01:00/5``."""
    at, _, minutes = text.strip().rpartition("/")
    return Interruption(
        interruption_id=uuid.uuid4().hex,
        at=_time(at),
        duration=timedelta(minutes=float(minutes)),
    )


def parse(text: str, manager: ChildManager, user_id: str | None) -> ParsedFile:
    """Read a file. Raises a SleepError if it has another format."""
    text = text.removeprefix("\ufeff")
    # A spreadsheet with German settings saves the file with semicolons
    header = text.partition("\n")[0]
    delimiter = ";" if header.count(";") > header.count(",") else ","
    reader = csv.DictReader(io.StringIO(text, newline=""), delimiter=delimiter)
    try:
        columns = {name.strip() for name in reader.fieldnames or ()}
    except csv.Error as err:
        raise SleepError("import_wrong_format") from err
    if not columns >= REQUIRED_COLUMNS:
        raise SleepError("import_wrong_format")
    reader.fieldnames = [name.strip() for name in reader.fieldnames or ()]

    now = dt_util.utcnow()
    caregivers = {item.label.casefold(): item for item in manager.settings.caregivers}
    result = ParsedFile()

    def read_sleep(row: dict[str, str]) -> SleepPhase:
        if not row["end"]:
            # The child would still be asleep today
            raise SleepError("import_without_end")
        start = _time(row["start"])
        label = _text(row["caregiver"])
        caregiver = caregivers.get(label.casefold()) if label else None
        note = _text(row["note"])
        if note is not None and len(note) > MAX_NOTE_LENGTH:
            raise SleepError("import_note_too_long")
        return SleepPhase(
            phase_id=uuid.uuid4().hex,
            sleep_type=(
                SleepType(row["type"]) if row["type"] else manager.classify(start)
            ),
            start=start,
            end=_time(row["end"]),
            laid_down=_time(row["laid_down"]) if row["laid_down"] else None,
            interruptions=tuple(
                sorted(
                    map(
                        _interruption,
                        filter(str.strip, row["interruptions"].split(";")),
                    ),
                    key=lambda item: item.at,
                )
            ),
            note=note,
            location=SleepLocation(row["location"]) if row["location"] else None,
            caregiver_id=caregiver.caregiver_id if caregiver else None,
            caregiver_label=caregiver.label if caregiver else label,
            created_by=user_id,
            changed_by=user_id,
            changed_at=now,
        )

    def read_measurement(row: dict[str, str]) -> Measurement:
        return Measurement(
            measurement_id=uuid.uuid4().hex,
            day=datetime.fromisoformat(row["start"]).date(),
            weight=_number(row["weight_kg"]),
            height=_number(row["height_cm"]),
            created_by=user_id,
            changed_by=user_id,
            changed_at=now,
        )

    while True:
        # A note can span several lines, the row starts after the previous one
        line = reader.line_num + 1
        try:
            values = next(reader, None)
            if values is None:
                return result
            # Missing columns are as good as empty ones. Surplus values have no name.
            row = dict.fromkeys(_COLUMNS, "") | {
                name: (value or "").strip()
                for name, value in values.items()
                if name in _COLUMNS
            }
            if row["record"] == RECORD_SLEEP:
                result.sleeps.append((line, read_sleep(row)))
            elif row["record"] == RECORD_MEASUREMENT:
                result.measurements.append((line, read_measurement(row)))
            else:
                result.problems.append(Problem(line, "import_unreadable"))
        except SleepError as err:
            result.problems.append(Problem(line, err.key))
        except ValueError, OverflowError, csv.Error:
            result.problems.append(Problem(line, "import_unreadable"))


# The columns with content. The others are calculated again.
_COLUMNS: Final = (
    "record",
    "type",
    "start",
    "end",
    "interruptions",
    "location",
    "caregiver",
    "note",
    "weight_kg",
    "height_cm",
    "laid_down",
)


def _check_age(phase: SleepPhase, manager: ChildManager) -> None:
    """Raise a SleepError if a phase is older than the child."""
    if dt_util.as_local(phase.start).date() < manager.settings.birth_date:
        raise SleepError("before_birth")


def merge(
    parsed: ParsedFile, records: ChildRecords, manager: ChildManager
) -> tuple[ChildRecords, ImportResult]:
    """Return the records with everything that fits, and what was added."""
    result = ImportResult(problems=list(parsed.problems))
    now = dt_util.utcnow()

    # Both lists stay sorted and free of overlaps. So it is enough to compare a
    # phase with its neighbors, instead of with thousands of others.
    sleeps = list(records.sleeps)
    starts = [phase.start for phase in sleeps]
    # The export has no fractions of a second
    known = {start.replace(microsecond=0) for start in starts}
    for line, phase in sorted(parsed.sleeps, key=lambda item: item[1].start):
        if phase.start.replace(microsecond=0) in known:
            result.known += 1
            continue
        index = bisect_left(starts, phase.start)
        try:
            _check_age(phase, manager)
            validate(phase, sleeps[max(index - 1, 0) : index + 1], now)
        except SleepError as err:
            result.problems.append(Problem(line, err.key))
            continue
        sleeps.insert(index, phase)
        starts.insert(index, phase.start)
        known.add(phase.start.replace(microsecond=0))
        result.sleeps += 1

    measurements = list(records.measurements)
    values = {item.day: (item.weight, item.height) for item in measurements}
    for line, item in parsed.measurements:
        if values.get(item.day) == (item.weight, item.height):
            result.known += 1
            continue
        try:
            manager.put_measurement(measurements, item)
        except SleepError as err:
            result.problems.append(Problem(line, err.key))
            continue
        values[item.day] = (item.weight, item.height)
        result.measurements += 1
    measurements.sort(key=lambda item: item.day)
    return (
        replace(records, sleeps=tuple(sleeps), measurements=tuple(measurements)),
        result,
    )


class ImportView(HomeAssistantView):
    """Takes the file from the card, with ``preview=1`` without saving anything."""

    url = "/api/schlummer/import/{device_id}"
    name = "api:schlummer:import"

    async def post(self, request: web.Request, device_id: str) -> web.Response:
        """Check or import a file."""
        hass = request.app[KEY_HASS]
        try:
            manager = async_get_manager(hass, device_id)
        except HomeAssistantError as err:
            return self._error(err.translation_key, HTTPStatus.NOT_FOUND)
        if (request.content_length or 0) > MAX_BYTES:
            return self._error("import_too_large", HTTPStatus.REQUEST_ENTITY_TOO_LARGE)
        user_id: str = request[KEY_HASS_USER].id
        body = await request.read()

        def read() -> ParsedFile:
            return parse(body.decode("utf-8-sig"), manager, user_id)

        try:
            parsed = await hass.async_add_executor_job(read)
        except SleepError as err:
            return self._error(err.key, HTTPStatus.BAD_REQUEST)
        except UnicodeDecodeError:
            return self._error("import_wrong_format", HTTPStatus.BAD_REQUEST)
        if request.query.get("preview") == "1":
            _, result = await hass.async_add_executor_job(
                merge, parsed, manager.records, manager
            )
        else:
            result = await manager.async_change_records(
                lambda records: merge(parsed, records, manager)
            )
        return self.json(result.as_dict())

    def _error(self, key: str | None, status: HTTPStatus) -> web.Response:
        """Return the translation key of a reason."""
        return self.json({"key": key}, status)
