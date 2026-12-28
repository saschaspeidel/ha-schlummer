"""Repair flows of the Schlummer integration."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from types import MappingProxyType

import probatio

from homeassistant.components.repairs import RepairsFlow, RepairsFlowResult
from homeassistant.config_entries import ConfigSubentry
from homeassistant.core import HomeAssistant

from . import SchlummerConfigEntry
from .const import DOMAIN, SUBENTRY_TYPE_CHILD
from .storage import ChildStore


class RemovedChildRepairFlow(RepairsFlow):
    """Decide what happens to the records of a removed child."""

    def __init__(self, child_id: str) -> None:
        """Initialize the flow."""
        self._child_id = child_id

    def _get_entry(self) -> SchlummerConfigEntry | None:
        """Return the config entry if it is loaded and still knows the child."""
        entries: list[SchlummerConfigEntry] = (
            self.hass.config_entries.async_loaded_entries(DOMAIN)
        )
        if entries and self._child_id in entries[0].runtime_data.index.children:
            return entries[0]
        return None

    async def async_step_init(
        self, user_input: dict[str, str] | None = None
    ) -> RepairsFlowResult:
        """Offer to restore the child or to delete its records."""
        if (entry := self._get_entry()) is None:
            return self.async_abort(reason="not_available")
        child = entry.runtime_data.index.children[self._child_id]
        return self.async_show_menu(
            step_id="init",
            menu_options=["restore", "delete"],
            description_placeholders={"name": child.name},
        )

    async def async_step_restore(
        self, user_input: dict[str, str] | None = None
    ) -> RepairsFlowResult:
        """Add the child again, under the ID its records are stored with."""
        if (entry := self._get_entry()) is None:
            return self.async_abort(reason="not_available")
        if self._child_id not in entry.subentries:
            child = entry.runtime_data.index.children[self._child_id]
            # The update listener reloads the entry, which loads the records
            self.hass.config_entries.async_add_subentry(
                entry,
                ConfigSubentry(
                    data=MappingProxyType(child.config),
                    subentry_id=self._child_id,
                    subentry_type=SUBENTRY_TYPE_CHILD,
                    title=child.name,
                    unique_id=None,
                ),
            )
        return self.async_create_entry(title="", data={})

    async def async_step_delete(
        self, user_input: dict[str, str] | None = None
    ) -> RepairsFlowResult:
        """Delete the records for good, after a confirmation."""
        if (entry := self._get_entry()) is None:
            return self.async_abort(reason="not_available")
        # Never delete the records of a child that was restored in the meantime
        if self._child_id in entry.subentries:
            return self.async_abort(reason="not_available")
        index = entry.runtime_data.index
        if user_input is None:
            return self.async_show_form(
                step_id="delete",
                data_schema=probatio.Schema({}),
                description_placeholders={"name": index.children[self._child_id].name},
            )
        await ChildStore(self.hass, self._child_id).async_remove()
        await index.async_forget(self._child_id)
        return self.async_create_entry(title="", data={})


async def async_create_fix_flow(
    hass: HomeAssistant,
    issue_id: str,
    data: dict[str, str | int | float | None] | None,
) -> RepairsFlow:
    """Create the flow for a repair issue."""
    if data is None:
        raise ValueError(f"Issue {issue_id} has no data")
    return RemovedChildRepairFlow(str(data["child_id"]))
