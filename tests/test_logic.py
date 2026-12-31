"""Tests for the sleep logic, without Home Assistant."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from datetime import UTC, date, datetime, time, timedelta
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.schlummer.logic import (
    Basis,
    SleepError,
    age_in_months,
    awake_duration,
    classify,
    day_of,
    forecast_wake,
    gross_duration,
    last_completed_night,
    net_duration,
    night_window,
    suggest,
    summarize_days,
    validate,
    wake_window,
)
from custom_components.schlummer.models import Interruption, SleepPhase, SleepType
from custom_components.schlummer.settings import ChildSettings, WakeWindow

TZ = ZoneInfo("Europe/Berlin")
SETTINGS = ChildSettings(birth_date=date(2026, 3, 1))
NIGHT = SleepType.NIGHT
NAP = SleepType.NAP


def at(text: str) -> datetime:
    """Return a local time of December 2026, written as "day hour:minute"."""
    day, clock = text.split()
    return datetime.combine(
        date(2026, 12, int(day)), time.fromisoformat(clock), TZ
    ).astimezone(UTC)


def minutes(value: float) -> timedelta:
    """Return a duration in minutes."""
    return timedelta(minutes=value)


def phase(
    start: datetime,
    end: datetime | None,
    sleep_type: SleepType = NAP,
    interruptions: tuple[tuple[datetime, float], ...] = (),
) -> SleepPhase:
    """Return a sleep phase with interruptions given as time and minutes."""
    return SleepPhase(
        phase_id=start.isoformat(),
        sleep_type=sleep_type,
        start=start,
        end=end,
        interruptions=tuple(
            Interruption(interruption_id=str(i), at=when, duration=minutes(length))
            for i, (when, length) in enumerate(interruptions)
        ),
        changed_at=start,
    )


def summary(phases: list[SleepPhase], day: int, now: datetime) -> Any:
    """Return the summary of one day of December 2026."""
    wanted = date(2026, 12, day)
    return summarize_days(phases, wanted, wanted, SETTINGS, TZ, now)[0]


def test_example_of_the_specification() -> None:
    """20:00 to 02:00 with three interruptions of 5 minutes is 5:45 h net."""
    sleep = phase(
        at("1 20:00"),
        at("2 02:00"),
        NIGHT,
        ((at("1 21:00"), 5), (at("1 23:00"), 5), (at("2 01:00"), 5)),
    )
    now = at("2 08:00")
    assert gross_duration(sleep, now) == timedelta(hours=6)
    assert awake_duration(sleep, now) == minutes(15)
    assert net_duration(sleep, now) == timedelta(hours=5, minutes=45)


def test_awake_time_is_limited_to_the_gross_duration() -> None:
    """Long interruptions never lead to negative sleep."""
    sleep = phase(at("1 10:00"), at("1 10:30"), NAP, ((at("1 10:10"), 60),))
    assert awake_duration(sleep, at("1 12:00")) == minutes(30)
    assert net_duration(sleep, at("1 12:00")) == timedelta(0)


@pytest.mark.parametrize(
    ("start", "expected"),
    [
        ("1 18:29", NAP),
        ("1 18:30", NIGHT),
        ("1 19:00", NIGHT),
        ("2 00:30", NIGHT),
        ("2 06:59", NIGHT),
        ("2 07:00", NAP),
        ("2 13:00", NAP),
    ],
)
def test_classify(start: str, expected: SleepType) -> None:
    """The night starts 30 minutes early and ends on time."""
    assert classify(at(start), SETTINGS, TZ) is expected


def test_classify_night_after_midnight() -> None:
    """A night within one calendar day works, tolerance before midnight included."""
    settings = ChildSettings(
        birth_date=date(2026, 3, 1), night_start=time(0, 15), night_end=time(9)
    )
    assert classify(at("1 23:50"), settings, TZ) is NIGHT
    assert classify(at("2 08:59"), settings, TZ) is NIGHT
    assert classify(at("2 12:00"), settings, TZ) is NAP
    assert day_of(phase(at("1 23:50"), None, NIGHT), settings, TZ) == date(2026, 12, 2)


@pytest.mark.parametrize(
    ("start", "sleep_type", "day"),
    [
        ("1 19:30", NIGHT, 2),  # Counts for the next day, even if it ends today
        ("2 03:00", NIGHT, 2),
        ("1 18:00", NIGHT, 2),  # Marked as night by the user, earlier than usual
        ("2 07:30", NIGHT, 2),  # Marked as night by the user, later than usual
        ("1 18:00", NAP, 1),
    ],
)
def test_day_of(start: str, sleep_type: SleepType, day: int) -> None:
    """Night sleep counts for the day of getting up, a nap for its start."""
    sleep = phase(at(start), at(start) + minutes(30), sleep_type)
    assert day_of(sleep, SETTINGS, TZ) == date(2026, 12, day)


def test_two_phases_of_one_night() -> None:
    """The time between two phases is time awake, not an interruption."""
    phases = [
        phase(at("1 20:00"), at("1 23:00"), NIGHT, ((at("1 21:00"), 5),)),
        phase(at("1 23:40"), at("2 06:40"), NIGHT),
    ]
    day = summary(phases, 2, at("2 08:00"))
    assert day.night.net_sleep == timedelta(hours=9, minutes=55)
    assert day.night.awake == minutes(45)
    assert day.night.interruptions == 1
    assert day.awake == minutes(80)
    # Nothing of this night counts for the day before
    assert summary(phases, 1, at("2 08:00")).night is None


def test_day_from_getting_up_to_the_next_night() -> None:
    """Naps are subtracted from the time awake, net of their interruptions."""
    phases = [
        phase(at("1 19:00"), at("2 07:00"), NIGHT),
        phase(at("2 10:00"), at("2 11:00"), NAP, ((at("2 10:30"), 10),)),
        phase(at("2 15:00"), at("2 16:00")),
        phase(at("2 19:30"), None, NIGHT),
    ]
    day = summary(phases, 2, at("2 23:00"))
    assert (day.naps, day.nap_sleep) == (2, minutes(110))
    assert day.awake == timedelta(hours=12, minutes=30) - minutes(110)
    # The next day has not started while the child still sleeps
    assert summary(phases, 3, at("3 01:00")).awake is None


def test_today_grows_until_the_night() -> None:
    """During the day the time awake counts until now, a running nap included."""
    phases = [
        phase(at("1 19:00"), at("2 07:00"), NIGHT),
        phase(at("2 10:00"), None),
    ]
    day = summary(phases, 2, at("2 10:30"))
    assert day.awake == timedelta(hours=3)
    assert (day.naps, day.nap_sleep) == (1, minutes(30))


def test_unknown_time_awake() -> None:
    """Without the night before or after, the time awake is not made up."""
    nap = phase(at("2 10:00"), at("2 11:00"))
    assert summary([nap], 2, at("2 12:00")).awake is None
    night = phase(at("1 19:00"), at("2 07:00"), NIGHT)
    assert summary([night, nap], 2, at("4 12:00")).awake is None


def test_daylight_saving_time() -> None:
    """A night is an hour longer or shorter, durations stay correct."""
    longer = night_window(date(2026, 10, 25), SETTINGS, TZ)
    shorter = night_window(date(2027, 3, 28), SETTINGS, TZ)
    assert longer[1] - longer[0] == timedelta(hours=13)
    assert shorter[1] - shorter[0] == timedelta(hours=11)
    for (start, end), hours in ((longer, 13), (shorter, 11)):
        sleep = phase(start, end, NIGHT)
        assert net_duration(sleep, end) == timedelta(hours=hours)
        assert day_of(sleep, SETTINGS, TZ) == end.astimezone(TZ).date()

    # 02:30 exists twice on this day, both are different points in time
    first = datetime(2026, 10, 25, 2, 30, tzinfo=TZ, fold=0).astimezone(UTC)
    second = datetime(2026, 10, 25, 2, 30, tzinfo=TZ, fold=1).astimezone(UTC)
    assert gross_duration(phase(first, second), second) == timedelta(hours=1)


def test_last_completed_night() -> None:
    """The running night does not count, not even its finished first part."""
    now = at("3 02:00")
    first = phase(at("1 19:00"), at("2 07:00"), NIGHT)
    nap = phase(at("2 10:00"), at("2 11:00"))
    part = phase(at("2 19:00"), at("2 23:00"), NIGHT)
    running = phase(at("2 23:30"), None, NIGHT)

    def start(*phases: SleepPhase) -> datetime | None:
        night = last_completed_night(phases, SETTINGS, TZ, now)
        return night.start if night else None

    assert start() is None
    assert start(running) is None
    assert start(first, nap) == first.start
    assert start(first, nap, part) == part.start
    assert start(first, nap, part, running) == first.start


NOW = at("2 12:00")
OTHERS = [phase(at("2 08:00"), at("2 09:00"))]


@pytest.mark.parametrize(
    ("candidate", "error"),
    [
        (phase(at("2 09:00"), at("2 10:00")), None),
        (phase(at("2 07:00"), at("2 08:00")), None),
        (phase(at("2 09:00"), None), None),
        (phase(at("2 10:00"), at("2 09:30")), "end_before_start"),
        (phase(at("2 10:00"), at("2 10:00")), "end_before_start"),
        (phase(at("2 12:05"), None), "time_in_future"),
        (phase(at("2 11:00"), at("2 12:05")), "time_in_future"),
        (phase(at("2 08:30"), at("2 09:30")), "overlap"),
        (phase(at("2 07:30"), at("2 09:30")), "overlap"),
        (phase(at("2 07:00"), None), "overlap"),
        (
            phase(at("2 10:00"), at("2 11:00"), NAP, ((at("2 11:01"), 5),)),
            "interruption_outside",
        ),
        (
            phase(at("2 10:00"), at("2 11:00"), NAP, ((at("2 09:59"), 5),)),
            "interruption_outside",
        ),
        (
            phase(at("2 10:00"), None, NAP, ((at("2 12:05"), 5),)),
            "interruption_outside",
        ),
        (
            phase(at("2 10:00"), None, NAP, ((at("2 10:05"), 0),)),
            "interruption_without_duration",
        ),
    ],
)
def test_validate(candidate: SleepPhase, error: str | None) -> None:
    """Impossible times are rejected, adjacent phases are fine."""
    if error is None:
        validate(candidate, OTHERS, NOW)
        return
    with pytest.raises(SleepError) as caught:
        validate(candidate, OTHERS, NOW)
    assert caught.value.key == error


def test_nothing_fits_after_a_running_phase() -> None:
    """A running phase blocks everything after its start."""
    running = [phase(at("2 10:00"), None)]
    validate(phase(at("2 09:00"), at("2 10:00")), running, NOW)
    with pytest.raises(SleepError, match="overlap"):
        validate(phase(at("2 11:00"), at("2 11:30")), running, NOW)


@pytest.mark.parametrize(
    ("birth", "due", "today", "months"),
    [
        (date(2026, 3, 1), None, date(2026, 11, 30), 8),
        (date(2026, 3, 1), None, date(2026, 12, 1), 9),
        (date(2026, 1, 31), None, date(2026, 2, 28), 0),
        # Eight weeks early: two months younger, up to the age of two years
        (date(2026, 3, 1), date(2026, 4, 26), date(2026, 12, 1), 7),
        (date(2026, 3, 1), date(2026, 4, 26), date(2026, 3, 20), 0),
        (date(2024, 12, 1), date(2025, 1, 26), date(2026, 11, 30), 22),
        (date(2024, 12, 1), date(2025, 1, 26), date(2026, 12, 1), 24),
        # Two weeks early is not preterm
        (date(2026, 3, 1), date(2026, 3, 15), date(2026, 12, 1), 9),
    ],
)
def test_age(birth: date, due: date | None, today: date, months: int) -> None:
    """The age is corrected only for preterm children below two years."""
    assert age_in_months(ChildSettings(birth_date=birth, due_date=due), today) == months


@pytest.mark.parametrize(
    ("today", "window"),
    [
        (date(2026, 3, 1), (45, 90)),
        (date(2026, 4, 30), (45, 90)),
        (date(2026, 5, 1), (75, 120)),
        (date(2026, 7, 1), (105, 150)),
        (date(2026, 9, 1), (135, 195)),
        (date(2026, 12, 1), (180, 240)),
        (date(2027, 3, 1), (210, 300)),
        (date(2027, 9, 1), (300, 360)),
        (date(2031, 3, 1), (300, 360)),
    ],
)
def test_wake_window(today: date, window: tuple[int, int]) -> None:
    """The guide values follow the age."""
    result = wake_window(SETTINGS, today)
    assert (result.minimum, result.maximum) == (minutes(window[0]), minutes(window[1]))


def test_own_wake_window() -> None:
    """Own values replace the guide values."""
    own = WakeWindow(minimum=minutes(60), maximum=minutes(80))
    settings = ChildSettings(birth_date=date(2026, 3, 1), wake_window=own)
    assert wake_window(settings, date(2026, 12, 1)) == own


def test_suggest_nap() -> None:
    """At nine months a nap is due after 3 to 4 hours."""
    phases = [phase(at("1 19:00"), at("2 07:00"), NIGHT)]
    result = suggest(phases, SETTINGS, TZ, at("2 08:00"))
    assert result is not None
    assert result.sleep_type is NAP
    assert result.earliest == at("2 10:00")
    assert result.suggested == at("2 10:30")
    assert result.latest == at("2 11:00")
    # Naps from 10:30 and 15:00 of one hour each, then the night
    assert result.bedtime == at("2 19:30")


def test_suggest_night_shortly_before_the_night() -> None:
    """From 30 minutes before the night on, the night is suggested."""
    early = suggest([phase(at("2 14:00"), at("2 14:59"))], SETTINGS, TZ, at("2 16:00"))
    late = suggest([phase(at("2 14:00"), at("2 15:00"))], SETTINGS, TZ, at("2 16:00"))
    assert early is not None
    assert late is not None
    assert (early.sleep_type, late.sleep_type) == (NAP, NIGHT)
    assert late.bedtime == late.suggested == at("2 18:30")
    # The bedtime after a very late nap is limited
    assert early.bedtime == at("2 20:00")


def test_expected_bedtime_uses_recent_naps() -> None:
    """Three naps are enough to replace the assumed hour."""
    naps = [phase(at(f"{day} 10:00"), at(f"{day} 10:30")) for day in (28, 29, 30)]
    phases = [*naps, phase(at("30 19:00"), at("31 07:00"), NIGHT)]
    result = suggest(phases, SETTINGS, TZ, at("31 08:00"))
    assert result is not None
    assert result.bedtime == at("31 18:30")


def test_suggest_without_naps() -> None:
    """A child without naps only gets the night suggested."""
    settings = ChildSettings(birth_date=date(2022, 3, 1), no_naps=True)
    phases = [phase(at("1 19:00"), at("2 06:00"), NIGHT)]
    result = suggest(phases, settings, TZ, at("2 08:00"))
    assert result is not None
    assert result.sleep_type is NIGHT
    assert result.suggested == result.bedtime == at("2 19:00")
    assert (result.earliest, result.latest) == (at("2 18:30"), at("2 19:30"))


def usual_days(first: int, last: int) -> list[SleepPhase]:
    """Return days with one nap from 12:00 to 13:30 and the night from 20:30."""
    phases: list[SleepPhase] = []
    for day in range(first, last + 1):
        phases.append(phase(at(f"{day} 12:00"), at(f"{day} 13:30")))
        phases.append(phase(at(f"{day} 20:30"), at(f"{day + 1} 07:00"), NIGHT))
    return phases


def test_suggest_learns_from_the_last_days() -> None:
    """Nap and night have their own usual times, far from the guide values."""
    days = usual_days(1, 6)
    morning = suggest(days, SETTINGS, TZ, at("7 08:00"))
    assert morning is not None
    assert (morning.sleep_type, morning.basis) == (NAP, Basis.HABITS)
    assert morning.suggested == at("7 12:00")
    # Every day is the same, so only the margin remains
    assert (morning.earliest, morning.latest) == (at("7 11:45"), at("7 12:15"))
    assert morning.bedtime == at("7 20:30")

    # A nap that is an hour late moves the bedtime by half an hour
    late_nap = phase(at("7 13:00"), at("7 14:30"))
    evening = suggest([*days, late_nap], SETTINGS, TZ, at("7 15:00"))
    assert evening is not None
    assert (evening.sleep_type, evening.basis) == (NIGHT, Basis.HABITS)
    assert evening.suggested == evening.bedtime == at("7 21:00")


def test_suggest_ignores_what_says_nothing_about_habits() -> None:
    """Short breaks and time awake at night do not count."""
    days = usual_days(1, 6)
    split = [
        item
        for day in range(1, 7)
        for item in (
            phase(at(f"{day} 12:00"), at(f"{day} 12:40")),
            phase(at(f"{day} 12:50"), at(f"{day} 13:30")),
            phase(at(f"{day} 20:30"), at(f"{day + 1} 02:00"), NIGHT),
            phase(at(f"{day + 1} 03:00"), at(f"{day + 1} 07:00"), NIGHT),
        )
    ]
    for hour, last in ((8, []), (15, [phase(at("7 12:00"), at("7 13:30"))])):
        now = at(f"7 {hour:02}:00")
        expected = suggest([*days, *last], SETTINGS, TZ, now)
        result = suggest([*split, *last], SETTINGS, TZ, now)
        assert expected is not None
        assert result is not None
        assert result.basis is Basis.HABITS
        assert (result.sleep_type, result.suggested) == (
            expected.sleep_type,
            expected.suggested,
        )


def test_suggest_uses_guide_values_without_habits() -> None:
    """Too few days, old days and an own wake window lead to no learning."""
    own = ChildSettings(
        birth_date=date(2026, 3, 1),
        wake_window=WakeWindow(minimum=minutes(60), maximum=minutes(80)),
    )
    last_night = phase(at("27 20:30"), at("28 07:00"), NIGHT)
    for phases, settings, now, basis, expected in (
        (usual_days(1, 5), SETTINGS, "6 08:00", Basis.AGE, "6 10:30"),
        ([*usual_days(1, 10), last_night], SETTINGS, "28 08:00", Basis.AGE, "28 10:30"),
        (usual_days(1, 6), own, "7 07:30", Basis.OWN, "7 08:10"),
    ):
        result = suggest(phases, settings, TZ, at(now))
        assert result is not None
        assert (result.basis, result.suggested) == (basis, at(expected))


def test_suggest_learns_the_bedtime_without_naps() -> None:
    """Without naps, only the days without a nap count."""
    settings = ChildSettings(birth_date=date(2022, 3, 1), no_naps=True)
    nights = [item for item in usual_days(1, 6) if item.sleep_type is NIGHT]
    result = suggest(nights, settings, TZ, at("7 08:00"))
    assert result is not None
    assert (result.sleep_type, result.basis) == (NIGHT, Basis.HABITS)
    assert result.suggested == result.bedtime == at("7 20:30")

    # After giving up naps, the start of the night applies at first
    changed = suggest(usual_days(1, 6), settings, TZ, at("7 08:00"))
    assert changed is not None
    assert changed.suggested == at("7 19:00")


def test_forecast_of_the_night() -> None:
    """The length and the usual time in the morning count the same."""
    days = usual_days(1, 6)
    asleep = [*days, phase(at("7 12:00"), at("7 13:30"))]
    # Up at night: the night still began at 21:30, an hour later than usual
    asleep.append(phase(at("7 21:30"), at("8 01:00"), NIGHT))
    asleep.append(phase(at("8 01:20"), None, NIGHT))
    forecast = forecast_wake(asleep, SETTINGS, TZ, at("8 02:00"))
    assert forecast is not None
    assert forecast.expected == at("8 07:30")
    assert (forecast.earliest, forecast.latest) == (at("8 07:15"), at("8 07:45"))
    assert forecast.original == forecast.expected


def test_forecast_of_a_nap() -> None:
    """Longer days count once the child sleeps longer than usual."""
    naps = [
        phase(at(f"{day} 12:00"), at(f"{day} 12:00") + minutes(length))
        for day, length in enumerate((30, 40, 50, 100, 110, 120, 45), start=1)
    ]
    phases = [*naps, phase(at("8 12:00"), None)]

    def expected(now: str) -> datetime | None:
        forecast = forecast_wake(phases, SETTINGS, TZ, at(now))
        # The first forecast never changes
        assert forecast is None or forecast.original == at("8 12:50")
        return forecast and forecast.expected

    assert expected("8 12:05") == at("8 12:50")
    assert expected("8 12:55") == at("8 13:50")
    # No other day is left to compare with
    assert expected("8 14:30") == at("8 12:50")


def test_original_forecast_outlives_old_days() -> None:
    """A nap that leaves the 14 days during the sleep still counts for it."""
    lengths = (120, 30, 40, 50, 60, 70, 80)
    naps = [
        phase(at(f"{day} 12:00"), at(f"{day} 12:00") + minutes(length))
        for day, length in zip((1, 9, 10, 11, 12, 13, 14), lengths, strict=True)
    ]
    phases = [*naps, phase(at("15 12:00"), None)]
    first, later = (
        forecast_wake(phases, SETTINGS, TZ, at(now)) for now in ("15 12:00", "15 12:01")
    )
    assert first is not None
    assert later is not None
    assert first.original == later.original == first.expected == at("15 13:00")
    assert later.expected == at("15 12:55")


def test_forecast_of_an_additional_nap() -> None:
    """The second nap is compared with any nap if it is an exception."""
    phases = [*usual_days(1, 6), phase(at("7 12:00"), at("7 13:30"))]
    second = [*phases, phase(at("7 17:00"), None)]
    forecast = forecast_wake(second, SETTINGS, TZ, at("7 17:05"))
    assert forecast is not None
    assert forecast.expected == at("7 18:30")


def test_no_forecast() -> None:
    """There is none while awake, without data or with too few days."""
    days = usual_days(1, 5)
    assert forecast_wake([], SETTINGS, TZ, at("6 08:00")) is None
    assert forecast_wake(days, SETTINGS, TZ, at("6 08:00")) is None
    # The last of the five nights is broken off, the others are too few
    cut = [*days[:-1], phase(at("5 20:30"), at("5 22:00"), NIGHT)]
    cut.append(phase(at("6 20:30"), None, NIGHT))
    assert forecast_wake(cut, SETTINGS, TZ, at("6 21:00")) is None
    # The end was forgotten weeks ago
    assert forecast_wake(cut, SETTINGS, TZ, at("28 21:00")) is None


def test_no_suggestion() -> None:
    """Nothing is suggested during sleep, without data or after a long gap."""
    ended = phase(at("1 10:00"), at("1 11:00"))
    assert suggest([], SETTINGS, TZ, at("2 08:00")) is None
    assert suggest([phase(at("2 07:00"), None)], SETTINGS, TZ, at("2 08:00")) is None
    assert suggest([ended], SETTINGS, TZ, at("2 11:00")) is not None
    assert suggest([ended], SETTINGS, TZ, at("2 11:01")) is None
