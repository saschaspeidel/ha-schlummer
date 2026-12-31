"""Tests for the delivery of the card and the page."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

import json
from pathlib import Path

import pytest
from pytest_homeassistant.common import MockConfigEntry
from pytest_homeassistant.typing import ClientSessionGenerator

from homeassistant.components.frontend import (
    DATA_EXTRA_MODULE_URL,
    DATA_PANELS,
    async_register_built_in_panel,
)
from homeassistant.config_entries import ConfigEntryDisabler
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component

from custom_components.schlummer.const import DOMAIN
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


async def test_page_stays_during_a_reload(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_client_no_auth: ClientSessionGenerator,
) -> None:
    """An open page would disappear otherwise. It only leaves with the integration."""
    page = hass.data[DATA_PANELS]["schlummer"]
    assert page.sidebar_title == "Schlummer"
    assert not page.require_admin
    assert page.config is not None
    client = await hass_client_no_auth()
    url = page.config["_panel_custom"]["module_url"]
    assert page.config["_panel_custom"]["handle_safe_area"] is True
    assert (await client.get(url)).status == 200
    # The address of a child belongs to the frontend
    response = await client.get("/schlummer/some-child/history")
    assert "text/html" in response.headers["Content-Type"]

    await hass.config_entries.async_reload(entry.entry_id)
    assert hass.data[DATA_PANELS]["schlummer"] is page

    await hass.config_entries.async_set_disabled_by(
        entry.entry_id, ConfigEntryDisabler.USER
    )
    assert "schlummer" not in hass.data[DATA_PANELS]
    await hass.config_entries.async_set_disabled_by(entry.entry_id, None)
    assert "schlummer" in hass.data[DATA_PANELS]
    await hass.config_entries.async_remove(entry.entry_id)
    assert "schlummer" not in hass.data[DATA_PANELS]


async def test_address_of_the_page_is_taken(
    hass: HomeAssistant, caplog: pytest.LogCaptureFixture
) -> None:
    """Schlummer works without the page and leaves the other one alone."""
    assert await async_setup_component(hass, "frontend", {})
    async_register_built_in_panel(hass, "iframe", frontend_url_path="schlummer")
    entry = MockConfigEntry(domain=DOMAIN, title="Schlummer")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    assert "already uses the address /schlummer" in caplog.text
    await hass.config_entries.async_remove(entry.entry_id)
    assert hass.data[DATA_PANELS]["schlummer"].component_name == "iframe"
