"""Persistent storage, independent of the recorder and part of every backup."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

import asyncio
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any, Final, override

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .models import ChildRecords

# Raise the version for every change of the stored format and add the step that
# converts the previous version to MIGRATIONS. Never change an existing step.
STORAGE_VERSION: Final = 3

type MigrationStep = Callable[[dict[str, Any]], dict[str, Any]]


def _add_measurements(data: dict[str, Any]) -> dict[str, Any]:
    """Version 2 has weight and height next to the sleep phases."""
    return {**data, "measurements": []}


def _add_laid_down(data: dict[str, Any]) -> dict[str, Any]:
    """Version 3 knows when a child was put to bed."""
    return {
        **data,
        "sleeps": [{**phase, "laid_down": None} for phase in data["sleeps"]],
    }


# Old version -> function that converts its data to the next version
MIGRATIONS: Final[dict[int, MigrationStep]] = {
    1: _add_measurements,
    2: _add_laid_down,
}

INDEX_VERSION: Final = 1
INDEX_KEY: Final = f"{DOMAIN}.children"


class _RecordsStore(Store[dict[str, Any]]):
    """Store that converts older formats one version at a time."""

    @override
    async def _async_migrate_func(
        self,
        old_major_version: int,
        old_minor_version: int,
        old_data: dict[str, Any],
    ) -> dict[str, Any]:
        """Convert data of an older version to the current one."""
        for version in range(old_major_version, self.version):
            old_data = MIGRATIONS[version](old_data)
        return old_data


class ChildStore:
    """Records of one child, in a file of their own."""

    def __init__(self, hass: HomeAssistant, child_id: str) -> None:
        """Initialize the store. Nothing is read before async_load."""
        self._store = _RecordsStore(
            hass,
            STORAGE_VERSION,
            f"{DOMAIN}.child.{child_id}",
            private=True,
            atomic_writes=True,
        )
        self._lock = asyncio.Lock()
        self._records = ChildRecords()

    @property
    def records(self) -> ChildRecords:
        """Return the current records."""
        return self._records

    async def async_load(self) -> None:
        """Read the records from disk."""
        if (data := await self._store.async_load()) is not None:
            self._records = ChildRecords.from_dict(data)

    async def async_update(
        self, change: Callable[[ChildRecords], ChildRecords]
    ) -> ChildRecords:
        """Apply a change and write it to disk right away.

        Changes run one after another, each on the result of the previous one.
        If the change raises, neither the memory nor the file is touched.
        """
        async with self._lock:
            records = change(self._records)
            if records != self._records:
                await self._store.async_save(records.as_dict())
                self._records = records
            return records

    async def async_remove(self) -> None:
        """Delete the file for good."""
        async with self._lock:
            await self._store.async_remove()
            self._records = ChildRecords()


@dataclass(frozen=True, kw_only=True, slots=True)
class KnownChild:
    """Copy of the configuration of a child, enough to restore it."""

    name: str
    config: dict[str, Any]


class ChildIndex:
    """All children that have a file, including the removed ones.

    Home Assistant forgets a subentry as soon as it is removed. This index still
    knows it, so its records can be restored or deleted later.
    """

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the index. Nothing is read before async_load."""
        self._store: Store[dict[str, dict[str, Any]]] = Store(
            hass, INDEX_VERSION, INDEX_KEY, private=True, atomic_writes=True
        )
        self._children: dict[str, KnownChild] = {}

    @property
    def children(self) -> dict[str, KnownChild]:
        """Return a copy of the known children by their ID."""
        return dict(self._children)

    async def async_load(self) -> None:
        """Read the index from disk."""
        data = await self._store.async_load() or {}
        self._children = {
            child_id: KnownChild(name=child["name"], config=child["config"])
            for child_id, child in data.items()
        }

    async def async_replace(self, children: dict[str, KnownChild]) -> None:
        """Replace the index, writing it only if something changed."""
        if children == self._children:
            return
        self._children = dict(children)
        await self._store.async_save(
            {
                child_id: {"name": child.name, "config": child.config}
                for child_id, child in children.items()
            }
        )

    async def async_forget(self, child_id: str) -> None:
        """Remove one child from the index."""
        await self.async_replace(
            {
                known_id: child
                for known_id, child in self._children.items()
                if known_id != child_id
            }
        )
