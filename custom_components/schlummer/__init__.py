"""Schlummer, a local sleep tracker for children."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from dataclasses import dataclass

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import (
    ConfigEntryError,
    UnsupportedStorageVersionError,
)
from homeassistant.helpers import device_registry as dr, issue_registry as ir

from .const import DOMAIN, ISSUE_REMOVED_CHILD, SUBENTRY_TYPE_CHILD
from .storage import ChildIndex, ChildStore, KnownChild


@dataclass(frozen=True, kw_only=True, slots=True)
class SchlummerData:
    """Runtime data of the config entry."""

    index: ChildIndex
    stores: dict[str, ChildStore]


type SchlummerConfigEntry = ConfigEntry[SchlummerData]


async def async_setup_entry(hass: HomeAssistant, entry: SchlummerConfigEntry) -> bool:
    """Load the records of all children and register their devices."""
    try:
        return await _async_setup_children(hass, entry)
    except UnsupportedStorageVersionError as err:
        # Happens after a downgrade. The files are left untouched.
        raise ConfigEntryError(
            translation_domain=DOMAIN, translation_key="records_too_new"
        ) from err


async def _async_setup_children(
    hass: HomeAssistant, entry: SchlummerConfigEntry
) -> bool:
    """Do the actual setup."""
    index = ChildIndex(hass)
    await index.async_load()

    device_registry = dr.async_get(hass)
    stores: dict[str, ChildStore] = {}
    current: dict[str, KnownChild] = {}

    for subentry in entry.get_subentries_of_type(SUBENTRY_TYPE_CHILD):
        child_id = subentry.subentry_id
        stores[child_id] = store = ChildStore(hass, child_id)
        await store.async_load()
        current[child_id] = KnownChild(name=subentry.title, config=dict(subentry.data))
        device_registry.async_get_or_create(
            config_entry_id=entry.entry_id,
            config_subentry_id=child_id,
            entry_type=dr.DeviceEntryType.SERVICE,
            identifiers={(DOMAIN, child_id)},
            name=subentry.title,
        )
        # The child may have been restored
        ir.async_delete_issue(hass, DOMAIN, removed_child_issue_id(child_id))

    removed = await _async_find_removed_children(hass, index, current)
    await index.async_replace(current | removed)

    entry.runtime_data = SchlummerData(index=index, stores=stores)
    entry.async_on_unload(entry.add_update_listener(_async_reload_on_change))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: SchlummerConfigEntry) -> bool:
    """Unload the config entry. Every change is on disk already."""
    return True


async def async_remove_entry(hass: HomeAssistant, entry: SchlummerConfigEntry) -> None:
    """Clean up after the integration was removed.

    The records stay on disk on purpose. Setting up the integration again offers
    to restore or to delete them.
    """
    index = ChildIndex(hass)
    await index.async_load()
    for child_id in index.children:
        ir.async_delete_issue(hass, DOMAIN, removed_child_issue_id(child_id))


def removed_child_issue_id(child_id: str) -> str:
    """Return the ID of the repair issue for a removed child."""
    return f"{ISSUE_REMOVED_CHILD}_{child_id}"


async def _async_find_removed_children(
    hass: HomeAssistant, index: ChildIndex, current: dict[str, KnownChild]
) -> dict[str, KnownChild]:
    """Return the removed children that still have records.

    Records are never deleted without a confirmation, a repair issue asks for it.
    A child without any records is dropped silently, there is nothing to lose.
    """
    removed: dict[str, KnownChild] = {}
    for child_id, child in index.children.items():
        if child_id in current:
            continue
        store = ChildStore(hass, child_id)
        await store.async_load()
        if store.records.is_empty:
            await store.async_remove()
            continue
        removed[child_id] = child
        ir.async_create_issue(
            hass,
            DOMAIN,
            removed_child_issue_id(child_id),
            data={"child_id": child_id},
            is_fixable=True,
            severity=ir.IssueSeverity.WARNING,
            translation_key=ISSUE_REMOVED_CHILD,
            translation_placeholders={"name": child.name},
        )
    return removed


async def _async_reload_on_change(
    hass: HomeAssistant, entry: SchlummerConfigEntry
) -> None:
    """Reload after a child was added, changed or removed."""
    hass.config_entries.async_schedule_reload(entry.entry_id)
