"""Serves the bundled card and loads it into every dashboard."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from pathlib import Path
from typing import Final

from aiohttp import web

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback

# Raise it with every change of the card, together with frontend/package.json.
# The card compares it with its own version to notice an outdated copy.
CARD_VERSION: Final = "1.5.0"

# The first part of the address must not be the one of the page, which would hide it
FILES_PATH: Final = Path(__file__).parent / "www"
FILES_URL: Final = "/schlummer_files"
CARD_URL: Final = f"{FILES_URL}/schlummer-card.js"


class OldCardView(HomeAssistantView):
    """Leads a cached dashboard from the old address of the card to the new one."""

    url = "/schlummer/schlummer-card.js"
    name = "schlummer:card"
    requires_auth = False

    async def get(self, _request: web.Request) -> web.Response:
        """Redirect. The browser then finds the other files next to the card."""
        raise web.HTTPFound(f"{CARD_URL}?v={CARD_VERSION}")


async def async_serve_files(hass: HomeAssistant) -> None:
    """Make the files available. That lasts until Home Assistant stops."""
    # Without cache headers, the browser asks every time if a file has changed
    await hass.http.async_register_static_paths(
        [StaticPathConfig(FILES_URL, str(FILES_PATH), cache_headers=False)]
    )
    hass.http.register_view(OldCardView())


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
