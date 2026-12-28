"""Tells the caregivers in time that a child gets tired."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from typing import Any, Final

from homeassistant.components.notify import (
    ATTR_DATA,
    ATTR_MESSAGE,
    ATTR_TITLE,
    DOMAIN as NOTIFY_DOMAIN,
    SERVICE_SEND_MESSAGE,
    NotifyEntityFeature,
)
from homeassistant.const import (
    ATTR_DEVICE_ID,
    ATTR_ENTITY_ID,
    ATTR_SUPPORTED_FEATURES,
    CONF_WEBHOOK_ID,
)
from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.translation import async_get_translations
from homeassistant.util import dt as dt_util

from .const import DOMAIN, EVENT_TIRED, LOGGER
from .logic import Suggestion
from .manager import ChildManager
from .runtime import RuntimeStore

MOBILE_APP: Final = "mobile_app"
# Fired by the companion app when somebody taps a button in a notification
EVENT_NOTIFICATION_ACTION: Final = "mobile_app_notification_action"
# Message that makes the companion app remove a notification
CLEAR_NOTIFICATION: Final = "clear_notification"

NOTE_KEY: Final = "tired"
# Keys of the note. All hold the ID of the sleep phase before the suggestion,
# because that stays the same when somebody corrects its times.
ANNOUNCED: Final = "announced"
SENT: Final = "sent"
VISIBLE: Final = "visible"


class TiredNotifier:
    """Sends at most one message per suggestion, and takes it back."""

    def __init__(
        self,
        hass: HomeAssistant,
        manager: ChildManager,
        runtime: RuntimeStore,
        device_id: str,
    ) -> None:
        """Initialize the notifier."""
        self.hass = hass
        self._manager = manager
        self._runtime = runtime
        self._device_id = device_id
        self._settings = manager.settings.notifications
        self._tag = f"{DOMAIN}_{manager.child_id}"

    @callback
    def async_start(self) -> CALLBACK_TYPE:
        """Follow the suggestions. Returns a function that stops that."""
        unsubscribers = (
            self._manager.async_add_listener(self._async_check),
            self.hass.bus.async_listen(EVENT_NOTIFICATION_ACTION, self._handle_action),
        )

        @callback
        def stop() -> None:
            for unsubscribe in unsubscribers:
                unsubscribe()

        return stop

    @callback
    def _async_check(self) -> None:
        """Run after every change and once a minute."""
        suggestion = self._manager.overview.suggestion
        sleeps = self._manager.records.sleeps
        previous = sleeps[-1].phase_id if sleeps else None
        note = self._runtime.async_get(self._manager.child_id, NOTE_KEY) or {}
        updated = dict(note)

        visible = note.get(VISIBLE)
        if visible is not None and (suggestion is None or visible != previous):
            updated[VISIBLE] = None
            self.hass.async_create_task(self._async_send(CLEAR_NOTIFICATION))

        if suggestion is not None and self._is_due(suggestion):
            if note.get(ANNOUNCED) != previous:
                updated[ANNOUNCED] = previous
                self._async_fire_event(suggestion)
            if note.get(SENT) != previous and self._may_send():
                updated |= {SENT: previous, VISIBLE: previous}
                self.hass.async_create_task(self._async_notify(suggestion, previous))

        if updated != note:
            self._runtime.async_set(self._manager.child_id, NOTE_KEY, updated)

    def _is_due(self, suggestion: Suggestion) -> bool:
        """Return if it is time for the message, and not too late for it."""
        start = suggestion.suggested - self._settings.lead
        return start <= dt_util.utcnow() <= suggestion.latest

    def _may_send(self) -> bool:
        """Return if somebody wants a message now."""
        return (
            self._settings.enabled
            and bool(self._settings.recipients)
            and not self._settings.is_quiet(dt_util.now().time())
        )

    @callback
    def _async_fire_event(self, suggestion: Suggestion) -> None:
        """Tell automations, regardless of recipients and quiet hours."""
        self.hass.bus.async_fire(
            EVENT_TIRED,
            {
                ATTR_DEVICE_ID: self._device_id,
                "name": self._manager.name,
                "type": suggestion.sleep_type.value,
                "earliest": suggestion.earliest.isoformat(),
                "suggested": suggestion.suggested.isoformat(),
                "latest": suggestion.latest.isoformat(),
            },
        )

    async def _async_notify(self, suggestion: Suggestion, previous: str | None) -> None:
        """Send the message to all recipients."""
        prefix = f"component.{DOMAIN}.common."
        texts = await async_get_translations(
            self.hass, self.hass.config.language, "common", {DOMAIN}
        )
        time = dt_util.as_local(suggestion.suggested).strftime("%H:%M")
        await self._async_send(
            texts[f"{prefix}suggested_{suggestion.sleep_type.value}"].format(time=time),
            texts[f"{prefix}tired"].format(name=self._manager.name),
            {
                "actions": [
                    {
                        "action": self._action(previous),
                        "title": texts[f"{prefix}fell_asleep"],
                    }
                ],
            },
        )

    def _action(self, previous: str | None) -> str:
        """Return the ID of the button, which is only valid for one message."""
        return f"{DOMAIN}_fell_asleep_{self._manager.child_id}_{previous}"

    async def _handle_action(self, event: Event[dict[str, Any]]) -> None:
        """Start the sleep in the name of the user of the phone."""
        note = self._runtime.async_get(self._manager.child_id, NOTE_KEY) or {}
        visible = note.get(VISIBLE)
        if visible is not None and event.data.get("action") == self._action(visible):
            await self._manager.async_start_sleep(event.context.user_id)

    async def _async_send(
        self, message: str, title: str | None = None, data: dict[str, Any] | None = None
    ) -> None:
        """Send something to every recipient. One failure does not stop the others."""
        for recipient in self._settings.recipients:
            entity_id = er.async_resolve_entity_id(er.async_get(self.hass), recipient)
            if entity_id is None:
                LOGGER.warning("A recipient of the notifications no longer exists")
                continue
            try:
                await self._async_send_to(entity_id, message, title, data or {})
            except Exception as err:
                # Every integration can raise errors of its own here
                LOGGER.warning("Notification to %s failed: %s", entity_id, err)

    async def _async_send_to(
        self, entity_id: str, message: str, title: str | None, data: dict[str, Any]
    ) -> None:
        """Send something to one recipient."""
        if (service := self._async_app_service(entity_id)) is not None:
            content: dict[str, Any] = {
                ATTR_MESSAGE: message,
                ATTR_DATA: {"tag": self._tag, **data},
            }
            if title is not None:
                content[ATTR_TITLE] = title
            await self.hass.services.async_call(
                NOTIFY_DOMAIN, service, content, blocking=True
            )
            return

        # Other recipients know neither buttons nor how to remove a message
        if title is None:
            return
        state = self.hass.states.get(entity_id)
        features = state.attributes.get(ATTR_SUPPORTED_FEATURES, 0) if state else 0
        content = {ATTR_ENTITY_ID: entity_id}
        if features & NotifyEntityFeature.TITLE:
            content |= {ATTR_TITLE: title, ATTR_MESSAGE: message}
        else:
            content[ATTR_MESSAGE] = f"{title}. {message}"
        await self.hass.services.async_call(
            NOTIFY_DOMAIN, SERVICE_SEND_MESSAGE, content, blocking=True
        )

    @callback
    def _async_app_service(self, entity_id: str) -> str | None:
        """Return the action of the companion app behind a notify entity.

        The entity itself supports neither buttons nor removing a message.
        """
        entity = er.async_get(self.hass).async_get(entity_id)
        if entity is None or entity.platform != MOBILE_APP:
            return None
        entry = self.hass.config_entries.async_get_entry(entity.config_entry_id or "")
        if entry is None or CONF_WEBHOOK_ID not in entry.data:
            return None
        # Not every installation has the companion app
        from homeassistant.components.mobile_app.util import (  # noqa: PLC0415
            get_notify_service,
        )

        return get_notify_service(self.hass, entry.data[CONF_WEBHOOK_ID])
