"""Serves the bundled card and loads it into every dashboard."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from pathlib import Path
from typing import Final

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback

# Raise it with every change of the card, together with frontend/package.json.
# The card compares it with its own version to notice an outdated copy.
CARD_VERSION: Final = "1.5.0"

CARD_PATH: Final = Path(__file__).parent / "www" / "schlummer-card.js"
CARD_URL: Final = "/schlummer/schlummer-card.js"


async def async_serve_card(hass: HomeAssistant) -> None:
    """Make the file available. That lasts until Home Assistant stops."""
    # Without cache headers, the browser asks every time if the file has changed
    await hass.http.async_register_static_paths(
        [StaticPathConfig(CARD_URL, str(CARD_PATH), cache_headers=False)]
    )


@callback
def async_load_card(hass: HomeAssistant) -> CALLBACK_TYPE:
    """Load the card with every page. Returns a function that stops that.

    No dashboard resource is needed, so nothing stays behind after a removal.
    """
    url = f"{CARD_URL}?v={CARD_VERSION}"
    add_extra_js_url(hass, url)

    @callback
    def stop() -> None:
        remove_extra_js_url(hass, url)

    return stop
