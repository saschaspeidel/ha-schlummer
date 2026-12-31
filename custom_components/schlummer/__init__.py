"""Schlummer, a local sleep tracker for children."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from dataclasses import dataclass
from typing import Final

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryError, UnsupportedStorageVersionError
from homeassistant.helpers import (
    config_validation as cv,
    device_registry as dr,
    issue_registry as ir,
)
from homeassistant.helpers.typing import ConfigType

from .const import DOMAIN, ISSUE_REMOVED_CHILD, SUBENTRY_TYPE_CHILD
from .csv_import import ImportView
from .export import ExportView
from .frontend import (
    async_hide_page,
    async_load_card,
    async_serve_files,
    async_show_page,
)
from .growth import async_get_growth_reference
from .manager import ChildManager
from .notifications import MeasurementNotifier, TiredNotifier
from .runtime import async_get_runtime
from .services import async_setup_services
from .settings import ChildSettings
from .storage import ChildIndex, ChildStore, KnownChild
from .websocket_api import async_setup_websocket_api

CONFIG_SCHEMA: Final = cv.config_entry_only_config_schema(DOMAIN)
PLATFORMS: Final = [Platform.BINARY_SENSOR, Platform.BUTTON, Platform.SENSOR]


@dataclass(frozen=True, kw_only=True, slots=True)
class SchlummerData:
    """Runtime data of the config entry."""

    index: ChildIndex
    children: dict[str, ChildManager]


type SchlummerConfigEntry = ConfigEntry[SchlummerData]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register what exists only once, no matter how often the entry reloads."""
    async_setup_services(hass)
    async_setup_websocket_api(hass)
    await async_serve_files(hass)
    hass.http.register_view(ExportView())
    hass.http.register_view(ImportView())
    return True


async def async_setup_entry(hass: HomeAssistant, entry: SchlummerConfigEntry) -> bool:
    """Load the records of all children and register their devices."""
    try:
        entry.runtime_data = await _async_setup_children(hass, entry)
    except UnsupportedStorageVersionError as err:
        # Happens after a downgrade. The files are left untouched.
        raise ConfigEntryError(
            translation_domain=DOMAIN, translation_key="records_too_new"
        ) from err
    entry.async_on_unload(async_load_card(hass))
    await async_show_page(hass)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_reload_on_change))
    return True


async def _async_setup_children(
    hass: HomeAssistant, entry: SchlummerConfigEntry
) -> SchlummerData:
    """Load the children and start everything that runs in the background."""
    index = ChildIndex(hass)
    await index.async_load()
    runtime = await async_get_runtime(hass)
    growth_reference = await async_get_growth_reference(hass)

    device_registry = dr.async_get(hass)
    children: dict[str, ChildManager] = {}
    current: dict[str, KnownChild] = {}

    for subentry in entry.get_subentries_of_type(SUBENTRY_TYPE_CHILD):
        child_id = subentry.subentry_id
        children[child_id] = manager = ChildManager(
            hass,
            child_id,
            subentry.title,
            ChildSettings.from_config(subentry.data),
            growth_reference,
        )
        entry.async_on_unload(await manager.async_start(runtime))
        entry.async_on_unload(manager.sound.async_restore(runtime))
        current[child_id] = KnownChild(name=subentry.title, config=dict(subentry.data))
        device = device_registry.async_get_or_create(
            config_entry_id=entry.entry_id,
            config_subentry_id=child_id,
            entry_type=dr.DeviceEntryType.SERVICE,
            identifiers={(DOMAIN, child_id)},
            name=subentry.title,
        )
        for notifier in (TiredNotifier, MeasurementNotifier):
            entry.async_on_unload(
                notifier(hass, manager, runtime, device.id).async_start()
            )
        # The child may have been restored
        ir.async_delete_issue(hass, DOMAIN, removed_child_issue_id(child_id))

    removed = await _async_find_removed_children(hass, index, current)
    await index.async_replace(current | removed)
    runtime.async_keep(current)

    return SchlummerData(index=index, children=children)


async def async_unload_entry(hass: HomeAssistant, entry: SchlummerConfigEntry) -> bool:
    """Unload the config entry. Every change is on disk already."""
    if entry.disabled_by is not None:
        async_hide_page(hass)
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_entry(hass: HomeAssistant, entry: SchlummerConfigEntry) -> None:
    """Clean up after the integration was removed.

    The records stay on disk on purpose. Setting up the integration again offers
    to restore or to delete them.
    """
    async_hide_page(hass)
    await (await async_get_runtime(hass)).async_remove()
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
