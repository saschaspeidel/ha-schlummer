"""What has to survive a restart, but is not a record of a child."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from collections.abc import Iterable
from typing import Any, Final

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.singleton import singleton
from homeassistant.helpers.storage import Store

from .const import DOMAIN

RUNTIME_VERSION: Final = 1
RUNTIME_KEY: Final = f"{DOMAIN}.runtime"

# Changes in quick succession are written once. Home Assistant also writes them
# when it stops.
SAVE_DELAY: Final = 1


class RuntimeStore:
    """Small notes per child, such as the timer of the sound.

    They are kept apart from the records. Losing them would be a nuisance, but no
    loss of data.
    """

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the store."""
        self._store: Store[dict[str, dict[str, Any]]] = Store(
            hass, RUNTIME_VERSION, RUNTIME_KEY, private=True, atomic_writes=True
        )
        self._data: dict[str, dict[str, Any]] = {}

    async def async_load(self) -> None:
        """Read the notes from disk."""
        self._data = await self._store.async_load() or {}

    @callback
    def async_get(self, child_id: str, key: str) -> dict[str, Any] | None:
        """Return a note."""
        return self._data.get(child_id, {}).get(key)

    @callback
    def async_set(self, child_id: str, key: str, note: dict[str, Any] | None) -> None:
        """Replace or remove a note."""
        notes = self._data.setdefault(child_id, {})
        if notes.get(key) == note:
            return
        if note is None:
            del notes[key]
        else:
            notes[key] = note
        self._async_save()

    @callback
    def async_keep(self, child_ids: Iterable[str]) -> None:
        """Forget all other children."""
        kept = {key: self._data[key] for key in child_ids if key in self._data}
        if kept != self._data:
            self._data = kept
            self._async_save()

    @callback
    def _async_save(self) -> None:
        self._store.async_delay_save(lambda: self._data, SAVE_DELAY)

    async def async_remove(self) -> None:
        """Delete the file."""
        self._data = {}
        await self._store.async_remove()


@singleton(RUNTIME_KEY)
async def async_get_runtime(hass: HomeAssistant) -> RuntimeStore:
    """Return the only store. It outlives a reload, so no change is lost."""
    runtime = RuntimeStore(hass)
    await runtime.async_load()
    return runtime
