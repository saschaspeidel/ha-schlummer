"""Everything that happens to the records of one child."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from collections.abc import Callable, Iterable
from dataclasses import dataclass, replace
from datetime import date, datetime, timedelta
from enum import Enum
from typing import Any, Final, TypedDict, Unpack
import uuid

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .logic import (
    DaySummary,
    NightSummary,
    SleepError,
    Suggestion,
    classify,
    last_completed_night,
    suggest,
    summarize_days,
    validate,
)
from .models import ChildRecords, Interruption, SleepLocation, SleepPhase, SleepType
from .settings import Caregiver, ChildSettings
from .sounds import SoundPlayer
from .storage import ChildStore

# Two people who react to the same cry tap within a few seconds. The same goes
# for an accidental double tap.
DOUBLE_TAP: Final = timedelta(seconds=5)

# The time awake grows without any change to the records
REFRESH_INTERVAL: Final = timedelta(minutes=1)


class Unset(Enum):
    """Marks a value that was not passed, as None is a value of its own."""

    UNSET = 0


UNSET: Final = Unset.UNSET


class PhaseChanges(TypedDict, total=False):
    """Values of a sleep phase that a user can set. A missing key is unchanged."""

    sleep_type: SleepType
    start: datetime
    end: datetime | None
    interruptions: tuple[Interruption, ...]
    note: str | None
    location: SleepLocation | None
    caregiver: str | None


@dataclass(frozen=True, kw_only=True, slots=True)
class Overview:
    """Current results of the sleep logic."""

    current: SleepPhase | None
    # Start of the current phase, or end of the last one
    since: datetime | None
    today: DaySummary
    last_night: NightSummary | None
    last_caregiver: str | None
    suggestion: Suggestion | None


class ChildManager:
    """Applies changes to the records of a child and tells who listens."""

    def __init__(
        self,
        hass: HomeAssistant,
        child_id: str,
        name: str,
        settings: ChildSettings,
    ) -> None:
        """Initialize the manager. Nothing is read before async_start."""
        self.hass = hass
        self.child_id = child_id
        self.name = name
        self.settings = settings
        self._store = ChildStore(hass, child_id)
        self._listeners: set[CALLBACK_TYPE] = set()
        self.overview = self._create_overview()
        self.sound = SoundPlayer(
            hass,
            child_id,
            settings.sound,
            is_night=lambda: self._classify(dt_util.utcnow()) is SleepType.NIGHT,
            on_change=self._notify,
        )

    @property
    def records(self) -> ChildRecords:
        """Return the current records."""
        return self._store.records

    async def async_start(self) -> CALLBACK_TYPE:
        """Load the records. Returns a function that stops the updates."""
        await self._store.async_load()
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

    async def async_start_sleep(
        self, user_id: str | None, caregiver: str | Unset | None = UNSET
    ) -> SleepPhase:
        """Start a sleep phase. A running one is returned unchanged.

        Without an explicit caregiver, the one linked to the user is chosen.
        """
        now = dt_util.utcnow()
        chosen = (
            self._async_caregiver_of_user(user_id)
            if caregiver is UNSET
            else self._resolve_caregiver(caregiver)
        )

        started = False

        def change(sleeps: list[SleepPhase]) -> SleepPhase:
            nonlocal started
            if (running := _running(sleeps)) is not None:
                return running
            phase = SleepPhase(
                phase_id=uuid.uuid4().hex,
                sleep_type=self._classify(now),
                start=now,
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
            self.sound.async_start_automatically()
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
        """Add a sleep phase afterwards. The start is required."""
        start = values["start"]

        def change(sleeps: list[SleepPhase]) -> SleepPhase:
            phase = SleepPhase(
                phase_id=uuid.uuid4().hex,
                sleep_type=self._classify(start),
                start=start,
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
        result: list[SleepPhase] = []

        def apply(records: ChildRecords) -> ChildRecords:
            sleeps = list(records.sleeps)
            result.append(change(sleeps))
            sleeps.sort(key=lambda phase: phase.start)
            return replace(records, sleeps=tuple(sleeps))

        try:
            await self._store.async_update(apply)
        except SleepError as err:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key=err.key
            ) from err
        self._async_refresh()
        return result[0]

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
        return replace(phase, **changes)

    @staticmethod
    def _put(sleeps: list[SleepPhase], phase: SleepPhase) -> None:
        """Add a phase if it is possible next to the others."""
        validate(phase, sleeps, dt_util.utcnow())
        sleeps.append(phase)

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

    # --- Results --------------------------------------------------------------

    @callback
    def _async_refresh(self, _now: datetime | None = None) -> None:
        """Calculate the results again and tell everybody who listens."""
        self.overview = self._create_overview()
        self._notify()

    @callback
    def _notify(self) -> None:
        """Tell everybody who listens."""
        for listener in list(self._listeners):
            listener()

    def _classify(self, start: datetime) -> SleepType:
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
