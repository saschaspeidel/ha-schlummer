"""Tests for the delivery of the card."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

import json
from pathlib import Path

from pytest_homeassistant.common import MockConfigEntry
from pytest_homeassistant.typing import ClientSessionGenerator

from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
from homeassistant.core import HomeAssistant

from custom_components.schlummer.frontend import (
    CARD_URL,
    CARD_VERSION,
    FILES_PATH,
    FILES_URL,
)


async def test_card_is_served_and_loaded(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_client_no_auth: ClientSessionGenerator,
) -> None:
    """The card is loaded as long as the integration is set up."""
    urls = hass.data[DATA_EXTRA_MODULE_URL].urls
    assert f"{CARD_URL}?v={CARD_VERSION}" in urls

    client = await hass_client_no_auth()
    response = await client.get(CARD_URL)
    assert response.status == 200
    assert "javascript" in response.headers["Content-Type"]

    # A cached dashboard still asks for the old address
    response = await client.get("/schlummer/schlummer-card.js?v=1.4.0")
    assert response.status == 200
    assert response.url.path == CARD_URL

    # The card loads the other files on its own
    for file in FILES_PATH.glob("*.js"):
        response = await client.get(f"{FILES_URL}/{file.name}")
        assert response.status == 200

    await hass.config_entries.async_unload(entry.entry_id)
    assert not any(CARD_URL in url for url in hass.data[DATA_EXTRA_MODULE_URL].urls)


def test_card_has_the_expected_version() -> None:
    """Otherwise, every card would claim to be outdated."""
    package = Path(__file__).parents[1] / "frontend" / "package.json"
    assert json.loads(package.read_text())["version"] == CARD_VERSION
    assert f'"{CARD_VERSION}"' in (FILES_PATH / "schlummer-card.js").read_text(
        encoding="utf-8"
    )
