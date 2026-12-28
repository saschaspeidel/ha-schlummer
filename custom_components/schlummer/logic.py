"""Sleep logic: durations, assignment to days, validation and suggestions.

This module knows nothing about Home Assistant. Every function gets the current
time and the time zone passed in, which keeps the results reproducible.

All points in time are in UTC. Local time only matters for the night and for
calendar days, so a change to or from daylight saving time never distorts a
duration.
"""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from collections.abc import Iterable, Sequence
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta, tzinfo
from typing import Final

from .models import SleepPhase, SleepType
from .settings import ChildSettings, WakeWindow

ZERO: Final = timedelta(0)

# Sleep that starts this long before the night already counts as night
NIGHT_TOLERANCE: Final = timedelta(minutes=30)

# Accepted difference between the clocks of a client and of Home Assistant
CLOCK_TOLERANCE: Final = timedelta(minutes=1)

# A baby counts as preterm if born before 37 completed weeks of pregnancy. The
# corrected age is commonly used up to the age of 24 months.
PRETERM_LIMIT: Final = timedelta(weeks=3)
CORRECTED_AGE_MONTHS: Final = 24

# Guide values without a uniform medical standard: age in months from which the
# row applies, shortest and longest wake window in minutes. The sources are
# listed in the documentation.
WAKE_WINDOWS: Final = (
    (18, 300, 360),
    (12, 210, 300),
    (9, 180, 240),
    (6, 135, 195),
    (4, 105, 150),
    (2, 75, 120),
    (0, 45, 90),
)

# The expected bedtime assumes naps as long as the recent ones. With fewer
# recorded naps than this, one hour is assumed.
NAP_HISTORY: Final = timedelta(days=7)
NAP_HISTORY_MINIMUM: Final = 3
DEFAULT_NAP: Final = timedelta(hours=1)

# Upper limit of the expected bedtime after the start of the night, as long as
# another nap is ahead. A late last nap would otherwise move it to midnight.
BEDTIME_LIMIT: Final = timedelta(hours=1)

# After this time awake an entry is most likely missing. A suggestion based on
# it would be meaningless.
MAX_PLAUSIBLE_AWAKE: Final = timedelta(hours=24)


class SleepError(Exception):
    """A change was rejected. The key names the translated reason."""

    def __init__(self, key: str) -> None:
        """Initialize the error."""
        super().__init__(key)
        self.key = key


# --- Durations of one sleep phase ---------------------------------------------


def gross_duration(phase: SleepPhase, now: datetime) -> timedelta:
    """Return the time between start and end, or until now while it is running."""
    return max((phase.end or now) - phase.start, ZERO)


def awake_duration(phase: SleepPhase, now: datetime) -> timedelta:
    """Return the length of all interruptions, at most the gross duration."""
    total = sum((item.duration for item in phase.interruptions), ZERO)
    return min(total, gross_duration(phase, now))


def net_duration(phase: SleepPhase, now: datetime) -> timedelta:
    """Return the time actually slept."""
    return gross_duration(phase, now) - awake_duration(phase, now)


# --- Nights and days ----------------------------------------------------------


def night_window(
    day: date, settings: ChildSettings, tz: tzinfo
) -> tuple[datetime, datetime]:
    """Return start and end of the night that ends on the given day."""
    first_day = day
    if settings.night_start >= settings.night_end:
        first_day -= timedelta(days=1)
    return (
        datetime.combine(first_day, settings.night_start, tz).astimezone(UTC),
        datetime.combine(day, settings.night_end, tz).astimezone(UTC),
    )


def nearest_night(moment: datetime, settings: ChildSettings, tz: tzinfo) -> date:
    """Return the day on which the night closest to a point in time ends.

    Usually the night contains the point in time. The nearest one is needed for
    night sleep that a user moved or marked outside of the usual hours.
    """
    local_day = moment.astimezone(tz).date()

    def distance(day: date) -> timedelta:
        start, end = night_window(day, settings, tz)
        return max(start - NIGHT_TOLERANCE - moment, moment - end, ZERO)

    return min(
        (local_day + timedelta(days=offset) for offset in (0, 1, -1)), key=distance
    )


def is_night(moment: datetime, settings: ChildSettings, tz: tzinfo) -> bool:
    """Return if sleep that starts at this time is night sleep."""
    start, end = night_window(nearest_night(moment, settings, tz), settings, tz)
    return start - NIGHT_TOLERANCE <= moment < end


def classify(start: datetime, settings: ChildSettings, tz: tzinfo) -> SleepType:
    """Return the type a sleep phase gets if nobody sets it."""
    return SleepType.NIGHT if is_night(start, settings, tz) else SleepType.NAP


def day_of(phase: SleepPhase, settings: ChildSettings, tz: tzinfo) -> date:
    """Return the day a sleep phase counts for.

    Night sleep counts for the day on which the child gets up, a nap for the day
    on which it starts.
    """
    if phase.sleep_type is SleepType.NIGHT:
        return nearest_night(phase.start, settings, tz)
    return phase.start.astimezone(tz).date()


@dataclass(frozen=True, kw_only=True, slots=True)
class NightSummary:
    """All sleep phases of one night."""

    net_sleep: timedelta
    # Interruptions plus the time between two sleep phases of the same night
    awake: timedelta
    interruptions: int
    start: datetime
    # None while the child is still asleep
    end: datetime | None


@dataclass(frozen=True, kw_only=True, slots=True)
class DaySummary:
    """The night that ends on a day, and the day itself."""

    day: date
    night: NightSummary | None
    naps: int
    nap_sleep: timedelta
    # None if it is unknown when the child got up or went to sleep
    awake: timedelta | None


def summarize_night(phases: Sequence[SleepPhase], now: datetime) -> NightSummary | None:
    """Summarize the sleep phases of one night, sorted by their start."""
    if not phases:
        return None
    end = phases[-1].end
    net_sleep = sum((net_duration(phase, now) for phase in phases), ZERO)
    return NightSummary(
        net_sleep=net_sleep,
        awake=(end or now) - phases[0].start - net_sleep,
        interruptions=sum(len(phase.interruptions) for phase in phases),
        start=phases[0].start,
        end=end,
    )


def summarize_days(
    phases: Iterable[SleepPhase],
    first: date,
    last: date,
    settings: ChildSettings,
    tz: tzinfo,
    now: datetime,
) -> list[DaySummary]:
    """Summarize every day of a period. The phases are sorted by their start."""
    nights: dict[date, list[SleepPhase]] = {}
    naps: dict[date, list[SleepPhase]] = {}
    # Skip old phases before the more expensive assignment to a day
    earliest = datetime.combine(first, datetime.min.time(), tz) - timedelta(days=2)
    for phase in phases:
        if phase.start < earliest:
            continue
        target = nights if phase.sleep_type is SleepType.NIGHT else naps
        target.setdefault(day_of(phase, settings, tz), []).append(phase)

    today = now.astimezone(tz).date()
    summaries: list[DaySummary] = []
    for offset in range((last - first).days + 1):
        day = first + timedelta(days=offset)
        night = summarize_night(nights.get(day, ()), now)
        next_night = nights.get(day + timedelta(days=1))
        day_naps = naps.get(day, [])

        got_up = night.end if night is not None else None
        bedtime: datetime | None = None
        if next_night:
            bedtime = next_night[0].start
        elif day == today:
            bedtime = now

        awake: timedelta | None = None
        if got_up is not None and bedtime is not None:
            asleep = sum(
                (net_duration(p, now) for p in day_naps if got_up <= p.start < bedtime),
                ZERO,
            )
            awake = max(bedtime - got_up - asleep, ZERO)

        summaries.append(
            DaySummary(
                day=day,
                night=night,
                naps=len(day_naps),
                nap_sleep=sum((net_duration(p, now) for p in day_naps), ZERO),
                awake=awake,
            )
        )
    return summaries


def last_completed_night(
    phases: Sequence[SleepPhase], settings: ChildSettings, tz: tzinfo, now: datetime
) -> NightSummary | None:
    """Return the most recent night the child got up from."""
    night: list[SleepPhase] = []
    night_day: date | None = None
    running_day: date | None = None
    for phase in reversed(phases):
        if phase.sleep_type is not SleepType.NIGHT:
            continue
        day = day_of(phase, settings, tz)
        if phase.end is None:
            running_day = day
        if day == running_day:
            continue
        if night_day is None:
            night_day = day
        elif day != night_day:
            break
        night.append(phase)
    return summarize_night(night[::-1], now)


# --- Validation ---------------------------------------------------------------


def validate(phase: SleepPhase, others: Iterable[SleepPhase], now: datetime) -> None:
    """Raise a SleepError if a phase is impossible or collides with another."""
    latest = now + CLOCK_TOLERANCE
    if phase.start > latest or (phase.end is not None and phase.end > latest):
        raise SleepError("time_in_future")
    if phase.end is not None and phase.end <= phase.start:
        raise SleepError("end_before_start")
    for item in phase.interruptions:
        if item.duration <= ZERO:
            raise SleepError("interruption_without_duration")
        if not phase.start <= item.at <= (phase.end or latest):
            raise SleepError("interruption_outside")
    for other in others:
        # A running phase has no end yet, so it reaches beyond every other start
        if (other.end is None or phase.start < other.end) and (
            phase.end is None or other.start < phase.end
        ):
            raise SleepError("overlap")


# --- Suggestions --------------------------------------------------------------


@dataclass(frozen=True, kw_only=True, slots=True)
class Suggestion:
    """The next sleep."""

    sleep_type: SleepType
    earliest: datetime
    suggested: datetime
    latest: datetime
    # Expected start of the next night sleep
    bedtime: datetime


def full_months(since: date, until: date) -> int:
    """Return the completed months between two dates, never less than zero."""
    months = (until.year - since.year) * 12 + until.month - since.month
    if until.day < since.day:
        months -= 1
    return max(months, 0)


def is_preterm(settings: ChildSettings) -> bool:
    """Return if the age needs a correction."""
    return (
        settings.due_date is not None
        and settings.due_date - settings.birth_date > PRETERM_LIMIT
    )


def age_in_months(settings: ChildSettings, today: date) -> int:
    """Return the age, corrected for children born preterm."""
    age = full_months(settings.birth_date, today)
    if (
        settings.due_date is not None
        and is_preterm(settings)
        and age < CORRECTED_AGE_MONTHS
    ):
        return full_months(settings.due_date, today)
    return age


def wake_window(settings: ChildSettings, today: date) -> WakeWindow:
    """Return the configured wake window or the guide values for the age."""
    if settings.wake_window is not None:
        return settings.wake_window
    age = age_in_months(settings, today)
    minimum, maximum = next(
        (minimum, maximum) for months, minimum, maximum in WAKE_WINDOWS if age >= months
    )
    return WakeWindow(
        minimum=timedelta(minutes=minimum), maximum=timedelta(minutes=maximum)
    )


def _usual_nap(phases: Sequence[SleepPhase], now: datetime) -> timedelta:
    """Return the average length of the recent naps."""
    naps: list[timedelta] = []
    for phase in reversed(phases):
        if phase.start < now - NAP_HISTORY:
            break
        if phase.sleep_type is SleepType.NAP and phase.end is not None:
            naps.append(phase.end - phase.start)
    if len(naps) < NAP_HISTORY_MINIMUM:
        return DEFAULT_NAP
    return sum(naps, ZERO) / len(naps)


def suggest(
    phases: Sequence[SleepPhase], settings: ChildSettings, tz: tzinfo, now: datetime
) -> Suggestion | None:
    """Suggest the next sleep, or None while the child sleeps or without data."""
    if not phases or (awake_since := phases[-1].end) is None:
        return None
    if now - awake_since > MAX_PLAUSIBLE_AWAKE:
        return None

    window = wake_window(settings, now.astimezone(tz).date())
    earliest = awake_since + window.minimum
    suggested = awake_since + window.middle
    latest = awake_since + window.maximum

    if is_night(suggested, settings, tz):
        return Suggestion(
            sleep_type=SleepType.NIGHT,
            earliest=earliest,
            suggested=suggested,
            latest=latest,
            bedtime=suggested,
        )

    night_start = _next_night_start(awake_since, settings, tz)
    if settings.no_naps:
        return Suggestion(
            sleep_type=SleepType.NIGHT,
            earliest=night_start - NIGHT_TOLERANCE,
            suggested=night_start,
            latest=night_start + NIGHT_TOLERANCE,
            bedtime=night_start,
        )

    # Go through the remaining naps until the next sleep falls into the night
    nap = _usual_nap(phases, now)
    limit = night_start + BEDTIME_LIMIT
    bedtime = suggested
    while bedtime < limit and not is_night(bedtime, settings, tz):
        bedtime += nap + window.middle
    return Suggestion(
        sleep_type=SleepType.NAP,
        earliest=earliest,
        suggested=suggested,
        latest=latest,
        bedtime=min(bedtime, limit),
    )


def _next_night_start(
    moment: datetime, settings: ChildSettings, tz: tzinfo
) -> datetime:
    """Return the first start of a night after a point in time.

    A child that got up during the night is through with it, so a night that has
    already begun does not count.
    """
    day = moment.astimezone(tz).date()
    while (start := night_window(day, settings, tz)[0]) <= moment:
        day += timedelta(days=1)
    return start
