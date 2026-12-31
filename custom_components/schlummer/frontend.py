"""Serves the card for the dashboards and the page in the sidebar."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from pathlib import Path
from typing import Final

from aiohttp import web

from homeassistant.components.frontend import (
    add_extra_js_url,
    async_remove_panel,
    remove_extra_js_url,
)
from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.components.panel_custom import async_register_panel
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.util.hass_dict import HassKey

from .const import DOMAIN, LOGGER

# Raise it with every change of the card, together with frontend/package.json.
# The card compares it with its own version to notice an outdated copy.
CARD_VERSION: Final = "1.7.0"

# The first part of the address must not be the one of the page, which would hide it
FILES_PATH: Final = Path(__file__).parent / "www"
FILES_URL: Final = "/schlummer_files"
CARD_URL: Final = f"{FILES_URL}/schlummer-card.js"
PAGE_FILE_URL: Final = f"{FILES_URL}/schlummer-page.js"
# The page is at /schlummer, the frontend of Home Assistant handles what follows
PAGE_PATH: Final = DOMAIN
DATA_HAS_PAGE: HassKey[bool] = HassKey(f"{DOMAIN}_has_page")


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


async def async_show_page(hass: HomeAssistant) -> None:
    """Add the page to the sidebar, unless it is there already.

    It stays during a reload, which follows every change of the settings. Otherwise,
    an open page would disappear.
    """
    if hass.data.get(DATA_HAS_PAGE):
        return
    try:
        await async_register_panel(
            hass,
            frontend_url_path=PAGE_PATH,
            webcomponent_name="schlummer-page",
            sidebar_title="Schlummer",
            sidebar_icon="mdi:sleep",
            module_url=f"{PAGE_FILE_URL}?v={CARD_VERSION}",
            # The header stays below the status bar of a phone while scrolling
            handle_safe_area=True,
        )
    except ValueError:
        # Recording sleep is more important than the page
        LOGGER.warning("Something else already uses the address /%s", PAGE_PATH)
        return
    hass.data[DATA_HAS_PAGE] = True


@callback
def async_hide_page(hass: HomeAssistant) -> None:
    """Remove the page from the sidebar."""
    if hass.data.pop(DATA_HAS_PAGE, False):
        async_remove_panel(hass, PAGE_PATH)
