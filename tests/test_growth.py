"""Tests for weight, height, percentiles and the export. All data is made up."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

import csv
from datetime import date, timedelta
import io
import json
from typing import Any

from conftest import CHILD_CONFIG
from freezegun.api import FrozenDateTimeFactory
import pytest
from pytest_homeassistant.common import MockConfigEntry
from pytest_homeassistant.typing import ClientSessionGenerator, WebSocketGenerator

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import device_registry as dr, entity_registry as er

from custom_components.schlummer.const import DOMAIN
from custom_components.schlummer.growth import (
    CURVES,
    DATA_PATH,
    GrowthReference,
    MeasurementKind,
    growth_age,
)
from custom_components.schlummer.settings import ChildSettings
from custom_components.schlummer.storage import ChildStore

WEIGHT = MeasurementKind.WEIGHT
HEIGHT = MeasurementKind.HEIGHT

# P3, P15, P50, P85 and P97 by completed months, copied from the tables the WHO
# publishes as PDF, not from the package the integration takes its data from:
# https://www.who.int/tools/child-growth-standards/standards
# sft-wfa-{boys,girls}-p-0-5, sft_lhfa_{boys,girls}_p_0_2,
# hfa-boys-2-5-percentiles and sft_lhfa_girls_p_2_5
PUBLISHED: dict[tuple[MeasurementKind, str], dict[int, tuple[float, ...]]] = {
    (WEIGHT, "male"): {
        0: (2.5, 2.9, 3.3, 3.9, 4.3),
        6: (6.4, 7.1, 7.9, 8.9, 9.7),
        12: (7.8, 8.6, 9.6, 10.8, 11.8),
        24: (9.8, 10.8, 12.2, 13.7, 15.1),
        36: (11.4, 12.7, 14.3, 16.3, 18.0),
        60: (14.3, 16.0, 18.3, 21.1, 23.8),
    },
    (WEIGHT, "female"): {
        0: (2.4, 2.8, 3.2, 3.7, 4.2),
        6: (5.8, 6.4, 7.3, 8.3, 9.2),
        12: (7.1, 7.9, 8.9, 10.2, 11.3),
        24: (9.2, 10.1, 11.5, 13.1, 14.6),
        36: (11.0, 12.1, 13.9, 15.9, 17.8),
        60: (14.0, 15.7, 18.2, 21.3, 24.4),
    },
    (HEIGHT, "male"): {
        0: (46.3, 47.9, 49.9, 51.8, 53.4),
        6: (63.6, 65.4, 67.6, 69.8, 71.6),
        12: (71.3, 73.3, 75.7, 78.2, 80.2),
        23: (81.3, 83.8, 86.9, 90.0, 92.6),
        36: (89.1, 92.2, 96.1, 99.9, 103.1),
        48: (95.4, 99.0, 103.3, 107.7, 111.2),
        60: (101.2, 105.2, 110.0, 114.8, 118.7),
    },
    (HEIGHT, "female"): {
        0: (45.6, 47.2, 49.1, 51.1, 52.7),
        6: (61.5, 63.4, 65.7, 68.1, 70.0),
        12: (69.2, 71.3, 74.0, 76.7, 78.9),
        23: (79.6, 82.2, 85.5, 88.8, 91.5),
        36: (87.9, 91.1, 95.1, 99.0, 102.2),
        48: (94.6, 98.3, 102.7, 107.2, 110.8),
        60: (100.5, 104.5, 109.4, 114.4, 118.4),
    },
}

# The WHO counts 30.4375 days per month
DAYS_PER_MONTH = 30.4375
LAST_DAY = 1826


@pytest.fixture(scope="module")
def reference() -> GrowthReference:
    """Return the bundled tables."""
    return GrowthReference(json.loads(DATA_PATH.read_text(encoding="utf-8")))


@pytest.mark.parametrize(
    ("kind", "sex", "month", "expected"),
    [
        (kind, sex, month, values)
        for (kind, sex), rows in PUBLISHED.items()
        for month, values in rows.items()
    ],
)
def test_published_percentiles(
    reference: GrowthReference,
    kind: MeasurementKind,
    sex: str,
    month: int,
    expected: tuple[float, ...],
) -> None:
    """The lines match the tables of the WHO, and the way back does as well."""
    # A month ends within a day, so the value lies between two days
    age = month * DAYS_PER_MONTH
    day = min(int(age), LAST_DAY - 1)
    for percentile, value in zip(CURVES, expected, strict=True):
        before = reference.value_at(kind, sex, day, percentile)
        after = reference.value_at(kind, sex, day + 1, percentile)
        assert before is not None
        assert after is not None
        exact = before + (after - before) * (age - day)
        # The tables have one decimal
        assert abs(exact - value) <= 0.05 + 1e-3
        assert reference.percentile(kind, sex, day, before) == pytest.approx(percentile)


def test_outside_of_the_tables(reference: GrowthReference) -> None:
    """There are no percentiles before birth and after five years."""
    assert reference.percentile(WEIGHT, "male", LAST_DAY, 18) is not None
    assert reference.percentile(WEIGHT, "male", LAST_DAY + 1, 18) is None
    assert reference.percentile(HEIGHT, "male", -1, 50) is None


def test_preterm_children_have_a_corrected_age() -> None:
    """The correction ends after two years, as for the wake windows."""
    settings = ChildSettings.from_config({**CHILD_CONFIG, "due_date": "2026-05-01"})
    assert growth_age(settings, date(2026, 6, 1)) == 31
    assert growth_age(settings, date(2026, 4, 1)) == -30
    assert growth_age(settings, date(2028, 3, 1)) == 731
    term = ChildSettings.from_config({**CHILD_CONFIG, "due_date": "2026-03-08"})
    assert growth_age(term, date(2026, 6, 1)) == 92


# --- In Home Assistant ----------------------------------------------------------


@pytest.fixture(autouse=True)
async def fixed_time(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    """Start on a December morning at 10:00 in Berlin."""
    await hass.config.async_set_time_zone("Europe/Berlin")
    freezer.move_to("2026-12-02 09:00:00+00:00")


@pytest.fixture
async def device_id(
    hass: HomeAssistant, fixed_time: None, entry: MockConfigEntry
) -> str:
    """Return the device of child A, whose sex is known."""
    child = entry.subentries["child-a"]
    hass.config_entries.async_update_subentry(
        entry, child, data={**child.data, "sex": "female"}
    )
    await hass.async_block_till_done()
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    return next(item.id for item in devices if item.config_subentry_id == "child-a")


async def act(hass: HomeAssistant, name: str, **data: Any) -> dict[str, Any]:
    """Run an action and return its response."""
    response = await hass.services.async_call(
        DOMAIN, name, data, blocking=True, return_response=True
    )
    assert response is not None
    return dict(response)


def state(hass: HomeAssistant, key: str, child_id: str = "child-a") -> Any:
    """Return the state of a sensor by its key."""
    entity_id = er.async_get(hass).async_get_entity_id(
        "sensor", DOMAIN, f"{child_id}_{key}"
    )
    return hass.states.get(entity_id) if entity_id else None


async def test_record_change_and_delete(hass: HomeAssistant, device_id: str) -> None:
    """The sensors show the latest value of each kind."""
    assert state(hass, "weight").state == "unknown"
    assert state(hass, "weight_percentile").state == "unknown"

    # Weight and height were not measured on the same day
    await act(
        hass,
        "create_measurement",
        device_id=device_id,
        day="2026-09-01",
        weight=7.3,
        height=65.7,
    )
    created = await act(hass, "create_measurement", device_id=device_id, weight=8)
    assert created["day"] == "2026-12-02"
    assert float(state(hass, "weight").state) == 8
    assert state(hass, "height").state == "65.7"
    assert state(hass, "height").attributes["measured_on"] == date(2026, 9, 1)
    # The median of the WHO table for six months
    assert float(state(hass, "height_percentile").state) == pytest.approx(50, abs=3)

    changed = await act(
        hass,
        "update_measurement",
        device_id=device_id,
        measurement_id=created["id"],
        revision=1,
        weight=8.2,
    )
    assert changed["revision"] == 2
    assert state(hass, "weight").state == "8.2"
    with pytest.raises(ServiceValidationError) as error:
        await act(
            hass,
            "update_measurement",
            device_id=device_id,
            measurement_id=created["id"],
            revision=1,
            weight=9,
        )
    assert error.value.translation_key == "conflict"

    # Saving without a change does not count as one
    same = await act(
        hass,
        "update_measurement",
        device_id=device_id,
        measurement_id=created["id"],
        weight=8.2,
    )
    assert same["revision"] == 2

    await act(
        hass, "delete_measurement", device_id=device_id, measurement_id=created["id"]
    )
    assert state(hass, "weight").state == "7.3"
    with pytest.raises(ServiceValidationError) as error:
        await act(
            hass,
            "delete_measurement",
            device_id=device_id,
            measurement_id=created["id"],
        )
    assert error.value.translation_key == "unknown_measurement"

    store = ChildStore(hass, "child-a")
    await store.async_load()
    assert [item.weight for item in store.records.measurements] == [7.3]


@pytest.mark.parametrize(
    ("data", "key"),
    [
        ({}, "measurement_empty"),
        ({"weight": None, "height": ""}, "measurement_empty"),
        ({"weight": 8200}, "weight_implausible"),
        ({"weight": "nan"}, "weight_implausible"),
        ({"height": 0.7}, "height_implausible"),
        ({"weight": 8, "day": "2026-12-03"}, "time_in_future"),
        ({"weight": 3, "day": "2026-02-28"}, "before_birth"),
        ({"height": 70, "day": "2026-10-01"}, "measurement_exists"),
    ],
)
async def test_invalid_measurements(
    hass: HomeAssistant, device_id: str, data: dict[str, Any], key: str
) -> None:
    """Values that cannot be right are refused with a reason."""
    await act(
        hass, "create_measurement", device_id=device_id, day="2026-10-01", weight=7.5
    )
    with pytest.raises(ServiceValidationError) as error:
        await act(hass, "create_measurement", device_id=device_id, **data)
    assert error.value.translation_key == key


async def test_no_percentiles_without_sex(
    hass: HomeAssistant, entry: MockConfigEntry, device_id: str
) -> None:
    """Child B has values, but no percentiles."""
    await entry.runtime_data.children["child-b"].async_create_measurement(
        None, weight=8.0
    )
    assert float(state(hass, "weight", "child-b").state) == 8
    assert state(hass, "weight_percentile", "child-b") is None


async def test_live_view_and_curves(
    hass: HomeAssistant, device_id: str, hass_ws_client: WebSocketGenerator
) -> None:
    """The card gets the measurements live and the lines on request."""
    await act(hass, "create_measurement", device_id=device_id, weight=8)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {"type": "schlummer/subscribe", "device_id": device_id}
    )
    assert (await client.receive_json())["success"]
    view = (await client.receive_json())["event"]
    assert view["percentiles"] is True
    [measurement] = view["measurements"]
    assert measurement["weight"] == 8
    assert 0 < measurement["weight_percentile"] < 100
    assert measurement["height_percentile"] is None

    await client.send_json_auto_id(
        {"type": "schlummer/growth_curves", "device_id": device_id}
    )
    result = (await client.receive_json())["result"]
    assert result["percentiles"] == [3, 15, 50, 85, 97]
    assert result["weight"][0]["day"] == "2026-03-01"
    assert result["weight"][0]["values"][2] == pytest.approx(3.232, abs=0.001)
    assert result["weight"][-1]["day"] == "2026-12-02"
    assert len(result["height"]) == len(result["weight"])

    await client.send_json_auto_id(
        {"type": "schlummer/growth_curves", "device_id": "unknown"}
    )
    assert (await client.receive_json())["error"]["code"] == "not_found"


# --- Export ---------------------------------------------------------------------


async def fill(hass: HomeAssistant, device_id: str) -> None:
    """Record two sleep phases and a measurement."""
    await act(
        hass,
        "create_sleep",
        device_id=device_id,
        start="2026-11-30 20:00:00",
        end="2026-12-01 02:00:00",
        interruptions=[
            {"at": f"2026-11-30 {hour}:00:00", "duration": 5} for hour in (21, 22, 23)
        ],
        note='=1+1, "quoted"\nsecond line',
        location="bed",
    )
    await act(hass, "create_sleep", device_id=device_id, start="2026-12-02 09:30:00")
    await act(
        hass, "create_measurement", device_id=device_id, day="2026-12-01", weight=8.25
    )


async def test_export_action(hass: HomeAssistant, device_id: str) -> None:
    """The action returns the documented format."""
    await fill(hass, device_id)
    result = await act(hass, "export_csv", device_id=device_id, first="2026-12-01")
    assert result["filename"] == "schlummer_kind_a_2026-12-01_2026-12-02.csv"
    night, running, measurement = csv.DictReader(
        io.StringIO(result["content"], newline="")
    )
    # The night belongs to the first of December, although it started before
    assert night == {
        "record": "sleep",
        "type": "night",
        "start": "2026-11-30 20:00:00+01:00",
        "end": "2026-12-01 02:00:00+01:00",
        "net_minutes": "345",
        "awake_minutes": "15",
        "interruption_count": "3",
        "interruptions": "2026-11-30 21:00:00+01:00/5; "
        "2026-11-30 22:00:00+01:00/5; 2026-11-30 23:00:00+01:00/5",
        "location": "bed",
        "caregiver": "",
        "note": '\'=1+1, "quoted"\nsecond line',
        "weight_kg": "",
        "weight_percentile": "",
        "height_cm": "",
        "height_percentile": "",
        "laid_down": "",
    }
    assert running["type"] == "nap"
    assert running["end"] == running["net_minutes"] == ""
    assert measurement["record"] == "measurement"
    assert measurement["start"] == "2026-12-01"
    assert measurement["weight_kg"] == "8.25"
    assert 0 < float(measurement["weight_percentile"]) < 100
    assert measurement["height_cm"] == ""

    later = await act(hass, "export_csv", device_id=device_id, first="2026-12-02")
    assert len(later["content"].splitlines()) == 2
    with pytest.raises(ServiceValidationError) as error:
        await act(
            hass,
            "export_csv",
            device_id=device_id,
            first="2026-12-02",
            last="2026-12-01",
        )
    assert error.value.translation_key == "invalid_period"


async def test_download_needs_a_login(
    hass: HomeAssistant,
    device_id: str,
    hass_client: ClientSessionGenerator,
    hass_client_no_auth: ClientSessionGenerator,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Only users and signed links get the file."""
    await fill(hass, device_id)
    path = f"/api/schlummer/export/{device_id}?first=2026-12-01&last=2026-12-02"
    stranger = await hass_client_no_auth()
    assert (await stranger.get(path)).status == 401

    user = await hass_client()
    response = await user.get(path)
    assert response.status == 200
    assert response.headers["Content-Type"] == "text/csv; charset=utf-8"
    assert "schlummer_kind_a_" in response.headers["Content-Disposition"]
    assert response.headers["Cache-Control"] == "no-store"
    assert (await response.read()).startswith(b"\xef\xbb\xbfrecord,type,start,")

    for wrong, status in (
        (path.replace("last=", "until="), 400),
        (path.replace("12-02", "11-02"), 400),
        (path.replace("2026-12-01", "nonsense"), 400),
        (path.replace(device_id, "unknown"), 404),
    ):
        assert (await user.get(wrong)).status == status

    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {"type": "auth/sign_path", "path": path, "expires": 30}
    )
    signed = (await client.receive_json())["result"]["path"]
    assert (await stranger.get(signed)).status == 200
    # The signature is only valid for this period
    assert (await stranger.get(signed.replace("12-01", "11-01"))).status == 401


async def test_export_of_winter_time(
    hass: HomeAssistant, device_id: str, entry: MockConfigEntry
) -> None:
    """The offset tells both 2:30 apart when the clocks change."""
    manager = entry.runtime_data.children["child-a"]
    await act(
        hass,
        "create_sleep",
        device_id=device_id,
        start="2026-10-25T02:30:00+02:00",
        end="2026-10-25T02:30:00+01:00",
    )
    assert manager.records.sleeps[0].end - manager.records.sleeps[0].start == timedelta(
        hours=1
    )
    result = await act(hass, "export_csv", device_id=device_id, first="2026-10-01")
    [row] = csv.DictReader(io.StringIO(result["content"], newline=""))
    assert row["start"] == "2026-10-25 02:30:00+02:00"
    assert row["end"] == "2026-10-25 02:30:00+01:00"
    assert row["net_minutes"] == "60"


def test_percentiles_end_with_the_tables() -> None:
    """After five years there are no lines, and without the sex there never are."""
    reference = GrowthReference(json.loads(DATA_PATH.read_text(encoding="utf-8")))
    born = {**CHILD_CONFIG, "birth_date": "2020-01-01"}
    assert (
        reference.curves(WEIGHT, ChildSettings.from_config(born), date(2026, 1, 1))
        == []
    )
    points = reference.curves(
        WEIGHT, ChildSettings.from_config({**born, "sex": "male"}), date(2026, 1, 1)
    )
    assert "2024-12-01" < points[-1]["day"] < "2025-02-01"
    assert reference.percentile(WEIGHT, "male", 3000, 20) is None
