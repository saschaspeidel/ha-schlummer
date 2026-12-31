"""Tests for the import. All data is made up."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from datetime import timedelta
from typing import Any

from freezegun.api import FrozenDateTimeFactory
import pytest
from pytest_homeassistant.common import MockConfigEntry
from pytest_homeassistant.typing import ClientSessionGenerator

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr

from custom_components.schlummer.csv_import import merge, parse
from custom_components.schlummer.export import async_export
from custom_components.schlummer.manager import ChildManager
from custom_components.schlummer.models import SleepLocation, SleepType

CAREGIVERS = [{"id": "c1", "label": "Oma", "person_id": None}]

FILE = """record,start,end,type,interruptions,caregiver,note,weight_kg
sleep,2026-11-30 20:00:00+01:00,2026-12-01 02:00:00+01:00,night,\
2026-11-30 21:00:00+01:00/5; 2026-11-30 23:00:00+01:00/7.5,oma,"'=1+1
second line",
sleep,2026-12-01 09:00,2026-12-01 10:00,,,Opa,,
sleep,2026-12-01 09:30,2026-12-01 11:00,,,,,
sleep,2026-12-01 13:00,,,,,,
sleep,2026-12-01 14:00,2026-12-01 13:00,,,,,
sleep,2026-02-01 14:00,2026-02-01 15:00,,,,,
sleep,yesterday,2026-12-01 13:00,,,,,
diaper,2026-12-01 14:00,,,,,,
measurement,2026-12-01,,,,,,8.4
measurement,2026-12-01,,,,,,9.4
measurement,2026-11-01,,,,,,
""".replace("\\\n", "")


@pytest.fixture
async def manager(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, entry: MockConfigEntry
) -> ChildManager:
    """Return child A, who has a caregiver."""
    await hass.config.async_set_time_zone("Europe/Berlin")
    freezer.move_to("2026-12-02 09:00:00+00:00")
    child = entry.subentries["child-a"]
    hass.config_entries.async_update_subentry(
        entry, child, data={**child.data, "caregivers": CAREGIVERS}
    )
    await hass.async_block_till_done()
    result: ChildManager = entry.runtime_data.children["child-a"]
    return result


@pytest.fixture
def url(hass: HomeAssistant, manager: ChildManager, entry: MockConfigEntry) -> str:
    """Return the address for child A."""
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    device = next(item for item in devices if item.config_subentry_id == "child-a")
    return f"/api/schlummer/import/{device.id}"


async def test_import(
    manager: ChildManager, url: str, hass_client: ClientSessionGenerator
) -> None:
    """Everything that fits is added, the rest is reported with its line."""
    client = await hass_client()
    expected: dict[str, Any] = {
        "sleeps": 2,
        "measurements": 1,
        "known": 0,
        "skipped": 8,
        "problems": [
            {"line": 5, "key": "overlap"},
            {"line": 6, "key": "import_without_end"},
            {"line": 7, "key": "end_before_start"},
            {"line": 8, "key": "before_birth"},
            {"line": 9, "key": "import_unreadable"},
            {"line": 10, "key": "import_unreadable"},
            {"line": 12, "key": "measurement_exists"},
            {"line": 13, "key": "measurement_empty"},
        ],
    }
    preview = await client.post(f"{url}?preview=1", data=FILE.encode())
    assert await preview.json() == expected
    assert manager.records.is_empty

    response = await client.post(url, data=FILE.encode())
    assert await response.json() == expected
    night, nap = manager.records.sleeps
    assert night.sleep_type is SleepType.NIGHT
    assert [item.duration for item in night.interruptions] == [
        timedelta(minutes=5),
        timedelta(minutes=7.5),
    ]
    assert night.note == "=1+1\nsecond line"
    assert (night.caregiver_id, night.caregiver_label) == ("c1", "Oma")
    assert night.created_by is not None
    # Local time without an offset, a type by the start, a caregiver from the past
    assert nap.start.isoformat() == "2026-12-01T08:00:00+00:00"
    assert nap.sleep_type is SleepType.NAP
    assert (nap.caregiver_id, nap.caregiver_label) == (None, "Opa")

    # The same file again does not add anything
    again = await (await client.post(url, data=FILE.encode())).json()
    assert (again["sleeps"], again["measurements"], again["known"]) == (0, 0, 3)
    assert len(manager.records.sleeps) == 2


async def test_export_and_import_are_the_same(
    hass: HomeAssistant, manager: ChildManager, entry: MockConfigEntry
) -> None:
    """Child B gets everything child A has, also from a German spreadsheet."""
    records, _ = merge(parse(FILE, manager, None), manager.records, manager)
    await manager.async_change_records(lambda _: (records, None))
    await manager.async_update_phase(
        None, manager.records.sleeps[1].phase_id, location=SleepLocation.CAR
    )
    phase = manager.records.sleeps[0]
    await manager.async_update_phase(
        None, phase.phase_id, laid_down=phase.start - timedelta(minutes=20)
    )
    first = manager.settings.birth_date
    last = manager.overview.today.day
    text = await async_export(hass, manager, first, last)

    other: ChildManager = entry.runtime_data.children["child-b"]
    parsed = parse(text, other, None)
    assert not parsed.problems
    copied, result = merge(parsed, other.records, other)
    assert (result.sleeps, result.measurements) == (2, 1)
    await other.async_change_records(lambda _: (copied, None))
    assert await async_export(hass, other, first, last) == text
    assert other.overview.last_settling == timedelta(minutes=20)

    german = "record;start;height_cm\nmeasurement;2026-10-01;70,5\n"
    [(line, item)] = parse(german, manager, None).measurements
    assert (line, item.height) == (2, 70.5)


async def test_refused_files(
    url: str,
    hass_client: ClientSessionGenerator,
    hass_client_no_auth: ClientSessionGenerator,
) -> None:
    """Other files and strangers are refused."""
    client = await hass_client()
    for body in (b"", b"name,date\nx,y\n", b"\xff\xfe\x00"):
        response = await client.post(url, data=body)
        assert response.status == 400
        assert (await response.json())["key"] == "import_wrong_format"
    response = await client.post(url, data=b"x" * 10_000_001)
    assert response.status == 413
    response = await client.post("/api/schlummer/import/unknown", data=b"")
    assert response.status == 404
    stranger = await hass_client_no_auth()
    assert (await stranger.post(url, data=FILE.encode())).status == 401
