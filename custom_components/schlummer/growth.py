"""Percentiles of weight and height by the WHO Child Growth Standards."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from dataclasses import dataclass
from datetime import date, timedelta
from enum import StrEnum
import json
from pathlib import Path
from statistics import NormalDist
from typing import Any, Final

from homeassistant.core import HomeAssistant
from homeassistant.helpers.singleton import singleton

from .logic import CORRECTED_AGE_MONTHS, full_months, is_preterm
from .settings import ChildSettings

DATA_PATH: Final = Path(__file__).parent / "data" / "who_growth.json"

# The lines of the chart
CURVES: Final = (3, 15, 50, 85, 97)
# Days between two points, enough for a smooth line
CURVE_STEP: Final = 7

_NORMAL: Final = NormalDist()


class MeasurementKind(StrEnum):
    """What the WHO standards are used for."""

    WEIGHT = "weight"
    HEIGHT = "height"


@dataclass(frozen=True, kw_only=True, slots=True)
class GrowthValue:
    """The latest value of one kind."""

    value: float
    day: date
    percentile: float | None


class GrowthReference:
    """The WHO tables: L, M and S for every day from birth to five years.

    With these three numbers, the skewed distribution of a measurement at some age
    turns into a normal distribution. See chapter 7 of the WHO methods report.
    """

    def __init__(self, data: dict[str, Any]) -> None:
        """Initialize the reference."""
        self._data = data

    def _lms(
        self, kind: MeasurementKind, sex: str, age_days: int
    ) -> tuple[float, float, float] | None:
        """Return the three numbers, or None outside of the tables."""
        table = self._data[kind.value][sex]
        if not 0 <= age_days < len(table["m"]):
            return None
        return table["l"][age_days], table["m"][age_days], table["s"][age_days]

    def percentile(
        self, kind: MeasurementKind, sex: str, age_days: int, value: float
    ) -> float | None:
        """Return how many percent of the children are at or below a value."""
        if (lms := self._lms(kind, sex, age_days)) is None:
            return None
        power, median, variation = lms
        # The WHO tables have no L of zero, which would need another formula
        score = ((value / median) ** power - 1) / (power * variation)
        return _NORMAL.cdf(score) * 100

    def value_at(
        self, kind: MeasurementKind, sex: str, age_days: int, percentile: float
    ) -> float | None:
        """Return the value on a percentile."""
        if (lms := self._lms(kind, sex, age_days)) is None:
            return None
        power, median, variation = lms
        score = _NORMAL.inv_cdf(percentile / 100)
        result: float = median * (1 + power * variation * score) ** (1 / power)
        return result

    def curves(
        self, kind: MeasurementKind, settings: ChildSettings, last: date
    ) -> list[dict[str, Any]]:
        """Return the points of all lines from birth to a day, for the chart."""
        if settings.sex is None:
            return []
        days = (last - settings.birth_date).days
        points: list[dict[str, Any]] = []
        for offset in (*range(0, days, CURVE_STEP), days):
            day = settings.birth_date + timedelta(days=offset)
            age_days = growth_age(settings, day)
            values = [
                round(value, 3)
                for percentile in CURVES
                if (value := self.value_at(kind, settings.sex, age_days, percentile))
                is not None
            ]
            if values:
                points.append({"day": day.isoformat(), "values": values})
        return points


def growth_age(settings: ChildSettings, day: date) -> int:
    """Return the age in days, corrected for children born preterm.

    The correction ends at the same age as in the sleep logic.
    """
    if (
        settings.due_date is not None
        and is_preterm(settings)
        and full_months(settings.birth_date, day) < CORRECTED_AGE_MONTHS
    ):
        return (day - settings.due_date).days
    return (day - settings.birth_date).days


@singleton("schlummer.growth_reference")
async def async_get_growth_reference(hass: HomeAssistant) -> GrowthReference:
    """Read the tables once, outside of the event loop."""
    text = await hass.async_add_executor_job(DATA_PATH.read_text, "utf-8")
    return GrowthReference(json.loads(text))
