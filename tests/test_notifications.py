"""Tests for the message that a child gets tired."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from datetime import timedelta
import sys
from types import SimpleNamespace
from typing import Any

from freezegun.api import FrozenDateTimeFactory
import pytest
from pytest_homeassistant.common import (
    MockConfigEntry,
    async_capture_events,
    async_fire_time_changed,
    async_mock_service,
)

from homeassistant.core import Context, HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from custom_components.schlummer.const import EVENT_TIRED
from custom_components.schlummer.manager import ChildManager

BUTTON_EVENT = "mobile_app_notification_action"


@pytest.fixture
async def phone(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, entry: MockConfigEntry
) -> list[ServiceCall]:
    """Register a phone with the companion app and another recipient.

    The child is nine months old. Its next sleep is due after 210 minutes.
    """
    await hass.config.async_set_time_zone("Europe/Berlin")
    hass.config.language = "de"
    freezer.move_to("2026-12-02 07:00:00+00:00")
    app = MockConfigEntry(domain="mobile_app", data={"webhook_id": "hook"})
    app.add_to_hass(hass)
    entity = er.async_get(hass).async_get_or_create(
        "notify", "mobile_app", "phone", config_entry=app
    )
    await configure(hass, entry, recipients=[entity.id, "notify.mail"])
    manager: ChildManager = entry.runtime_data.children["child-a"]
    await manager.async_create_phase(
        None,
        start=dt_util.utcnow() - timedelta(hours=11),
        end=dt_util.utcnow() - timedelta(hours=1),
    )
    return async_mock_service(hass, "notify", "mobile_app_phone")


@pytest.fixture(autouse=True)
def app_service(monkeypatch: pytest.MonkeyPatch) -> None:
    """Replace the integration of the companion app, which needs many packages."""
    util = SimpleNamespace(get_notify_service=lambda _hass, _hook: "mobile_app_phone")
    package = "homeassistant.components.mobile_app"
    monkeypatch.setitem(sys.modules, package, SimpleNamespace(util=util, __path__=[]))
    monkeypatch.setitem(sys.modules, f"{package}.util", util)


async def configure(
    hass: HomeAssistant, entry: MockConfigEntry, **changes: Any
) -> None:
    """Change the settings of the notifications of child A."""
    child = entry.subentries["child-a"]
    settings = {"enabled": True, "lead_minutes": 15, **changes}
    hass.config_entries.async_update_subentry(
        entry,
        child,
        data={**child.data, **{f"notify_{k}": v for k, v in settings.items()}},
    )
    await hass.async_block_till_done()


async def go_to(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, local_time: str
) -> None:
    """Continue at a time of the same day in Berlin."""
    freezer.move_to(f"2026-12-02 {local_time}:01+01:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_one_message_that_disappears(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    phone: list[ServiceCall],
) -> None:
    """The message comes 15 minutes early, once, and only until the child sleeps."""
    mail = async_mock_service(hass, "notify", "send_message")
    events = async_capture_events(hass, EVENT_TIRED)
    manager = entry.runtime_data.children["child-a"]
    suggested = dt_util.as_local(manager.overview.suggestion.suggested)
    assert suggested.strftime("%H:%M") == "10:30"

    await go_to(hass, freezer, "10:14")
    assert not phone
    await go_to(hass, freezer, "10:15")
    await go_to(hass, freezer, "10:16")
    assert len(phone) == len(mail) == len(events) == 1
    assert phone[0].data["title"] == "Kind A wird langsam müde"
    assert phone[0].data["message"] == "Nickerchen gegen 10:30 empfohlen"
    assert phone[0].data["data"]["actions"][0]["title"] == "Eingeschlafen"
    assert mail[0].data["message"] == (
        "Kind A wird langsam müde. Nickerchen gegen 10:30 empfohlen"
    )
    assert events[0].data["type"] == "nap"
    assert events[0].data["device_id"]

    # A correction of the last sleep is no reason for a second message
    phase = manager.records.sleeps[-1]
    await manager.async_update_phase(
        None, phase.phase_id, end=phase.end + timedelta(minutes=5)
    )
    # Neither is a restart
    await hass.config_entries.async_reload(entry.entry_id)
    await go_to(hass, freezer, "10:25")
    assert len(phone) == len(mail) == len(events) == 1

    await entry.runtime_data.children["child-a"].async_start_sleep(None)
    await hass.async_block_till_done()
    assert phone[1].data["message"] == "clear_notification"
    assert phone[1].data["data"]["tag"] == phone[0].data["data"]["tag"]
    # Nothing can be removed from other recipients
    assert len(mail) == 1


async def test_button_starts_the_sleep_once(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    phone: list[ServiceCall],
) -> None:
    """The button works in the name of its user, but not after the message is gone."""
    await go_to(hass, freezer, "10:15")
    action = phone[0].data["data"]["actions"][0]["action"]
    manager = entry.runtime_data.children["child-a"]

    hass.bus.async_fire(BUTTON_EVENT, {"action": "something_else"})
    await hass.async_block_till_done()
    assert manager.overview.current is None

    hass.bus.async_fire(BUTTON_EVENT, {"action": action}, context=Context(user_id="u"))
    await hass.async_block_till_done()
    assert manager.overview.current.created_by == "u"

    await go_to(hass, freezer, "11:30")
    await manager.async_end_sleep(None)
    hass.bus.async_fire(BUTTON_EVENT, {"action": action})
    await hass.async_block_till_done()
    assert manager.overview.current is None


async def test_quiet_hours(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    phone: list[ServiceCall],
) -> None:
    """The message waits for the end of the quiet hours, the event does not."""
    events = async_capture_events(hass, EVENT_TIRED)
    await configure(hass, entry, quiet_start="22:00:00", quiet_end="10:20:00")
    await go_to(hass, freezer, "10:15")
    assert (len(phone), len(events)) == (0, 1)
    await go_to(hass, freezer, "10:20")
    assert (len(phone), len(events)) == (1, 1)


async def test_turned_off(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    phone: list[ServiceCall],
) -> None:
    """Automations get the event without any message."""
    events = async_capture_events(hass, EVENT_TIRED)
    await configure(hass, entry, enabled=False)
    await go_to(hass, freezer, "10:15")
    assert (len(phone), len(events)) == (0, 1)


async def test_failure_does_not_stop_the_others(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    phone: list[ServiceCall],
) -> None:
    """A recipient that is gone or broken is skipped."""
    async_mock_service(
        hass, "notify", "send_message", raise_exception=HomeAssistantError("Offline")
    )
    recipients = entry.subentries["child-a"].data["notify_recipients"]
    await configure(hass, entry, recipients=["f" * 32, "notify.mail", recipients[0]])
    await go_to(hass, freezer, "10:15")
    assert len(phone) == 1
