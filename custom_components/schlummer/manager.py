"""Everything that happens to the records of one child."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from collections.abc import Callable, Iterable
from dataclasses import dataclass, replace
from datetime import date, datetime, timedelta
from enum import Enum
from typing import Any, Final, Self, TypedDict, Unpack
import uuid

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .growth import GrowthReference, GrowthValue, MeasurementKind, growth_age
from .logic import (
    DaySummary,
    NightSummary,
    SleepError,
    Suggestion,
    WakeForecast,
    classify,
    forecast_wake,
    last_completed_night,
    suggest,
    summarize_days,
    validate,
)
from .models import (
    ChildRecords,
    Interruption,
    Measurement,
    SleepLocation,
    SleepPhase,
    SleepType,
)
from .runtime import RuntimeStore
from .settings import Caregiver, ChildSettings
from .sounds import SoundPlayer
from .storage import ChildStore

# Two people who react to the same cry tap within a few seconds. The same goes
# for an accidental double tap.
DOUBLE_TAP: Final = timedelta(seconds=5)

# Where a new sleep takes place, unless somebody says otherwise
DEFAULT_LOCATION: Final = SleepLocation.BED

# The time awake grows without any change to the records
REFRESH_INTERVAL: Final = timedelta(minutes=1)

# Afterwards, somebody has forgotten to say how it went
SETTLING_LIMIT: Final = timedelta(hours=3)
SETTLING_KEY: Final = "settling"

# Kilograms and centimeters. Wide enough for every child, but narrow enough to
# notice grams or meters.
PLAUSIBLE_WEIGHT: Final = (0.3, 150)
PLAUSIBLE_HEIGHT: Final = (20, 220)


class Unset(Enum):
    """Marks a value that was not passed, as None is a value of its own."""

    UNSET = 0


UNSET: Final = Unset.UNSET


class PhaseChanges(TypedDict, total=False):
    """Values of a sleep phase that a user can set. A missing key is unchanged."""

    sleep_type: SleepType
    start: datetime
    end: datetime | None
    laid_down: datetime | None
    interruptions: tuple[Interruption, ...]
    note: str | None
    location: SleepLocation | None
    caregiver: str | None


class MeasurementChanges(TypedDict, total=False):
    """Values of a measurement that a user can set. A missing key is unchanged."""

    day: date
    weight: float | None
    height: float | None


@dataclass(frozen=True, kw_only=True, slots=True)
class Settling:
    """Somebody is putting the child to bed. It still counts as awake.

    Kept as a note, not as a record: it ends with a sleep phase or with nothing.
    """

    since: datetime
    # Who puts the child to bed
    caregiver_id: str | None = None
    # False if nobody has said it and the user is unknown, such as an automation.
    # The one who records the sleep fills the gap then.
    is_decided: bool = False

    def as_dict(self) -> dict[str, Any]:
        """Return the note for the storage."""
        return {
            "since": self.since.isoformat(),
            "caregiver_id": self.caregiver_id,
            "is_decided": self.is_decided,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Self:
        """Create it from the storage."""
        return cls(
            since=datetime.fromisoformat(data["since"]),
            caregiver_id=data["caregiver_id"],
            is_decided=data["is_decided"],
        )


@dataclass(frozen=True, kw_only=True, slots=True)
class Overview:
    """Current results of the sleep logic."""

    current: SleepPhase | None
    # Start of the current phase, or end of the last one
    since: datetime | None
    settling: Settling | None
    # How long it took to fall asleep the last time somebody recorded it
    last_settling: timedelta | None
    today: DaySummary
    last_night: NightSummary | None
    last_caregiver: str | None
    suggestion: Suggestion | None
    # Only while the child is asleep
    wake_up: WakeForecast | None
    # The latest value of each kind
    growth: dict[MeasurementKind, GrowthValue]


class ChildManager:
    """Applies changes to the records of a child and tells who listens."""

    def __init__(
        self,
        hass: HomeAssistant,
        child_id: str,
        name: str,
        settings: ChildSettings,
        growth_reference: GrowthReference,
    ) -> None:
        """Initialize the manager. Nothing is read before async_start."""
        self.hass = hass
        self.child_id = child_id
        self.name = name
        self.settings = settings
        self.growth_reference = growth_reference
        self._store = ChildStore(hass, child_id)
        self._listeners: set[CALLBACK_TYPE] = set()
        self._runtime: RuntimeStore | None = None
        self.settling: Settling | None = None
        self.overview = self._create_overview()
        self.sound = SoundPlayer(
            hass,
            child_id,
            settings.sound,
            is_night=lambda: self.classify(dt_util.utcnow()) is SleepType.NIGHT,
            on_change=self._notify,
        )

    @property
    def records(self) -> ChildRecords:
        """Return the current records."""
        return self._store.records

    async def async_start(self, runtime: RuntimeStore) -> CALLBACK_TYPE:
        """Load the records. Returns a function that stops the updates."""
        await self._store.async_load()
        self._runtime = runtime
        if note := runtime.async_get(self.child_id, SETTLING_KEY):
            self.settling = Settling.from_dict(note)
        self._async_check_settling()
        self.overview = self._create_overview()
        return async_track_time_interval(
            self.hass, self._async_refresh, REFRESH_INTERVAL
        )

    @callback
    def async_add_listener(self, listener: CALLBACK_TYPE) -> CALLBACK_TYPE:
        """Call a function after every update. Returns a function to stop that."""
        self._listeners.add(listener)

        @callback
        def remove() -> None:
            self._listeners.discard(listener)

        return remove

    @callback
    def async_summarize(self, first: date, last: date) -> list[DaySummary]:
        """Return the summaries of a period."""
        return summarize_days(
            self.records.sleeps,
            first,
            last,
            self.settings,
            dt_util.get_default_time_zone(),
            dt_util.utcnow(),
        )

    # --- Changes --------------------------------------------------------------

    async def async_lay_down(
        self, user_id: str | None, caregiver: str | Unset | None = UNSET
    ) -> None:
        """Begin to put the child to bed. It counts as awake until it sleeps.

        If that has begun already, only an explicit caregiver changes something.
        """
        if self.overview.current is not None:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="already_asleep"
            )
        begins = self.settling is None
        if caregiver is not UNSET:
            chosen = self._resolve_caregiver(caregiver)
        elif begins:
            chosen = self._async_caregiver_of_user(user_id)
        else:
            return
        self._async_set_settling(
            Settling(
                since=self.settling.since if self.settling else dt_util.utcnow(),
                caregiver_id=chosen.caregiver_id if chosen else None,
                is_decided=chosen is not None or caregiver is not UNSET,
            )
        )
        self._async_refresh()
        if begins:
            # Runs in the background. Problems with the player end there.
            self.sound.async_start_automatically()

    async def async_cancel_settling(self) -> None:
        """Give up putting the child to bed. Nothing is recorded.

        A second tap does nothing, like one after the child fell asleep.
        """
        if self.settling is None:
            return
        self._async_set_settling(None)
        self._async_refresh()
        self.sound.async_stop_in_background()

    async def async_start_sleep(
        self, user_id: str | None, caregiver: str | Unset | None = UNSET
    ) -> SleepPhase:
        """Start a sleep phase. A running one is returned unchanged.

        Without an explicit caregiver, it is the one who put the child to bed, or
        else the one linked to the user.
        """
        now = dt_util.utcnow()
        settling = self.settling
        chosen = (
            self._resolve_caregiver(caregiver)
            if caregiver is not UNSET
            else self._caregiver_of(settling)
            if settling and settling.is_decided
            else self._async_caregiver_of_user(user_id)
        )

        started = False

        def change(sleeps: list[SleepPhase]) -> SleepPhase:
            nonlocal started
            if (running := _running(sleeps)) is not None:
                return running
            phase = SleepPhase(
                phase_id=uuid.uuid4().hex,
                sleep_type=self.classify(now),
                start=now,
                laid_down=min(settling.since, now) if settling else None,
                location=DEFAULT_LOCATION,
                caregiver_id=chosen.caregiver_id if chosen else None,
                caregiver_label=chosen.label if chosen else None,
                created_by=user_id,
                changed_by=user_id,
                changed_at=now,
            )
            self._put(sleeps, phase)
            started = True
            return phase

        result = await self._async_change(change)
        if started:
            # Runs in the background. Problems with the player end there.
            self.sound.async_fell_asleep(
                was_settling=settling is not None,
                is_night=result.sleep_type is SleepType.NIGHT,
            )
        return result

    async def async_end_sleep(self, user_id: str | None) -> SleepPhase:
        """End the running sleep phase.

        A second tap shortly after the first one returns the phase that has just
        been ended.
        """
        now = dt_util.utcnow()

        def change(sleeps: list[SleepPhase]) -> SleepPhase:
            if (running := _running(sleeps)) is None:
                if sleeps and (end := sleeps[-1].end) and abs(now - end) < DOUBLE_TAP:
                    return sleeps[-1]
                raise SleepError("not_sleeping")
            return self._edit(sleeps, running, user_id, end=now)

        return await self._async_change(change)

    async def async_add_interruption(
        self, user_id: str | None, duration: timedelta | None = None
    ) -> SleepPhase:
        """Count an interruption. The sleep phase goes on."""
        now = dt_util.utcnow()

        def change(sleeps: list[SleepPhase]) -> SleepPhase:
            if (running := _running(sleeps)) is None:
                raise SleepError("not_sleeping")
            if any(abs(now - item.at) < DOUBLE_TAP for item in running.interruptions):
                return running
            interruption = Interruption(
                interruption_id=uuid.uuid4().hex,
                at=now,
                duration=duration or self.settings.interruption,
            )
            return self._edit(
                sleeps,
                running,
                user_id,
                interruptions=(*running.interruptions, interruption),
            )

        return await self._async_change(change)

    async def async_undo_interruption(
        self, user_id: str | None, interruption_id: str | None = None
    ) -> SleepPhase:
        """Remove the last interruption of the running sleep phase.

        With an ID, only this one is removed. If two people undo the same
        interruption at once, the one before it is safe.
        """

        def change(sleeps: list[SleepPhase]) -> SleepPhase:
            if (running := _running(sleeps)) is None:
                raise SleepError("not_sleeping")
            if interruption_id is not None:
                remaining = tuple(
                    item
                    for item in running.interruptions
                    if item.interruption_id != interruption_id
                )
                if remaining == running.interruptions:
                    return running
            elif running.interruptions:
                remaining = running.interruptions[:-1]
            else:
                raise SleepError("no_interruption")
            return self._edit(sleeps, running, user_id, interruptions=remaining)

        return await self._async_change(change)

    async def async_create_phase(
        self, user_id: str | None, **values: Unpack[PhaseChanges]
    ) -> SleepPhase:
        """Add a sleep phase afterwards. The start is required.

        If it is still running, it is the result of putting the child to bed.
        """
        start = values["start"]
        if (
            (settling := self.settling) is not None
            and settling.since <= start
            and values.get("end") is None
        ):
            values.setdefault("laid_down", settling.since)

        def change(sleeps: list[SleepPhase]) -> SleepPhase:
            phase = SleepPhase(
                phase_id=uuid.uuid4().hex,
                sleep_type=self.classify(start),
                start=start,
                location=DEFAULT_LOCATION,
                created_by=user_id,
                changed_by=user_id,
                changed_at=dt_util.utcnow(),
            )
            phase = self._apply(phase, values)
            self._put(sleeps, phase)
            return phase

        return await self._async_change(change)

    async def async_update_phase(
        self,
        user_id: str | None,
        phase_id: str,
        revision: int | None = None,
        **values: Unpack[PhaseChanges],
    ) -> SleepPhase:
        """Change a sleep phase.

        The revision is the one the user has seen. If somebody else changed the
        phase in the meantime, the change is rejected.
        """
        return await self._async_change(
            lambda sleeps: self._edit(
                sleeps, _find(sleeps, phase_id, revision), user_id, **values
            )
        )

    async def async_delete_phase(
        self, phase_id: str, revision: int | None = None
    ) -> SleepPhase:
        """Delete a sleep phase."""

        def change(sleeps: list[SleepPhase]) -> SleepPhase:
            phase = _find(sleeps, phase_id, revision)
            sleeps.remove(phase)
            return phase

        return await self._async_change(change)

    async def _async_change(
        self, change: Callable[[list[SleepPhase]], SleepPhase]
    ) -> SleepPhase:
        """Run a change on a copy of the sleep phases, save it and notify.

        The store runs changes one after another. Each one sees the result of the
        one before, so its checks cannot be outdated.
        """

        def apply(records: ChildRecords) -> tuple[ChildRecords, SleepPhase]:
            sleeps = list(records.sleeps)
            result = change(sleeps)
            sleeps.sort(key=lambda phase: phase.start)
            return replace(records, sleeps=tuple(sleeps)), result

        return await self.async_change_records(apply)

    async def async_change_records[ResultT](
        self, change: Callable[[ChildRecords], tuple[ChildRecords, ResultT]]
    ) -> ResultT:
        """Apply a change, save it and notify."""
        results: list[ResultT] = []

        def apply(records: ChildRecords) -> ChildRecords:
            records, result = change(records)
            results.append(result)
            return records

        try:
            await self._store.async_update(apply)
        except SleepError as err:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key=err.key
            ) from err
        self._async_refresh()
        return results[0]

    def _edit(
        self,
        sleeps: list[SleepPhase],
        phase: SleepPhase,
        user_id: str | None,
        **values: Unpack[PhaseChanges],
    ) -> SleepPhase:
        """Replace a phase by a changed copy with a new revision."""
        changed = self._apply(phase, values)
        if changed == phase:
            return phase
        changed = replace(
            changed,
            changed_by=user_id,
            changed_at=dt_util.utcnow(),
            revision=phase.revision + 1,
        )
        sleeps.remove(phase)
        self._put(sleeps, changed)
        return changed

    def _apply(self, phase: SleepPhase, values: PhaseChanges) -> SleepPhase:
        """Return a copy of a phase with the given values."""
        changes: dict[str, Any] = dict(values)
        if "caregiver" in changes:
            wanted = changes.pop("caregiver")
            # A deleted caregiver stays selectable for the phase that has it
            if wanted is None or wanted not in (
                phase.caregiver_id,
                phase.caregiver_label,
            ):
                caregiver = self._resolve_caregiver(wanted)
                changes["caregiver_id"] = caregiver.caregiver_id if caregiver else None
                changes["caregiver_label"] = caregiver.label if caregiver else None
        if "interruptions" in changes:
            changes["interruptions"] = tuple(
                sorted(changes["interruptions"], key=lambda item: item.at)
            )
        changed = replace(phase, **changes)
        # A form without seconds puts the start up to a minute too early
        if changed.laid_down is not None and timedelta(
            0
        ) < changed.laid_down - changed.start < timedelta(minutes=1):
            changed = replace(changed, laid_down=changed.start)
        return changed

    @staticmethod
    def _put(sleeps: list[SleepPhase], phase: SleepPhase) -> None:
        """Add a phase if it is possible next to the others."""
        validate(phase, sleeps, dt_util.utcnow())
        sleeps.append(phase)

    # --- Measurements -----------------------------------------------------------

    async def async_create_measurement(
        self, user_id: str | None, **values: Unpack[MeasurementChanges]
    ) -> Measurement:
        """Add a measurement, by default for today."""

        def change(items: list[Measurement]) -> Measurement:
            measurement = Measurement(
                measurement_id=uuid.uuid4().hex,
                day=values.get("day", dt_util.now().date()),
                weight=values.get("weight"),
                height=values.get("height"),
                created_by=user_id,
                changed_by=user_id,
                changed_at=dt_util.utcnow(),
            )
            self.put_measurement(items, measurement)
            return measurement

        return await self._async_change_measurements(change)

    async def async_update_measurement(
        self,
        user_id: str | None,
        measurement_id: str,
        revision: int | None = None,
        **values: Unpack[MeasurementChanges],
    ) -> Measurement:
        """Change a measurement. The revision works as for a sleep phase."""

        def change(items: list[Measurement]) -> Measurement:
            measurement = _find_measurement(items, measurement_id, revision)
            changed = replace(measurement, **values)
            if changed == measurement:
                return measurement
            changed = replace(
                changed,
                changed_by=user_id,
                changed_at=dt_util.utcnow(),
                revision=measurement.revision + 1,
            )
            items.remove(measurement)
            self.put_measurement(items, changed)
            return changed

        return await self._async_change_measurements(change)

    async def async_delete_measurement(
        self, measurement_id: str, revision: int | None = None
    ) -> Measurement:
        """Delete a measurement."""

        def change(items: list[Measurement]) -> Measurement:
            measurement = _find_measurement(items, measurement_id, revision)
            items.remove(measurement)
            return measurement

        return await self._async_change_measurements(change)

    async def _async_change_measurements(
        self, change: Callable[[list[Measurement]], Measurement]
    ) -> Measurement:
        """Run a change on a copy of the measurements."""

        def apply(records: ChildRecords) -> tuple[ChildRecords, Measurement]:
            items = list(records.measurements)
            result = change(items)
            items.sort(key=lambda item: item.day)
            return replace(records, measurements=tuple(items)), result

        return await self.async_change_records(apply)

    def put_measurement(
        self, items: list[Measurement], measurement: Measurement
    ) -> None:
        """Add a measurement if it is plausible."""
        if measurement.day > dt_util.now().date():
            raise SleepError("time_in_future")
        if measurement.day < self.settings.birth_date:
            raise SleepError("before_birth")
        if measurement.weight is None and measurement.height is None:
            raise SleepError("measurement_empty")
        for value, (minimum, maximum), key in (
            (measurement.weight, PLAUSIBLE_WEIGHT, "weight_implausible"),
            (measurement.height, PLAUSIBLE_HEIGHT, "height_implausible"),
        ):
            if value is not None and not minimum <= value <= maximum:
                raise SleepError(key)
        if any(item.day == measurement.day for item in items):
            raise SleepError("measurement_exists")
        items.append(measurement)

    def percentile(
        self, kind: MeasurementKind, day: date, value: float
    ) -> float | None:
        """Return the percentile of a value, if the sex is known."""
        if self.settings.sex is None:
            return None
        return self.growth_reference.percentile(
            kind, self.settings.sex, growth_age(self.settings, day), value
        )

    def _latest_growth(self) -> dict[MeasurementKind, GrowthValue]:
        """Return the latest value of each kind. They can be of different days."""
        latest: dict[MeasurementKind, GrowthValue] = {}
        for item in self.records.measurements:
            for kind, value in (
                (MeasurementKind.WEIGHT, item.weight),
                (MeasurementKind.HEIGHT, item.height),
            ):
                if value is not None:
                    latest[kind] = GrowthValue(
                        value=value,
                        day=item.day,
                        percentile=self.percentile(kind, item.day, value),
                    )
        return latest

    # --- Caregivers -----------------------------------------------------------

    def _resolve_caregiver(self, wanted: str | None) -> Caregiver | None:
        """Return a caregiver by ID or label."""
        if wanted is None:
            return None
        for caregiver in self.settings.caregivers:
            if (
                wanted == caregiver.caregiver_id
                or wanted.casefold() == caregiver.label.casefold()
            ):
                return caregiver
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="unknown_caregiver"
        )

    @callback
    def _async_caregiver_of_user(self, user_id: str | None) -> Caregiver | None:
        """Return the caregiver whose person is linked to a user."""
        if user_id is None:
            return None
        registry = er.async_get(self.hass)
        person_ids = {
            entry.unique_id
            for state in self.hass.states.async_all("person")
            if state.attributes.get("user_id") == user_id
            and (entry := registry.async_get(state.entity_id)) is not None
        }
        return next(
            (item for item in self.settings.caregivers if item.person_id in person_ids),
            None,
        )

    @callback
    def async_preselected_caregiver(self, user_id: str) -> str | None:
        """Return the ID of the caregiver that is preselected for a user."""
        caregiver = self._async_caregiver_of_user(user_id)
        return caregiver.caregiver_id if caregiver else None

    def _caregiver_of(self, settling: Settling) -> Caregiver | None:
        """Return who puts the child to bed, unless the settings forgot it."""
        return next(
            (
                item
                for item in self.settings.caregivers
                if item.caregiver_id == settling.caregiver_id
            ),
            None,
        )

    # --- Putting to bed ---------------------------------------------------------

    @callback
    def _async_set_settling(self, settling: Settling | None) -> None:
        """Replace the note, also for the time after a restart."""
        self.settling = settling
        if self._runtime is not None:
            self._runtime.async_set(
                self.child_id, SETTLING_KEY, settling.as_dict() if settling else None
            )

    @callback
    def _async_check_settling(self) -> None:
        """End it as soon as the child sleeps, however that was recorded."""
        if self.settling is not None and (
            _running(self.records.sleeps) is not None
            or self.settling.since + SETTLING_LIMIT <= dt_util.utcnow()
        ):
            self._async_set_settling(None)

    # --- Results --------------------------------------------------------------

    @callback
    def _async_refresh(self, _now: datetime | None = None) -> None:
        """Calculate the results again and tell everybody who listens."""
        self._async_check_settling()
        self.overview = self._create_overview()
        if self.overview.current is None:
            self.sound.async_woke_up()
        self._notify()

    @callback
    def _notify(self) -> None:
        """Tell everybody who listens."""
        for listener in list(self._listeners):
            listener()

    def classify(self, start: datetime) -> SleepType:
        """Return the type of sleep that starts at a point in time."""
        return classify(start, self.settings, dt_util.get_default_time_zone())

    def _create_overview(self) -> Overview:
        """Run the sleep logic for the current time."""
        now = dt_util.utcnow()
        tz = dt_util.get_default_time_zone()
        sleeps = self.records.sleeps
        today = now.astimezone(tz).date()
        current = _running(sleeps)
        return Overview(
            current=current,
            since=current.start if current else sleeps[-1].end if sleeps else None,
            settling=self.settling,
            last_settling=next(
                (
                    phase.start - phase.laid_down
                    for phase in reversed(sleeps)
                    if phase.laid_down is not None
                ),
                None,
            ),
            today=self.async_summarize(today, today)[0],
            last_night=last_completed_night(sleeps, self.settings, tz, now),
            last_caregiver=next(
                (
                    phase.caregiver_label
                    for phase in reversed(sleeps)
                    if phase.caregiver_label
                ),
                None,
            ),
            suggestion=suggest(sleeps, self.settings, tz, now),
            wake_up=forecast_wake(sleeps, self.settings, tz, now),
            growth=self._latest_growth(),
        )


def _running(sleeps: Iterable[SleepPhase]) -> SleepPhase | None:
    """Return the sleep phase without an end."""
    return next((phase for phase in sleeps if phase.end is None), None)


def _find(
    sleeps: Iterable[SleepPhase], phase_id: str, revision: int | None
) -> SleepPhase:
    """Return a sleep phase, provided the user has seen its latest version."""
    for phase in sleeps:
        if phase.phase_id == phase_id:
            if revision is not None and revision != phase.revision:
                raise SleepError("conflict")
            return phase
    raise SleepError("unknown_phase")


def _find_measurement(
    items: Iterable[Measurement], measurement_id: str, revision: int | None
) -> Measurement:
    """Return a measurement, provided the user has seen its latest version."""
    for item in items:
        if item.measurement_id == measurement_id:
            if revision is not None and revision != item.revision:
                raise SleepError("conflict")
            return item
    raise SleepError("unknown_measurement")
