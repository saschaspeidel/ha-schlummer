"""Fixtures for the Schlummer tests. All names and dates are made up."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from types import MappingProxyType
from typing import Any

import pytest
from pytest_homeassistant.common import MockConfigEntry

from homeassistant.config_entries import ConfigSubentry
from homeassistant.core import HomeAssistant

from custom_components.schlummer.const import DOMAIN, SUBENTRY_TYPE_CHILD

CHILD_CONFIG: dict[str, Any] = {
    "birth_date": "2026-03-01",
    "night_start": "19:00:00",
    "night_end": "07:00:00",
    "no_naps": False,
    "interruption_minutes": 5,
    "caregivers": [],
}


def make_child(child_id: str, name: str, **config: Any) -> ConfigSubentry:
    """Return a child subentry with a fixed ID."""
    return ConfigSubentry(
        data=MappingProxyType(CHILD_CONFIG | config),
        subentry_id=child_id,
        subentry_type=SUBENTRY_TYPE_CHILD,
        title=name,
        unique_id=None,
    )


@pytest.fixture
async def entry(hass: HomeAssistant) -> MockConfigEntry:
    """Set up the integration with two children."""
    entry = MockConfigEntry(domain=DOMAIN, title="Schlummer")
    entry.add_to_hass(hass)
    for child_id, name in (("child-a", "Kind A"), ("child-b", "Kind B")):
        hass.config_entries.async_add_subentry(entry, make_child(child_id, name))
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry
