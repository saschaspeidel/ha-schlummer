"""Buttons to record sleep."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Final, override

from homeassistant.components.button import ButtonEntity, ButtonEntityDescription
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import SchlummerConfigEntry
from .entity import SchlummerEntity
from .manager import ChildManager
from .models import SleepPhase

PARALLEL_UPDATES: Final = 0


@dataclass(frozen=True, kw_only=True)
class SchlummerButtonDescription(ButtonEntityDescription):
    """Describes a button."""

    # Gets the ID of the user who pressed the button
    press: Callable[[ChildManager, str | None], Awaitable[SleepPhase | None]]


BUTTONS: Final = (
    SchlummerButtonDescription(
        key="lay_down",
        translation_key="lay_down",
        press=lambda manager, user_id: manager.async_lay_down(user_id),
    ),
    SchlummerButtonDescription(
        key="cancel_settling",
        translation_key="cancel_settling",
        press=lambda manager, _user_id: manager.async_cancel_settling(),
    ),
    SchlummerButtonDescription(
        key="fell_asleep",
        translation_key="fell_asleep",
        press=lambda manager, user_id: manager.async_start_sleep(user_id),
    ),
    SchlummerButtonDescription(
        key="interruption",
        translation_key="interruption",
        press=lambda manager, user_id: manager.async_add_interruption(user_id),
    ),
    SchlummerButtonDescription(
        key="got_up",
        translation_key="got_up",
        press=lambda manager, user_id: manager.async_end_sleep(user_id),
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SchlummerConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the buttons of every child."""
    for child_id, manager in entry.runtime_data.children.items():
        async_add_entities(
            (SchlummerButton(manager, description) for description in BUTTONS),
            config_subentry_id=child_id,
        )


class SchlummerButton(SchlummerEntity, ButtonEntity):
    """Records what just happened."""

    entity_description: SchlummerButtonDescription

    @override
    async def async_press(self) -> None:
        """Record it in the name of the user who pressed the button."""
        user_id = self._context.user_id if self._context else None
        await self.entity_description.press(self._manager, user_id)
