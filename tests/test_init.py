"""Tests for setup, removal and the repair of removed children."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from copy import deepcopy
from typing import Any

import pytest
from pytest_homeassistant.common import MockConfigEntry

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import device_registry as dr, issue_registry as ir

from custom_components.schlummer import storage
from custom_components.schlummer.const import DOMAIN
from custom_components.schlummer.repairs import (
    RemovedChildRepairFlow,
    async_create_fix_flow,
)
from custom_components.schlummer.storage import ChildStore
from tests.conftest import make_child
from tests.test_storage import add_phase, make_phase

ISSUE_ID = "removed_child_child-a"
STORAGE_KEY = "schlummer.child.child-a"


async def remove_child_with_records(
    hass: HomeAssistant, entry: MockConfigEntry
) -> None:
    """Record a sleep for child A, then remove the child."""
    await entry.runtime_data.children["child-a"]._store.async_update(
        add_phase(make_phase())
    )
    hass.config_entries.async_remove_subentry(entry, "child-a")
    await hass.async_block_till_done()


async def create_flow(hass: HomeAssistant) -> RemovedChildRepairFlow:
    """Start the repair for child A."""
    flow = await async_create_fix_flow(hass, ISSUE_ID, {"child_id": "child-a"})
    assert isinstance(flow, RemovedChildRepairFlow)
    flow.hass = hass
    flow.flow_id = "test"
    flow.handler = DOMAIN
    return flow


async def test_every_child_is_a_device(
    hass: HomeAssistant, entry: MockConfigEntry, device_registry: dr.DeviceRegistry
) -> None:
    """Two children get two devices, each tied to its own subentry."""
    devices = dr.async_entries_for_config_entry(device_registry, entry.entry_id)
    assert {(d.name, d.config_subentry_id) for d in devices} == {
        ("Kind A", "child-a"),
        ("Kind B", "child-b"),
    }


async def test_children_do_not_share_records(
    hass: HomeAssistant, entry: MockConfigEntry
) -> None:
    """Records survive a reload and stay with their child."""
    await entry.runtime_data.children["child-a"]._store.async_update(
        add_phase(make_phase())
    )
    assert await hass.config_entries.async_reload(entry.entry_id)
    children = entry.runtime_data.children
    assert len(children["child-a"].records.sleeps) == 1
    assert children["child-b"].records.is_empty


async def test_rename_updates_device(
    hass: HomeAssistant, entry: MockConfigEntry, device_registry: dr.DeviceRegistry
) -> None:
    """The device follows the name of the child."""
    hass.config_entries.async_update_subentry(
        entry, entry.subentries["child-a"], title="Kind C"
    )
    await hass.async_block_till_done()
    devices = dr.async_entries_for_config_entry(device_registry, entry.entry_id)
    assert {device.name for device in devices} == {"Kind B", "Kind C"}


async def test_removed_child_without_records(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    device_registry: dr.DeviceRegistry,
    issue_registry: ir.IssueRegistry,
) -> None:
    """Without records there is nothing to ask."""
    hass.config_entries.async_remove_subentry(entry, "child-a")
    await hass.async_block_till_done()
    assert list(entry.runtime_data.children) == ["child-b"]
    assert list(entry.runtime_data.index.children) == ["child-b"]
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_ID) is None
    devices = dr.async_entries_for_config_entry(device_registry, entry.entry_id)
    assert [device.name for device in devices] == ["Kind B"]


async def test_restore_removed_child(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    entry: MockConfigEntry,
    issue_registry: ir.IssueRegistry,
) -> None:
    """The repair brings back the child with settings and records."""
    await remove_child_with_records(hass, entry)
    issue = issue_registry.async_get_issue(DOMAIN, ISSUE_ID)
    assert issue is not None
    assert issue.translation_placeholders == {"name": "Kind A"}

    flow = await create_flow(hass)
    result = await flow.async_step_init()
    assert result["type"] is FlowResultType.MENU
    result = await flow.async_step_restore()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()

    assert entry.subentries["child-a"].title == "Kind A"
    assert entry.subentries["child-a"].data["birth_date"] == "2026-03-01"
    assert len(entry.runtime_data.children["child-a"].records.sleeps) == 1
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_ID) is None

    # An outdated delete dialog in a second window must not do any harm
    result = await flow.async_step_delete({})
    assert result["type"] is FlowResultType.ABORT
    assert STORAGE_KEY in hass_storage


async def test_delete_removed_child(
    hass: HomeAssistant, hass_storage: dict[str, Any], entry: MockConfigEntry
) -> None:
    """Records are only deleted after the confirmation."""
    await remove_child_with_records(hass, entry)
    flow = await create_flow(hass)
    result = await flow.async_step_delete()
    assert result["type"] is FlowResultType.FORM
    assert STORAGE_KEY in hass_storage

    result = await flow.async_step_delete({})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert STORAGE_KEY not in hass_storage
    assert list(entry.runtime_data.index.children) == ["child-b"]

    for step in (flow.async_step_init, flow.async_step_restore, flow.async_step_delete):
        assert (await step())["type"] is FlowResultType.ABORT


async def test_records_survive_removing_the_integration(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    entry: MockConfigEntry,
    issue_registry: ir.IssueRegistry,
) -> None:
    """A new setup offers the records of the old one."""
    await entry.runtime_data.children["child-a"]._store.async_update(
        add_phase(make_phase())
    )
    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert STORAGE_KEY in hass_storage
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_ID) is None

    new_entry = MockConfigEntry(domain=DOMAIN, title="Schlummer")
    new_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(new_entry.entry_id)
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_ID) is not None


async def test_newer_records_are_not_touched(
    hass: HomeAssistant, hass_storage: dict[str, Any], monkeypatch: pytest.MonkeyPatch
) -> None:
    """After a downgrade the setup fails, without changing the file."""
    newer = storage.STORAGE_VERSION + 1
    with monkeypatch.context() as patch:
        patch.setattr(storage, "STORAGE_VERSION", newer)
        await ChildStore(hass, "child-a").async_update(add_phase(make_phase()))
    before = deepcopy(hass_storage[STORAGE_KEY])
    assert before["version"] == newer

    entry = MockConfigEntry(domain=DOMAIN)
    entry.add_to_hass(hass)
    hass.config_entries.async_add_subentry(entry, make_child("child-a", "Kind A"))
    assert not await hass.config_entries.async_setup(entry.entry_id)
    assert entry.state is ConfigEntryState.SETUP_ERROR
    assert entry.error_reason_translation_key == "records_too_new"
    assert hass_storage[STORAGE_KEY] == before


async def test_issue_without_data(hass: HomeAssistant) -> None:
    """An issue that this version did not create is refused."""
    with pytest.raises(ValueError, match="no data"):
        await async_create_fix_flow(hass, ISSUE_ID, None)
