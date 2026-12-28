"""Base class of all entities of a child."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from typing import override

from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import Entity, EntityDescription

from .const import DOMAIN
from .manager import ChildManager


class SchlummerEntity(Entity):
    """Entity on the device of a child, updated by its manager."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, manager: ChildManager, description: EntityDescription) -> None:
        """Initialize the entity."""
        self.entity_description = description
        self._manager = manager
        self._attr_unique_id = f"{manager.child_id}_{description.key}"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, manager.child_id)})

    @override
    async def async_added_to_hass(self) -> None:
        """Follow the updates of the manager."""
        await super().async_added_to_hass()
        self.async_on_remove(
            self._manager.async_add_listener(self.async_write_ha_state)
        )
