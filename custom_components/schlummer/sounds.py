"""Plays a sound to fall asleep to, with a timer and a limited volume."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

import asyncio
from collections.abc import Callable
from dataclasses import dataclass, replace
from datetime import datetime, timedelta
from typing import Any, Final, Self, TypedDict

from homeassistant.components.light import (
    DOMAIN as LIGHT_DOMAIN,
    LightService,
    LightServiceArgument,
)
from homeassistant.components.media_player import (
    DOMAIN as PLAYER_DOMAIN,
    MediaPlayerEntityFeature as Feature,
    MediaPlayerEntityStateAttribute,
    MediaPlayerService,
    MediaPlayerServiceArgument,
    MediaPlayerState,
    RepeatMode,
)
from homeassistant.const import (
    ATTR_ENTITY_ID,
    ATTR_SUPPORTED_FEATURES,
    STATE_ON,
    STATE_UNAVAILABLE,
    STATE_UNKNOWN,
)
from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import (
    async_track_point_in_utc_time,
    async_track_state_change_event,
)
from homeassistant.util import dt as dt_util

from .const import DOMAIN, LOGGER
from .runtime import RuntimeStore
from .settings import SoundSettings

NOTE_KEY: Final = "sound"

SILENT_STATES: Final = frozenset(
    {
        MediaPlayerState.OFF,
        MediaPlayerState.IDLE,
        MediaPlayerState.PAUSED,
    }
)
UNREACHABLE_STATES: Final = frozenset({STATE_UNAVAILABLE, STATE_UNKNOWN})

# Time a player gets to turn on or to stop
REACTION_TIME: Final = 10
# A player that does not stop gets this many attempts, with a pause in between
STOP_ATTEMPTS: Final = 5
STOP_PAUSE: Final = timedelta(minutes=1)
# A player that repeats a file may be idle for a moment in between
REPEAT_GAP: Final = timedelta(seconds=15)
# Sound that plays until the child gets up ends anyway, if nobody records that
WAKE_LIMIT: Final = timedelta(hours=16)
FADE_STEP: Final = timedelta(seconds=5)
# Players round the volume to steps of their own
VOLUME_TOLERANCE: Final = 0.011


class SoundError(HomeAssistantError):
    """The sound cannot be played. The key names the translated reason."""

    def __init__(self, key: str) -> None:
        """Initialize the error."""
        super().__init__(translation_domain=DOMAIN, translation_key=key)
        self.key = key


@dataclass(frozen=True, kw_only=True, slots=True)
class SoundSession:
    """A sound that is playing, and what to restore afterwards."""

    player: str
    ends_at: datetime
    fade: timedelta
    volume: float
    volume_max: float
    previous_volume: float | None
    previous_repeat: str | None
    # Somebody chose this timer, so falling asleep does not change it
    is_chosen: bool = False
    # Ends when the child gets up
    until_wake: bool = False

    def as_dict(self) -> dict[str, Any]:
        """Return the session for the storage."""
        return {
            "player": self.player,
            "ends_at": self.ends_at.isoformat(),
            "fade": self.fade.total_seconds(),
            "volume": self.volume,
            "volume_max": self.volume_max,
            "previous_volume": self.previous_volume,
            "previous_repeat": self.previous_repeat,
            "is_chosen": self.is_chosen,
            "until_wake": self.until_wake,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Self:
        """Create a session from the storage."""
        return cls(
            **{
                **data,
                "ends_at": datetime.fromisoformat(data["ends_at"]),
                "fade": timedelta(seconds=data["fade"]),
            }
        )


class _Timer(TypedDict):
    """The values of a session that a new timer replaces."""

    ends_at: datetime
    fade: timedelta
    is_chosen: bool
    until_wake: bool


class SoundPlayer:
    """Controls the sound of one child.

    Recording sleep never waits for this class, and no error gets that far.
    """

    def __init__(
        self,
        hass: HomeAssistant,
        child_id: str,
        settings: SoundSettings | None,
        *,
        is_night: Callable[[], bool],
        on_change: Callable[[], None],
    ) -> None:
        """Initialize the player."""
        self.hass = hass
        self.settings = settings
        self._child_id = child_id
        self._is_night = is_night
        self._on_change = on_change
        self._runtime: RuntimeStore | None = None
        self._lock = asyncio.Lock()
        self._cancel_timer: CALLBACK_TYPE | None = None
        self._stop_watching: CALLBACK_TYPE | None = None
        self.session: SoundSession | None = None
        # Why the last attempt failed, as a translation key
        self.error: str | None = None
        self._was_playing = False
        self._silent_since: datetime | None = None
        # How often the player did not stop, although it should have
        self._failed_stops = 0
        # Volume at the start of the fading, None before
        self._fading_from: float | None = None

    # --- Start and stop with Home Assistant -------------------------------------

    @callback
    def async_restore(self, runtime: RuntimeStore) -> CALLBACK_TYPE:
        """Continue a session from before a restart. Returns a stop function."""
        self._runtime = runtime
        if note := runtime.async_get(self._child_id, NOTE_KEY):
            self.session = SoundSession.from_dict(note)
            self._async_watch()
            self._async_schedule()

        @callback
        def stop() -> None:
            # The sound goes on, only the timer pauses. The next start continues.
            self._runtime = None
            self._async_unwatch()

        return stop

    # --- Commands -----------------------------------------------------------------

    @callback
    def async_start_automatically(self) -> None:
        """Start the sound in the background, if that is wanted."""
        settings = self.settings
        if settings and settings.automatic and self.session is None:
            self.hass.async_create_task(self._async_try_to_start(settings.duration))

    @callback
    def async_fell_asleep(self, *, was_settling: bool, is_night: bool) -> None:
        """Let the sound go on for as long as the settings say."""
        if self.settings is not None:
            self.hass.async_create_task(
                self._async_follow_sleep(self.settings, was_settling, is_night)
            )

    async def _async_follow_sleep(
        self, settings: SoundSettings, was_settling: bool, is_night: bool
    ) -> None:
        """Replace the timer, or start the sound if that was not done before."""
        async with self._lock:
            # A start that is still under way is finished now
            session = self.session
        until_wake = settings.lasts_until_wake(is_night)
        if session is None:
            # If the sound has ended while the child was put to bed, it stays silent
            if was_settling or not settings.automatic:
                return
        elif session.is_chosen or (settings.after is None and not until_wake):
            return
        duration = settings.duration if settings.after is None else settings.after
        if until_wake:
            duration = WAKE_LIMIT
        if duration:
            await self._async_try_to_start(duration, until_wake=until_wake)
        else:
            await self._async_finish()

    @callback
    def async_woke_up(self) -> None:
        """Stop a sound that lasts until the child gets up."""
        if self.session is not None and self.session.until_wake:
            self._async_set_session(replace(self.session, until_wake=False))
            self.async_stop_in_background()

    @callback
    def async_stop_in_background(self) -> None:
        """Stop the sound. The view tells if the player does not react."""
        self.hass.async_create_task(self._async_finish())

    async def _async_try_to_start(
        self, duration: timedelta, *, until_wake: bool = False
    ) -> None:
        """Start the sound or its timer, and only log an error."""
        try:
            await self._async_start(duration, until_wake=until_wake)
        except HomeAssistantError as err:
            LOGGER.warning("The sound could not be started: %s", err)

    async def async_start(self, duration: timedelta | None = None) -> None:
        """Play the sound. If it is playing already, only the timer starts again."""
        await self._async_start(duration, is_chosen=duration is not None)

    async def _async_start(
        self,
        duration: timedelta | None,
        *,
        is_chosen: bool = False,
        until_wake: bool = False,
    ) -> None:
        """Play the sound, or change the timer of the one that is playing."""
        if (settings := self.settings) is None:
            raise SoundError("sound_not_set_up")
        async with self._lock:
            duration = duration or settings.duration
            timer = _Timer(
                ends_at=dt_util.utcnow() + duration,
                # The fading never starts in the middle, that would be a sudden drop
                fade=min(settings.fade, duration),
                is_chosen=is_chosen,
                until_wake=until_wake,
            )
            try:
                if self.session is not None:
                    await self._async_extend(self.session, timer)
                else:
                    await self._async_play(settings, timer)
            except SoundError as err:
                self.error = err.key
                raise
            else:
                self.error = None
            finally:
                self._on_change()

    async def async_stop(self) -> None:
        """Stop the sound right away.

        Raises an error if the player does not stop. Schlummer then keeps trying.
        """
        if (reason := await self._async_finish()) is not None:
            raise SoundError(reason)

    # --- Playing ------------------------------------------------------------------

    async def _async_play(self, settings: SoundSettings, timer: _Timer) -> None:
        """Prepare the player and start the sound. Never louder than allowed."""
        entity_id = self._entity_id(settings.player)
        state = self.hass.states.get(entity_id) if entity_id else None
        if entity_id is None or state is None or state.state in UNREACHABLE_STATES:
            raise SoundError("sound_player_unavailable")

        required = Feature.PLAY_MEDIA | Feature.VOLUME_SET
        if state.state == MediaPlayerState.OFF and (_features(state) & Feature.TURN_ON):
            await self._async_call(entity_id, MediaPlayerService.TURN_ON)
            state = await self._async_wait(
                entity_id,
                lambda new: (
                    new.state != MediaPlayerState.OFF
                    and _features(new) & required == required
                ),
            )
        # Without control over the volume, the limit could not be guaranteed
        if state is None or _features(state) & required != required:
            raise SoundError("sound_player_unsupported")

        is_night = self._is_night()
        volume = settings.volume_night if is_night else settings.volume
        can_repeat = bool(_features(state) & Feature.REPEAT_SET)
        # Saved first, so the volume is restored even after a crash
        self._async_set_session(
            SoundSession(
                player=settings.player,
                **timer,
                volume=volume,
                volume_max=settings.volume_max,
                previous_volume=state.attributes.get(
                    MediaPlayerEntityStateAttribute.MEDIA_VOLUME_LEVEL
                ),
                previous_repeat=(
                    state.attributes.get(MediaPlayerEntityStateAttribute.MEDIA_REPEAT)
                    if can_repeat
                    else None
                ),
            )
        )
        try:
            await self._async_set_volume(entity_id, volume)
            await self._async_call(
                entity_id,
                MediaPlayerService.PLAY_MEDIA,
                {
                    MediaPlayerServiceArgument.MEDIA_CONTENT_ID: settings.media_id,
                    MediaPlayerServiceArgument.MEDIA_CONTENT_TYPE: settings.media_type,
                },
            )
        except SoundError:
            await self._async_restore_player(entity_id)
            self._async_set_session(None)
            raise
        if can_repeat:
            await self._async_attempt(
                entity_id,
                MediaPlayerService.REPEAT_SET,
                {MediaPlayerServiceArgument.REPEAT: RepeatMode.ONE},
            )
        if is_night:
            await self._async_dim_light(settings)

    async def _async_extend(self, session: SoundSession, timer: _Timer) -> None:
        """Start the timer again and undo a fading that has begun."""
        fading_from = self._fading_from
        self._failed_stops = 0
        self._async_set_session(replace(session, **timer))
        if fading_from is not None and (entity_id := self._entity_id(session.player)):
            await self._async_set_volume(entity_id, fading_from)

    async def _async_dim_light(self, settings: SoundSettings) -> None:
        """Dim the light if it is on. It is never turned on for a sleeping child."""
        entity_id = self._entity_id(settings.light) if settings.light else None
        if entity_id is None:
            return
        state = self.hass.states.get(entity_id)
        if state is not None and state.state == STATE_ON:
            await self._async_attempt(
                entity_id,
                LightService.TURN_ON,
                {LightServiceArgument.BRIGHTNESS_PCT: settings.light_brightness},
                domain=LIGHT_DOMAIN,
            )

    async def _async_finish(self, *, stop: bool = True) -> str | None:
        """Stop the player, restore it and forget the session.

        Returns why the player has not stopped, as a translation key, or None.
        """
        async with self._lock:
            if (session := self.session) is None:
                return None
            entity_id = self._entity_id(session.player)
            state = self.hass.states.get(entity_id) if entity_id else None
            if not self._is_reachable(session):
                # Continues as soon as the player can be reached again
                self._async_set_session(
                    replace(session, ends_at=min(session.ends_at, dt_util.utcnow()))
                )
                self._on_change()
                return "sound_player_unavailable"
            reason = None
            if entity_id is not None and state is not None:
                silent = state.state in SILENT_STATES
                if stop and not silent:
                    silent = await self._async_silence(entity_id, state)
                if silent:
                    await self._async_restore_player(entity_id)
                elif stop:
                    # The volume stays as it is, the previous one could be much louder
                    self.error = reason = "sound_not_stopped"
                    self._failed_stops += 1
                    if self._failed_stops < STOP_ATTEMPTS:
                        self._async_set_session(
                            replace(session, ends_at=dt_util.utcnow() + STOP_PAUSE)
                        )
                        self._on_change()
                        return reason
                    LOGGER.warning(
                        "%s did not stop after %s attempts, so its volume stays as it is",
                        entity_id,
                        STOP_ATTEMPTS,
                    )
            if reason is None and self.error == "sound_not_stopped":
                self.error = None
            self._async_set_session(None)
            self._on_change()
            return reason

    async def _async_silence(self, entity_id: str, state: State) -> bool:
        """Stop the player by any means it supports. Returns if that worked."""
        for feature, service in (
            (Feature.STOP, MediaPlayerService.MEDIA_STOP),
            (Feature.PAUSE, MediaPlayerService.MEDIA_PAUSE),
            (Feature.TURN_OFF, MediaPlayerService.TURN_OFF),
        ):
            if _features(state) & feature and await self._async_attempt(
                entity_id, service
            ):
                stopped = await self._async_wait(
                    entity_id, lambda new: new.state in SILENT_STATES
                )
                if stopped is not None:
                    return True
        return False

    async def _async_restore_player(self, entity_id: str) -> None:
        """Set volume and repeat mode to what they were before."""
        if (session := self.session) is None:
            return
        # Setting the volume must not be taken for a user who exceeds the limit
        self._async_unwatch()
        if session.previous_repeat is not None:
            await self._async_attempt(
                entity_id,
                MediaPlayerService.REPEAT_SET,
                {MediaPlayerServiceArgument.REPEAT: session.previous_repeat},
            )
        if session.previous_volume is not None:
            await self._async_attempt(
                entity_id,
                MediaPlayerService.VOLUME_SET,
                {MediaPlayerServiceArgument.VOLUME_LEVEL: session.previous_volume},
            )

    # --- Timer --------------------------------------------------------------------

    @callback
    def _async_set_session(self, session: SoundSession | None) -> None:
        """Replace the session, save it and start its timer."""
        if session is None or self.session is None:
            self._failed_stops = 0
            self._was_playing = False
            self._silent_since = None
        self.session = session
        self._fading_from = None
        if self._runtime is None:
            return
        self._runtime.async_set(
            self._child_id, NOTE_KEY, session.as_dict() if session else None
        )
        self._async_watch()
        self._async_schedule()

    @callback
    def _async_schedule(self) -> None:
        """Wait for the next step: silence, the fading or the end."""
        if self._cancel_timer is not None:
            self._cancel_timer()
            self._cancel_timer = None
        if (session := self.session) is None or self._runtime is None:
            return
        now = dt_util.utcnow()
        if session.ends_at <= now and not self._is_reachable(session):
            # Goes on with the next state of the player
            return
        times = [session.ends_at]
        if session.fade:
            times.append(max(session.ends_at - session.fade, now + FADE_STEP))
        if self._silent_since is not None:
            times.append(self._silent_since + REPEAT_GAP)
        self._cancel_timer = async_track_point_in_utc_time(
            self.hass, self._async_timer, max(min(times), now)
        )

    async def _async_timer(self, _now: datetime) -> None:
        """Do what is due."""
        self._cancel_timer = None
        if (session := self.session) is None:
            return
        now = dt_util.utcnow()
        if session.ends_at <= now:
            await self._async_finish()
            return
        if self._silent_since is not None and self._silent_since + REPEAT_GAP <= now:
            # Somebody stopped it, or the file is over
            await self._async_finish(stop=False)
            return
        if session.fade and session.ends_at - session.fade <= now:
            await self._async_fade(session, now)
        self._async_schedule()

    async def _async_fade(self, session: SoundSession, now: datetime) -> None:
        """Lower the volume in proportion to the remaining time."""
        if (entity_id := self._entity_id(session.player)) is None:
            return
        async with self._lock:
            if self.session is not session:
                return
            if self._fading_from is None:
                state = self.hass.states.get(entity_id)
                current = (
                    state.attributes.get(
                        MediaPlayerEntityStateAttribute.MEDIA_VOLUME_LEVEL
                    )
                    if state
                    else None
                )
                self._fading_from = session.volume if current is None else current
            level = self._fading_from * ((session.ends_at - now) / session.fade)
            await self._async_attempt(
                entity_id,
                MediaPlayerService.VOLUME_SET,
                {MediaPlayerServiceArgument.VOLUME_LEVEL: level},
            )

    # --- Watching the player --------------------------------------------------------

    @callback
    def _async_watch(self) -> None:
        """Follow the state of the player during a session."""
        self._async_unwatch(keep_timer=True)
        if self.session and (entity_id := self._entity_id(self.session.player)):
            self._stop_watching = async_track_state_change_event(
                self.hass, entity_id, self._async_player_changed
            )
            if (state := self.hass.states.get(entity_id)) is not None:
                self._was_playing |= state.state == MediaPlayerState.PLAYING

    @callback
    def _async_unwatch(self, *, keep_timer: bool = False) -> None:
        if self._stop_watching is not None:
            self._stop_watching()
            self._stop_watching = None
        if not keep_timer and self._cancel_timer is not None:
            self._cancel_timer()
            self._cancel_timer = None

    @callback
    def _async_player_changed(self, event: Event[EventStateChangedData]) -> None:
        """Keep the limit, and notice when somebody else stops the player."""
        state = event.data["new_state"]
        if (session := self.session) is None or state is None:
            return
        if state.state in UNREACHABLE_STATES:
            return
        if session.ends_at <= dt_util.utcnow():
            # The player was not reachable when the time was up
            self.hass.async_create_task(self._async_finish())
            return

        volume = state.attributes.get(
            MediaPlayerEntityStateAttribute.MEDIA_VOLUME_LEVEL
        )
        if volume is not None and volume > session.volume_max + VOLUME_TOLERANCE:
            self.hass.async_create_task(
                self._async_attempt(
                    state.entity_id,
                    MediaPlayerService.VOLUME_SET,
                    {MediaPlayerServiceArgument.VOLUME_LEVEL: session.volume_max},
                )
            )

        silent_since = self._silent_since
        if state.state == MediaPlayerState.PLAYING:
            self._was_playing = True
            silent_since = None
        elif self._was_playing and state.state in SILENT_STATES:
            silent_since = silent_since or dt_util.utcnow()
        if silent_since != self._silent_since:
            self._silent_since = silent_since
            self._async_schedule()

    # --- Helpers --------------------------------------------------------------------

    def _entity_id(self, reference: str) -> str | None:
        """Return the current entity ID of a stored reference."""
        return er.async_resolve_entity_id(er.async_get(self.hass), reference)

    def _is_reachable(self, session: SoundSession) -> bool:
        """Return if the player can be controlled, or is gone for good."""
        if (entity_id := self._entity_id(session.player)) is None:
            return True
        state = self.hass.states.get(entity_id)
        return state is not None and state.state not in UNREACHABLE_STATES

    async def _async_set_volume(self, entity_id: str, volume: float) -> None:
        await self._async_call(
            entity_id,
            MediaPlayerService.VOLUME_SET,
            {MediaPlayerServiceArgument.VOLUME_LEVEL: volume},
        )

    async def _async_call(
        self,
        entity_id: str,
        service: str,
        data: dict[str, Any] | None = None,
        domain: str = PLAYER_DOMAIN,
    ) -> None:
        """Call an action of another integration, with a single kind of error."""
        try:
            async with asyncio.timeout(REACTION_TIME * 2):
                await self.hass.services.async_call(
                    domain,
                    service,
                    {ATTR_ENTITY_ID: entity_id, **(data or {})},
                    blocking=True,
                )
        except Exception as err:
            # Integrations raise all kinds of errors, also undocumented ones
            LOGGER.debug("%s.%s of %s failed: %r", domain, service, entity_id, err)
            raise SoundError("sound_failed") from err

    async def _async_attempt(
        self,
        entity_id: str,
        service: str,
        data: dict[str, Any] | None = None,
        domain: str = PLAYER_DOMAIN,
    ) -> bool:
        """Call an action that is not essential. Returns if it worked."""
        try:
            await self._async_call(entity_id, service, data, domain)
        except SoundError:
            return False
        return True

    async def _async_wait(
        self, entity_id: str, condition: Callable[[State], bool]
    ) -> State | None:
        """Wait until a state fulfills a condition. Returns None if it does not."""
        fulfilled = asyncio.Event()

        @callback
        def check(_event: Event[EventStateChangedData] | None = None) -> None:
            state = self.hass.states.get(entity_id)
            if state is not None and condition(state):
                fulfilled.set()

        unsubscribe = async_track_state_change_event(self.hass, entity_id, check)
        check()
        try:
            async with asyncio.timeout(REACTION_TIME):
                await fulfilled.wait()
        except TimeoutError:
            return None
        finally:
            unsubscribe()
        return self.hass.states.get(entity_id)


def _features(state: State) -> int:
    """Return the features a player supports right now."""
    features: int = state.attributes.get(ATTR_SUPPORTED_FEATURES, 0)
    return features
