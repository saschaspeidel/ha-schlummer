"""Binary sensors that tell if a child is asleep, or being put to bed."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from typing import Any, Final, override

from homeassistant.components.binary_sensor import (
    BinarySensorEntity,
    BinarySensorEntityDescription,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import SchlummerConfigEntry
from .entity import SchlummerEntity

PARALLEL_UPDATES: Final = 0

ASLEEP: Final = BinarySensorEntityDescription(key="asleep", translation_key="asleep")
SETTLING: Final = BinarySensorEntityDescription(
    key="settling", translation_key="settling"
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SchlummerConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the binary sensors of every child."""
    for child_id, manager in entry.runtime_data.children.items():
        async_add_entities(
            [SchlummerAsleep(manager, ASLEEP), SchlummerSettling(manager, SETTLING)],
            config_subentry_id=child_id,
        )


class SchlummerAsleep(SchlummerEntity, BinarySensorEntity):
    """On from falling asleep to getting up, also during an interruption."""

    @property
    @override
    def is_on(self) -> bool:
        """Return if a sleep phase is running."""
        return self._manager.overview.current is not None


class SchlummerSettling(SchlummerEntity, BinarySensorEntity):
    """On while somebody puts the child to bed. The child still counts as awake."""

    @property
    @override
    def is_on(self) -> bool:
        """Return if somebody puts the child to bed."""
        return self._manager.overview.settling is not None

    @property
    @override
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Return since when."""
        settling = self._manager.overview.settling
        return {"since": settling.since} if settling else None
