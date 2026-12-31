"""Tests for entities, actions, the WebSocket API and diagnostics."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

import asyncio
from datetime import timedelta
import json
from pathlib import Path
from typing import Any

from freezegun.api import FrozenDateTimeFactory
import probatio
import pytest
from pytest_homeassistant.common import (
    MockConfigEntry,
    MockUser,
    async_fire_time_changed,
)
from pytest_homeassistant.typing import WebSocketGenerator

from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.util import dt as dt_util

from custom_components.schlummer.const import DOMAIN
from custom_components.schlummer.diagnostics import async_get_config_entry_diagnostics
from custom_components.schlummer.manager import ChildManager

CAREGIVERS = [
    {"id": "c1", "label": "Mama", "person_id": "person-1"},
    {"id": "c2", "label": "Oma", "person_id": None},
]


@pytest.fixture(autouse=True)
async def fixed_time(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    """Start on a December morning at 10:00 in Berlin."""
    await hass.config.async_set_time_zone("Europe/Berlin")
    freezer.move_to("2026-12-02 09:00:00+00:00")


@pytest.fixture
async def devices(
    hass: HomeAssistant, fixed_time: None, entry: MockConfigEntry
) -> dict[str, str]:
    """Return the device IDs by child. Child A has caregivers."""
    child = entry.subentries["child-a"]
    hass.config_entries.async_update_subentry(
        entry, child, data={**child.data, "caregivers": CAREGIVERS}
    )
    await hass.async_block_till_done()
    registry = dr.async_get(hass)
    return {
        str(device.config_subentry_id): device.id
        for device in dr.async_entries_for_config_entry(registry, entry.entry_id)
    }


@pytest.fixture
def manager(devices: dict[str, str], entry: MockConfigEntry) -> ChildManager:
    """Return the manager of child A."""
    child: ChildManager = entry.runtime_data.children["child-a"]
    return child


def state(hass: HomeAssistant, key: str, child_id: str = "child-a") -> Any:
    """Return the state of an entity by its key."""
    registry = er.async_get(hass)
    for platform in ("sensor", "binary_sensor", "button"):
        if entity_id := registry.async_get_entity_id(
            platform, DOMAIN, f"{child_id}_{key}"
        ):
            result = hass.states.get(entity_id)
            assert result is not None
            return result
    raise AssertionError(f"No entity for {key}")


async def press(hass: HomeAssistant, key: str, user_id: str | None = None) -> None:
    """Press a button of child A."""
    await hass.services.async_call(
        "button",
        "press",
        {"entity_id": state(hass, key).entity_id},
        blocking=True,
        context=Context(user_id=user_id),
    )


async def act(
    hass: HomeAssistant, name: str, device_id: str, **data: Any
) -> dict[str, Any]:
    """Call an action and return its response."""
    response = await hass.services.async_call(
        DOMAIN,
        name,
        {"device_id": device_id, **data},
        blocking=True,
        return_response=True,
    )
    assert isinstance(response, dict)
    return response


async def test_recording_with_the_buttons(
    hass: HomeAssistant, devices: dict[str, str], freezer: FrozenDateTimeFactory
) -> None:
    """The interruption is a single tap and does not end the sleep."""
    assert state(hass, "asleep").state == "off"
    assert state(hass, "state").state == "unknown"

    await press(hass, "fell_asleep")
    assert state(hass, "asleep").state == "on"
    assert state(hass, "state").state == "nap"
    assert state(hass, "since").state == "2026-12-02T09:00:00+00:00"
    assert state(hass, "next_sleep").state == "unknown"

    freezer.tick(timedelta(minutes=30))
    await press(hass, "interruption")
    assert state(hass, "asleep").state == "on"

    freezer.tick(timedelta(minutes=30))
    await press(hass, "got_up")
    assert state(hass, "asleep").state == "off"
    assert state(hass, "state").state == "awake"
    assert state(hass, "since").state == "2026-12-02T10:00:00+00:00"
    assert state(hass, "today_naps").state == "1"
    assert state(hass, "today_nap_sleep").state == "55"
    assert state(hass, "today_naps").attributes["last_reset"] == (
        "2026-12-02T00:00:00+01:00"
    )

    # Nine months old: 3 to 4 hours awake
    suggestion = state(hass, "next_sleep")
    assert suggestion.state == "2026-12-02T13:30:00+00:00"
    assert suggestion.attributes["sleep_type"] == "nap"
    assert suggestion.attributes["earliest"].isoformat() == "2026-12-02T13:00:00+00:00"

    # The other child is not affected
    assert state(hass, "state", "child-b").state == "unknown"


async def test_attributes_have_a_name(
    hass: HomeAssistant, devices: dict[str, str], freezer: FrozenDateTimeFactory
) -> None:
    """Every attribute of the forecasts has a text, also one added later."""
    folder = Path(__file__).parents[1] / "custom_components/schlummer/translations"
    texts = json.loads((folder / "en.json").read_text(encoding="utf-8"))
    common = {"device_class", "friendly_name"}

    def unnamed(key: str) -> set[str]:
        names = texts["entity"]["sensor"][key]["state_attributes"]
        attributes = state(hass, key).attributes
        assert len(attributes) > len(common)
        return set(attributes) - common - set(names)

    # A forecast needs some days to learn from
    for day in range(20, 31):
        await act(
            hass,
            "create_sleep",
            devices["child-a"],
            start=f"2026-11-{day}T10:00:00+01:00",
            end=f"2026-11-{day}T11:00:00+01:00",
        )
    await press(hass, "fell_asleep")
    assert not unnamed("wake_up")
    freezer.tick(timedelta(hours=1))
    await press(hass, "got_up")
    assert not unnamed("next_sleep")


async def enable_time_awake(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """Enable the sensor of child A that is off by default."""
    registry = er.async_get(hass)
    entity_id = registry.async_get_entity_id("sensor", DOMAIN, "child-a_today_awake")
    assert entity_id is not None
    assert hass.states.get(entity_id) is None
    registry.async_update_entity(entity_id, disabled_by=None)
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()


async def test_night_sensors(
    hass: HomeAssistant, entry: MockConfigEntry, devices: dict[str, str]
) -> None:
    """The example of the specification arrives at the sensors."""
    await enable_time_awake(hass, entry)
    await act(
        hass,
        "create_sleep",
        devices["child-a"],
        start="2026-12-01 20:00:00",
        end="2026-12-02 02:00:00",
        caregiver="oma",
        interruptions=[
            {"at": f"2026-12-01 {hour}:00:00", "duration": 5} for hour in (21, 22, 23)
        ],
    )
    assert state(hass, "last_night_sleep").state == "345"
    assert state(hass, "last_night_awake").state == "15"
    assert state(hass, "last_night_interruptions").state == "3"
    assert state(hass, "last_caregiver").state == "Oma"
    assert state(hass, "today_awake").state == "480"


async def test_time_awake_grows(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    devices: dict[str, str],
    freezer: FrozenDateTimeFactory,
) -> None:
    """The sensors follow the clock without a new record."""
    await enable_time_awake(hass, entry)
    await act(
        hass,
        "create_sleep",
        devices["child-a"],
        start="2026-12-01 19:00:00",
        end="2026-12-02 07:00:00",
    )
    assert state(hass, "today_awake").state == "180"
    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert state(hass, "today_awake").state == "182"


async def test_simultaneous_taps(
    hass: HomeAssistant, manager: ChildManager, freezer: FrozenDateTimeFactory
) -> None:
    """Two people who tap at the same time do not record anything twice."""
    first, second = await asyncio.gather(
        manager.async_start_sleep("user-1"), manager.async_start_sleep("user-2")
    )
    assert first == second
    assert first.created_by == "user-1"
    assert len(manager.records.sleeps) == 1

    freezer.tick(timedelta(minutes=10))
    await manager.async_add_interruption("user-1")
    freezer.tick(timedelta(seconds=4))
    await manager.async_add_interruption("user-2")
    assert len(manager.records.sleeps[0].interruptions) == 1
    freezer.tick(timedelta(seconds=2))
    await manager.async_add_interruption("user-2", timedelta(minutes=12))
    durations = [i.duration for i in manager.records.sleeps[0].interruptions]
    assert durations == [timedelta(minutes=5), timedelta(minutes=12)]

    # Both undo the interruption they see, the earlier one stays
    seen = manager.records.sleeps[0].interruptions[-1].interruption_id
    await asyncio.gather(
        manager.async_undo_interruption("user-1", seen),
        manager.async_undo_interruption("user-2", seen),
    )
    assert len(manager.records.sleeps[0].interruptions) == 1

    ended = await manager.async_end_sleep("user-1")
    freezer.tick(timedelta(seconds=3))
    assert await manager.async_end_sleep("user-2") == ended
    assert ended.changed_by == "user-1"


async def test_actions_while_awake(
    hass: HomeAssistant, devices: dict[str, str]
) -> None:
    """Without a running sleep there is nothing to interrupt or to end."""
    for name in ("add_interruption", "undo_interruption", "end_sleep"):
        with pytest.raises(ServiceValidationError) as error:
            await act(hass, name, devices["child-a"])
        assert error.value.translation_key == "not_sleeping"
    await act(hass, "start_sleep", devices["child-a"])
    with pytest.raises(ServiceValidationError) as error:
        await act(hass, "undo_interruption", devices["child-a"])
    assert error.value.translation_key == "no_interruption"


async def test_undo_last_interruption(
    hass: HomeAssistant, devices: dict[str, str], freezer: FrozenDateTimeFactory
) -> None:
    """Without an ID the last interruption is removed."""
    await act(hass, "start_sleep", devices["child-a"])
    freezer.tick(timedelta(minutes=5))
    sleep = await act(hass, "add_interruption", devices["child-a"], duration=7)
    assert sleep["interruptions"][0]["duration"] == 420
    sleep = await act(hass, "undo_interruption", devices["child-a"])
    assert sleep["interruptions"] == []


async def test_caregiver_follows_the_user(
    hass: HomeAssistant,
    manager: ChildManager,
    entity_registry: er.EntityRegistry,
    freezer: FrozenDateTimeFactory,
) -> None:
    """The linked person is preselected, and never blocks the start."""
    MockUser(id="user-1", is_owner=True).add_to_hass(hass)
    person = entity_registry.async_get_or_create("person", "person", "person-1")
    hass.states.async_set(person.entity_id, "home", {"user_id": "user-1"})

    await press(hass, "fell_asleep", "user-1")
    phase = manager.records.sleeps[-1]
    assert (phase.caregiver_label, phase.created_by) == ("Mama", "user-1")
    freezer.tick(timedelta(minutes=5))
    await press(hass, "got_up", "user-1")

    # Not linked, no user at all, explicitly somebody else or nobody
    for user_id, options, label in (
        ("user-2", {}, None),
        (None, {}, None),
        ("user-1", {"caregiver": "c2"}, "Oma"),
        ("user-1", {"caregiver": None}, None),
    ):
        freezer.tick(timedelta(minutes=5))
        phase = await manager.async_start_sleep(user_id, **options)
        assert phase.caregiver_label == label
        freezer.tick(timedelta(minutes=5))
        await manager.async_end_sleep(user_id)

    with pytest.raises(ServiceValidationError) as error:
        await manager.async_start_sleep("user-1", "Unknown")
    assert error.value.translation_key == "unknown_caregiver"


async def test_edit_sleep(
    hass: HomeAssistant, devices: dict[str, str], entry: MockConfigEntry
) -> None:
    """Every value can be changed and cleared, results follow at once."""
    device_id = devices["child-a"]
    sleep = await act(
        hass,
        "create_sleep",
        device_id,
        start="2026-12-02 08:00",
        end="2026-12-02 09:00",
    )
    assert (sleep["type"], sleep["revision"]) == ("nap", 1)

    changed = await act(
        hass,
        "update_sleep",
        device_id,
        sleep_id=sleep["id"],
        revision=1,
        start="2026-12-02 08:15",
        type="night",
        note="Note",
        location="car",
        caregiver="Oma",
        interruptions=[
            {"at": "2026-12-02 08:40", "duration": 3},
            {"id": "own", "at": "2026-12-02 08:20", "duration": 2.5},
        ],
    )
    assert changed["revision"] == 2
    assert changed["start"] == "2026-12-02T07:15:00+00:00"
    assert (changed["type"], changed["note"]) == ("night", "Note")
    assert (changed["location"], changed["caregiver_label"]) == ("car", "Oma")
    assert [item["duration"] for item in changed["interruptions"]] == [150, 180]
    assert changed["interruptions"][0]["id"] == "own"
    assert state(hass, "last_night_awake").state == "6"

    # A deleted caregiver stays in old entries, also when they are saved again
    child = entry.subentries["child-a"]
    hass.config_entries.async_update_subentry(
        entry, child, data={**child.data, "caregivers": []}
    )
    await hass.async_block_till_done()
    changed = await act(
        hass,
        "update_sleep",
        device_id,
        sleep_id=sleep["id"],
        caregiver="c2",
        note="",
        location="",
    )
    assert changed["caregiver_label"] == "Oma"
    assert (changed["note"], changed["location"]) == (None, None)

    # Saving without a change is not a new revision
    same = await act(hass, "update_sleep", device_id, sleep_id=sleep["id"])
    assert same == changed

    cleared = await act(
        hass, "update_sleep", device_id, sleep_id=sleep["id"], caregiver="", end=None
    )
    assert (cleared["caregiver_label"], cleared["end"]) == (None, None)
    assert state(hass, "asleep").state == "on"

    await act(hass, "delete_sleep", device_id, sleep_id=sleep["id"])
    assert state(hass, "state").state == "unknown"


async def test_rejected_changes(hass: HomeAssistant, devices: dict[str, str]) -> None:
    """A rejected change leaves the records as they were."""
    device_id = devices["child-a"]
    sleep = await act(
        hass,
        "create_sleep",
        device_id,
        start="2026-12-02 08:00",
        end="2026-12-02 09:00",
    )
    await act(hass, "update_sleep", device_id, sleep_id=sleep["id"], note="New")

    known = {"sleep_id": sleep["id"]}
    for name, data, key in (
        ("update_sleep", {**known, "revision": 1, "note": "Old"}, "conflict"),
        ("delete_sleep", {**known, "revision": 1}, "conflict"),
        ("update_sleep", {**known, "end": "2026-12-02 07:00"}, "end_before_start"),
        ("delete_sleep", {"sleep_id": "missing"}, "unknown_phase"),
        ("create_sleep", {"start": "2026-12-02 08:30"}, "overlap"),
        ("create_sleep", {"start": "2026-12-02 18:00"}, "time_in_future"),
    ):
        with pytest.raises(ServiceValidationError) as error:
            await act(hass, name, device_id, **data)
        assert error.value.translation_key == key
        assert str(error.value) != key  # The message is translated

    with pytest.raises(ServiceValidationError) as error:
        await act(hass, "start_sleep", "missing")
    assert error.value.translation_key == "unknown_child"
    with pytest.raises(probatio.Invalid):
        await act(hass, "add_interruption", device_id, duration=0)
    sleeps = (await act(hass, "update_sleep", device_id, **known))["note"]
    assert sleeps == "New"


async def test_two_clients_see_changes(
    hass: HomeAssistant,
    devices: dict[str, str],
    entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Every subscribed client gets a change without asking."""
    clients = [await hass_ws_client(hass), await hass_ws_client(hass)]
    for client in clients:
        await client.send_json_auto_id(
            {"type": "schlummer/subscribe", "device_id": devices["child-a"]}
        )
        assert (await client.receive_json())["success"]
        view = (await client.receive_json())["event"]
        assert view["name"] == "Kind A"
        assert view["current"] is None
        assert [day["day"] for day in view["days"]] == [
            f"2026-{day}" for day in ("11-26", "11-27", "11-28", "11-29", "11-30")
        ] + ["2026-12-01", "2026-12-02"]
        assert view["caregivers"] == [
            {"id": "c1", "label": "Mama"},
            {"id": "c2", "label": "Oma"},
        ]
        assert view["preselected_caregiver"] is None

    await press(hass, "fell_asleep")
    for client in clients:
        view = (await client.receive_json())["event"]
        assert view["current"]["start"] == "2026-12-02T09:00:00+00:00"
        assert view["sleeps"][0]["day"] == "2026-12-02"
        assert view["suggestion"] is None

    await act(hass, "delete_sleep", devices["child-a"], sleep_id=view["current"]["id"])
    await act(
        hass,
        "create_sleep",
        devices["child-a"],
        start="2026-12-01 19:00",
        end="2026-12-02 07:00",
    )
    await clients[0].receive_json()
    view = (await clients[0].receive_json())["event"]
    assert view["suggestion"]["type"] == "nap"
    assert view["last_night"]["net_sleep"] == 12 * 3600

    # A closed subscription does not leave a listener behind
    manager = entry.runtime_data.children["child-a"]
    before = len(manager._listeners)
    await clients[1].close()
    await hass.async_block_till_done()
    assert len(manager._listeners) == before - 1


async def test_history(
    hass: HomeAssistant, devices: dict[str, str], hass_ws_client: WebSocketGenerator
) -> None:
    """A period contains its days and every phase that touches them."""
    for start, end in (
        ("2026-11-10 19:00", "2026-11-11 07:00"),
        ("2026-11-12 10:00", "2026-11-12 11:00"),
    ):
        await act(hass, "create_sleep", devices["child-a"], start=start, end=end)
    client = await hass_ws_client(hass)

    async def history(first: str, last: str, device_id: str) -> dict[str, Any]:
        await client.send_json_auto_id(
            {
                "type": "schlummer/history",
                "device_id": device_id,
                "first": first,
                "last": last,
            }
        )
        message: dict[str, Any] = await client.receive_json()
        return message

    result = (await history("2026-11-10", "2026-11-11", devices["child-a"]))["result"]
    assert [day["night"] is None for day in result["days"]] == [True, False]
    assert [sleep["day"] for sleep in result["sleeps"]] == ["2026-11-11"]

    for arguments, code in (
        (("2026-11-11", "2026-11-10", devices["child-a"]), "invalid_format"),
        (("2020-01-01", "2026-11-10", devices["child-a"]), "invalid_format"),
        (("2026-11-10", "2026-11-11", "missing"), "not_found"),
    ):
        assert (await history(*arguments))["error"]["code"] == code


async def test_live_view_survives_reload(
    hass: HomeAssistant,
    devices: dict[str, str],
    entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """The view goes on after the settings changed or the child was removed."""
    client = await hass_ws_client(hass)

    async def next_view() -> dict[str, Any]:
        view: dict[str, Any] = (await client.receive_json())["event"]
        return view

    for device_id in ("missing", devices["child-a"]):
        await client.send_json_auto_id(
            {"type": "schlummer/subscribe", "device_id": device_id}
        )
        assert (await client.receive_json())["success"]
        assert (await next_view())["available"] is (device_id != "missing")

    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert await next_view() == {"available": False}
    assert (await next_view())["available"]

    # The view follows the new manager
    await press(hass, "fell_asleep")
    assert (await next_view())["current"]

    hass.config_entries.async_remove_subentry(entry, "child-a")
    await hass.async_block_till_done()
    assert await next_view() == {"available": False}


async def test_running_sleep_survives_reload(
    hass: HomeAssistant, devices: dict[str, str], entry: MockConfigEntry
) -> None:
    """The child still sleeps after a restart."""
    await press(hass, "fell_asleep")
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert state(hass, "asleep").state == "on"
    assert dt_util.parse_datetime(state(hass, "since").state) == dt_util.utcnow()


async def test_diagnostics_are_anonymous(
    hass: HomeAssistant, devices: dict[str, str], entry: MockConfigEntry
) -> None:
    """No name, date of birth, note or user ends up in the diagnostics."""
    await act(hass, "start_sleep", devices["child-a"], caregiver="Oma")
    sleep = await act(hass, "add_interruption", devices["child-a"])
    await act(
        hass,
        "update_sleep",
        devices["child-a"],
        sleep_id=sleep["id"],
        note="Secret",
    )
    result = await async_get_config_entry_diagnostics(hass, entry)
    text = json.dumps(result)
    for secret in ("Kind A", "Oma", "Mama", "2026-03-01", "Secret", "person-1"):
        assert secret not in text
    assert result["children"][0]["recent_phases"][0]["has_note"] is True
    assert result["children"][0]["age_in_months"] == 9
