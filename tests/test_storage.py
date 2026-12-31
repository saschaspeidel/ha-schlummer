"""Tests for the data models and the storage."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

import asyncio
from dataclasses import replace
from datetime import UTC, datetime, timedelta, timezone
from typing import Any
from unittest.mock import patch

from freezegun.api import FrozenDateTimeFactory
import pytest
from pytest_homeassistant.common import async_fire_time_changed

from homeassistant.core import HomeAssistant

from custom_components.schlummer import storage
from custom_components.schlummer.models import (
    ChildRecords,
    Interruption,
    SleepLocation,
    SleepPhase,
    SleepType,
)
from custom_components.schlummer.runtime import RuntimeStore
from custom_components.schlummer.storage import ChildStore

START = datetime(2026, 12, 1, 19, 0, tzinfo=UTC)


def make_phase(phase_id: str = "p1", **changes: Any) -> SleepPhase:
    """Return a sleep phase that is still running."""
    return replace(
        SleepPhase(
            phase_id=phase_id,
            sleep_type=SleepType.NIGHT,
            start=START,
            changed_at=START,
        ),
        **changes,
    )


def add_phase(phase: SleepPhase) -> storage.Callable[[ChildRecords], ChildRecords]:
    """Return a change that appends a phase."""
    return lambda records: ChildRecords(sleeps=(*records.sleeps, phase))


def test_phase_round_trip() -> None:
    """A complete phase survives serialization, points in time become UTC."""
    cet = timezone(timedelta(hours=1))
    phase = make_phase(
        end=datetime(2026, 12, 2, 7, 0, tzinfo=cet),
        interruptions=(
            Interruption(
                interruption_id="i1",
                at=START + timedelta(hours=2),
                duration=timedelta(minutes=5),
            ),
        ),
        laid_down=START - timedelta(minutes=12),
        note="Note",
        location=SleepLocation.BED,
        caregiver_id="c1",
        caregiver_label="Oma",
        created_by="user-1",
        changed_by="user-2",
        revision=3,
    )
    data = phase.as_dict()
    assert data["end"] == "2026-12-02T06:00:00+00:00"
    assert SleepPhase.from_dict(data) == phase


def test_naive_time_is_refused() -> None:
    """A point in time without a time zone is never stored or read."""
    phase = make_phase()
    with pytest.raises(ValueError, match="time zone"):
        replace(phase, start=START.replace(tzinfo=None)).as_dict()
    with pytest.raises(ValueError, match="time zone"):
        SleepPhase.from_dict(phase.as_dict() | {"start": "2026-12-01T19:00:00"})


async def test_running_phase_survives_restart(hass: HomeAssistant) -> None:
    """A second store reads from disk what the first one wrote."""
    store = ChildStore(hass, "child-a")
    await store.async_load()
    assert store.records.is_empty
    await store.async_update(add_phase(make_phase()))

    restarted = ChildStore(hass, "child-a")
    await restarted.async_load()
    assert restarted.records.sleeps == (make_phase(),)
    assert restarted.records.sleeps[0].end is None


async def test_concurrent_updates_are_serialized(hass: HomeAssistant) -> None:
    """No change is lost when many arrive at the same time."""
    store = ChildStore(hass, "child-a")
    await asyncio.gather(
        *(store.async_update(add_phase(make_phase(f"p{i}"))) for i in range(20))
    )
    restarted = ChildStore(hass, "child-a")
    await restarted.async_load()
    assert len(restarted.records.sleeps) == 20


async def test_failed_change_keeps_records(hass: HomeAssistant) -> None:
    """A change that raises leaves everything as it was."""
    store = ChildStore(hass, "child-a")
    await store.async_update(add_phase(make_phase()))

    def fail(records: ChildRecords) -> ChildRecords:
        raise ValueError("rejected")

    with pytest.raises(ValueError, match="rejected"):
        await store.async_update(fail)
    assert store.records.sleeps == (make_phase(),)


async def test_migration_runs_every_step(
    hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Old data is converted step by step and saved in the new format."""
    await ChildStore(hass, "child-a").async_update(add_phase(make_phase()))

    def set_note(note: str) -> storage.MigrationStep:
        def step(data: dict[str, Any]) -> dict[str, Any]:
            for phase in data["sleeps"]:
                phase["note"] = (phase["note"] or "") + note
            return data

        return step

    version = storage.STORAGE_VERSION
    monkeypatch.setattr(storage, "STORAGE_VERSION", version + 2)
    monkeypatch.setattr(
        storage,
        "MIGRATIONS",
        {version: set_note("a"), version + 1: set_note("b")},
    )
    for _ in range(2):  # The second load must not migrate again
        store = ChildStore(hass, "child-a")
        await store.async_load()
        assert store.records.sleeps[0].note == "ab"


async def test_migration_from_version_1(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """Records from before weight, height and laying down still load."""
    phase = make_phase().as_dict()
    del phase["laid_down"]
    hass_storage["schlummer.child.child-a"] = {
        "version": 1,
        "minor_version": 1,
        "key": "schlummer.child.child-a",
        "data": {"sleeps": [phase]},
    }
    store = ChildStore(hass, "child-a")
    await store.async_load()
    assert store.records == ChildRecords(sleeps=(make_phase(),))


async def test_notes_are_kept_apart(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, hass_storage: dict[str, Any]
) -> None:
    """Notes of unknown children are forgotten, and nothing is saved needlessly."""
    runtime = RuntimeStore(hass)
    runtime.async_set("child-a", "sound", {"volume": 1})
    runtime.async_set("child-b", "sound", {"volume": 2})
    runtime.async_keep(["child-a"])
    assert runtime.async_get("child-a", "sound") == {"volume": 1}
    assert runtime.async_get("child-b", "sound") is None
    freezer.tick(2)
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert list(hass_storage["schlummer.runtime"]["data"]) == ["child-a"]

    with patch.object(runtime, "_async_save") as save:
        runtime.async_set("child-a", "sound", {"volume": 1})
        runtime.async_keep(["child-a", "child-b"])
    save.assert_not_called()
