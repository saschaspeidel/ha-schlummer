"""Export of the records of a child as CSV.

The README documents the format. An import has to read the same format, so a
column may be added but never renamed. Nothing is ever written to a file on the
server: the card gets the export as a download that needs a login or a signed
link, and the action returns it as its response.
"""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

import csv
from datetime import date, datetime, timedelta
from http import HTTPStatus
import io
import re
from typing import Any, Final

from aiohttp import web

from homeassistant.components.http import KEY_HASS, HomeAssistantView
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util, slugify

from .const import DOMAIN
from .growth import MeasurementKind
from .logic import awake_duration, day_of, net_duration
from .manager import ChildManager
from .models import Interruption, Measurement, SleepPhase

RECORD_SLEEP: Final = "sleep"
RECORD_MEASUREMENT: Final = "measurement"

COLUMNS: Final = (
    "record",
    "type",
    # A point in time for sleep, a day for a measurement
    "start",
    "end",
    "net_minutes",
    "awake_minutes",
    "interruption_count",
    "interruptions",
    "location",
    "caregiver",
    "note",
    "weight_kg",
    "weight_percentile",
    "height_cm",
    "height_percentile",
    # When the child was put to bed, if somebody recorded it
    "laid_down",
)

# A spreadsheet would run a text that starts like this as a formula
FORMULA: Final = re.compile(r"'*[=+\-@\t\r]")


def _time(value: datetime) -> str:
    """Return a point in time in the time zone of Home Assistant.

    The offset keeps it unambiguous when the clocks change.
    """
    return dt_util.as_local(value).isoformat(sep=" ", timespec="seconds")


def _number(value: float) -> str:
    """Return a number with up to three decimals, without needless zeros."""
    return f"{value:.3f}".rstrip("0").rstrip(".")


def _minutes(duration: timedelta) -> str:
    """Return a duration in minutes."""
    return _number(duration.total_seconds() / 60)


def _text(value: str | None) -> str:
    """Return a free text that no spreadsheet takes for a formula.

    To read it again, remove one apostrophe if the pattern matches after it.
    """
    if value is None:
        return ""
    return f"'{value}" if FORMULA.match(value) else value


def _interruption(item: Interruption) -> str:
    """Return the time and the minutes of an interruption."""
    return f"{_time(item.at)}/{_minutes(item.duration)}"


def _sleep_row(phase: SleepPhase) -> dict[str, Any]:
    """Return the values of a sleep phase. Without an end, it is still running."""
    row = {
        "record": RECORD_SLEEP,
        "type": phase.sleep_type.value,
        "start": _time(phase.start),
        "interruption_count": len(phase.interruptions),
        "interruptions": "; ".join(map(_interruption, phase.interruptions)),
        "location": phase.location.value if phase.location else "",
        "caregiver": _text(phase.caregiver_label),
        "note": _text(phase.note),
    }
    if phase.laid_down is not None:
        row["laid_down"] = _time(phase.laid_down)
    if phase.end is not None:
        row |= {
            "end": _time(phase.end),
            "net_minutes": _minutes(net_duration(phase, phase.end)),
            "awake_minutes": _minutes(awake_duration(phase, phase.end)),
        }
    return row


def _measurement_row(manager: ChildManager, item: Measurement) -> dict[str, Any]:
    """Return the values of a measurement."""
    row = {"record": RECORD_MEASUREMENT, "start": item.day.isoformat()}
    for kind, value, column in (
        (MeasurementKind.WEIGHT, item.weight, "weight_kg"),
        (MeasurementKind.HEIGHT, item.height, "height_cm"),
    ):
        if value is None:
            continue
        row[column] = _number(value)
        if (percentile := manager.percentile(kind, item.day, value)) is not None:
            row[f"{kind.value}_percentile"] = f"{percentile:.1f}"
    return row


def _build(manager: ChildManager, first: date, last: date) -> str:
    """Return the records of a period. Only reads data that never changes."""
    tz = dt_util.get_default_time_zone()
    records = manager.records
    output = io.StringIO(newline="")
    writer = csv.DictWriter(output, COLUMNS, restval="")
    writer.writeheader()
    writer.writerows(
        _sleep_row(phase)
        for phase in records.sleeps
        if first <= day_of(phase, manager.settings, tz) <= last
    )
    writer.writerows(
        _measurement_row(manager, item)
        for item in records.measurements
        if first <= item.day <= last
    )
    return output.getvalue()


async def async_export(
    hass: HomeAssistant, manager: ChildManager, first: date, last: date
) -> str:
    """Return the CSV text. Several years take too long for the event loop."""
    return await hass.async_add_executor_job(_build, manager, first, last)


def export_filename(manager: ChildManager, first: date, last: date) -> str:
    """Return a name for the file."""
    return f"{DOMAIN}_{slugify(manager.name)}_{first}_{last}.csv"


class ExportView(HomeAssistantView):
    """Download for users who are logged in, or with a signed link of the card."""

    url = "/api/schlummer/export/{device_id}"
    name = "api:schlummer:export"

    async def get(self, request: web.Request, device_id: str) -> web.Response:
        """Return the file."""
        # Imported here, as the actions need the export as well
        from .services import async_get_manager  # noqa: PLC0415

        hass = request.app[KEY_HASS]
        first = dt_util.parse_date(request.query.get("first", ""))
        last = dt_util.parse_date(request.query.get("last", ""))
        if first is None or last is None or last < first:
            return self.json_message("Invalid period", HTTPStatus.BAD_REQUEST)
        try:
            manager = async_get_manager(hass, device_id)
        except HomeAssistantError:
            return self.json_message("Unknown child", HTTPStatus.NOT_FOUND)
        text = await async_export(hass, manager, first, last)
        filename = export_filename(manager, first, last)
        return web.Response(
            # Without the mark, Excel does not recognize the encoding
            body=text.encode("utf-8-sig"),
            content_type="text/csv",
            charset="utf-8",
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"',
                "Cache-Control": "no-store",
            },
        )
