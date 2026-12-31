"""Tests for the sound to fall asleep to, with a simulated media player."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from collections.abc import Iterator
from datetime import timedelta
from typing import Any
from unittest.mock import patch

from freezegun.api import FrozenDateTimeFactory
import pytest
from pytest_homeassistant.common import MockConfigEntry, async_fire_time_changed

from homeassistant.components.media_player import MediaPlayerEntityFeature as Feature
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr

from custom_components.schlummer import sounds
from custom_components.schlummer.const import DOMAIN
from custom_components.schlummer.sounds import SoundPlayer

PLAYER = "media_player.nursery"
SOUND = {
    "sound_player": PLAYER,
    "sound_media": {"media_content_id": "rain.mp3", "media_content_type": "music"},
    "sound_automatic": True,
    "sound_minutes": 30,
    "sound_fade_minutes": 1,
    "sound_volume": 20,
    "sound_volume_night": 10,
    "sound_volume_max": 30,
    "sound_light": "light.nursery",
    "sound_light_brightness": 5,
}
ALL_FEATURES = (
    Feature.PLAY_MEDIA
    | Feature.VOLUME_SET
    | Feature.STOP
    | Feature.PAUSE
    | Feature.REPEAT_SET
    | Feature.TURN_ON
)


class FakePlayer:
    """A media player that does what it is told, unless a service is broken."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Register the actions that the integration uses."""
        self.hass = hass
        self.calls: list[tuple[str, Any]] = []
        self.broken: set[str] = set()
        self.set_state("idle", volume_level=0.6, repeat="off")
        for service in (
            "turn_on",
            "volume_set",
            "play_media",
            "repeat_set",
            "media_stop",
            "media_pause",
        ):
            hass.services.async_register("media_player", service, self.handle)
        hass.services.async_register("light", "turn_on", self.handle)

    def set_state(self, state: str, **attributes: Any) -> None:
        """Change the state and some attributes."""
        old = self.hass.states.get(PLAYER)
        merged = dict(old.attributes) if old else {"supported_features": ALL_FEATURES}
        self.hass.states.async_set(PLAYER, state, merged | attributes)

    @property
    def volume(self) -> float:
        """Return the current volume."""
        state = self.hass.states.get(PLAYER)
        assert state is not None
        volume: float = state.attributes["volume_level"]
        return volume

    async def handle(self, call: ServiceCall) -> None:
        """Record a call and react to it."""
        values = [value for key, value in call.data.items() if key != "entity_id"]
        self.calls.append((call.service, values[0] if values else None))
        if call.service in self.broken:
            raise ValueError("Broken")
        state = self.hass.states.get(PLAYER)
        assert state is not None
        if call.domain == "light":
            return
        match call.service:
            case "turn_on":
                self.set_state("idle")
            case "volume_set":
                self.set_state(state.state, volume_level=call.data["volume_level"])
            case "repeat_set":
                self.set_state(state.state, repeat=call.data["repeat"])
            case "play_media":
                self.set_state("playing")
            case "media_stop" | "media_pause":
                self.set_state("idle")


@pytest.fixture(autouse=True)
def quick_reaction() -> Iterator[None]:
    """Do not wait long for a player that never reacts."""
    with patch.object(sounds, "REACTION_TIME", 0.05):
        yield


@pytest.fixture
async def player(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, entry: MockConfigEntry
) -> FakePlayer:
    """Set up the sound of child A at noon, with all entities present."""
    await hass.config.async_set_time_zone("Europe/Berlin")
    freezer.move_to("2026-12-02 11:00:00+00:00")
    player = FakePlayer(hass)
    child = entry.subentries["child-a"]
    hass.config_entries.async_update_subentry(
        entry, child, data={**child.data, **SOUND}
    )
    await hass.async_block_till_done()
    return player


async def act(hass: HomeAssistant, action: str, **data: Any) -> None:
    """Call an action for child A."""
    (entry,) = hass.config_entries.async_entries(DOMAIN)
    device = dr.async_get(hass).async_get_device_by_identifier(
        (DOMAIN, "child-a"), entry.entry_id
    )
    assert device is not None
    await hass.services.async_call(
        DOMAIN, action, {"device_id": device.id, **data}, blocking=True
    )
    await hass.async_block_till_done()


async def wait(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, seconds: float
) -> None:
    """Let some time pass."""
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass)
    await hass.async_block_till_done(wait_background_tasks=True)


def sound(entry: MockConfigEntry) -> SoundPlayer:
    """Return the sound of child A."""
    result: SoundPlayer = entry.runtime_data.children["child-a"].sound
    return result


async def test_starts_with_sleep_and_stops_with_timer(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    player: FakePlayer,
) -> None:
    """The volume is set before the sound, fades out and is restored at the end."""
    await act(hass, "start_sleep")
    assert player.calls == [
        ("volume_set", 0.2),
        ("play_media", "rain.mp3"),
        ("repeat_set", "one"),
    ]
    session = sound(entry).session
    assert session is not None
    assert session.previous_volume == 0.6

    # A second person who records the same sleep changes nothing
    player.calls.clear()
    await act(hass, "start_sleep")
    assert player.calls == []

    await wait(hass, freezer, 29 * 60 + 30)
    assert player.volume == pytest.approx(0.1)
    await wait(hass, freezer, 15)
    assert player.volume == pytest.approx(0.05)
    player.calls.clear()
    await wait(hass, freezer, 15)
    assert player.calls == [
        ("media_stop", None),
        ("repeat_set", "off"),
        ("volume_set", 0.6),
    ]
    assert sound(entry).session is None


async def test_night(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    player: FakePlayer,
) -> None:
    """At night, the sound is quieter, and a light that is on gets dimmed."""
    freezer.move_to("2026-12-02 19:00:00+00:00")
    hass.states.async_set("light.nursery", "off")
    await act(hass, "start_sound")
    assert ("volume_set", 0.1) in player.calls
    assert ("turn_on", 5) not in player.calls

    await act(hass, "stop_sound")
    hass.states.async_set("light.nursery", "on")
    player.broken = {"turn_on"}
    await act(hass, "start_sound")
    assert ("turn_on", 5) in player.calls


async def test_maximum_volume(
    hass: HomeAssistant, entry: MockConfigEntry, player: FakePlayer
) -> None:
    """Nobody can exceed the limit during the sound. Below it, everybody is free."""
    await act(hass, "start_sound")
    player.set_state("playing", volume_level=0.8)
    await hass.async_block_till_done()
    assert player.volume == 0.3
    player.set_state("playing", volume_level=0.25)
    await hass.async_block_till_done()
    assert player.volume == 0.25

    # The previous volume is allowed again after the sound
    await act(hass, "stop_sound")
    assert player.volume == 0.6


async def test_timer_can_be_changed(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    player: FakePlayer,
) -> None:
    """Starting again only moves the end and undoes the fading."""
    await act(hass, "start_sound", duration=2)
    await wait(hass, freezer, 90)
    assert player.volume == pytest.approx(0.1)
    player.calls.clear()
    await act(hass, "start_sound", duration=10)
    assert player.calls == [("volume_set", 0.2)]
    await wait(hass, freezer, 5 * 60)
    assert sound(entry).session is not None
    await wait(hass, freezer, 5 * 60)
    assert sound(entry).session is None


async def test_timer_survives_reload(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    player: FakePlayer,
    hass_storage: dict[str, Any],
) -> None:
    """The time goes on while Home Assistant is stopped."""
    await act(hass, "start_sound")
    await wait(hass, freezer, 2)
    assert "sound" in hass_storage["schlummer.runtime"]["data"]["child-a"]
    assert await hass.config_entries.async_unload(entry.entry_id)
    await wait(hass, freezer, 3600)
    assert player.volume == 0.2

    # The player is not back yet when the integration starts
    player.set_state("unavailable")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await wait(hass, freezer, 60)
    assert sound(entry).session is not None
    player.calls.clear()
    player.set_state("playing")
    await hass.async_block_till_done()
    assert player.calls[0] == ("media_stop", None)
    assert player.volume == 0.6
    assert sound(entry).session is None


async def test_somebody_else_stops_the_player(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    player: FakePlayer,
) -> None:
    """A short gap between two repetitions is not the end, a longer one is."""
    await act(hass, "start_sound")
    player.set_state("idle")
    await wait(hass, freezer, 5)
    player.set_state("playing")
    await wait(hass, freezer, 60)
    assert sound(entry).session is not None

    player.set_state("paused")
    await hass.async_block_till_done()
    player.calls.clear()
    await wait(hass, freezer, 16)
    assert sound(entry).session is None
    assert ("media_stop", None) not in player.calls
    assert player.volume == 0.6


async def test_player_is_turned_on(hass: HomeAssistant, player: FakePlayer) -> None:
    """A player that is off is turned on before its volume is set."""
    player.set_state("off")
    await act(hass, "start_sound")
    assert [name for name, _ in player.calls[:3]] == [
        "turn_on",
        "volume_set",
        "play_media",
    ]


@pytest.mark.parametrize(
    ("state", "broken", "error"),
    [
        (("unavailable", ALL_FEATURES), set(), "sound_player_unavailable"),
        # Without control over the volume, the limit cannot be guaranteed
        (("idle", Feature.PLAY_MEDIA), set(), "sound_player_unsupported"),
        (("idle", ALL_FEATURES), {"volume_set"}, "sound_failed"),
        (("idle", ALL_FEATURES), {"play_media"}, "sound_failed"),
    ],
)
async def test_errors_never_block_the_recording(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    player: FakePlayer,
    state: tuple[str, int],
    broken: set[str],
    error: str,
) -> None:
    """Sleep is recorded in any case. The card learns what went wrong."""
    player.set_state(state[0], supported_features=state[1])
    player.broken = broken
    await act(hass, "start_sleep")
    manager = entry.runtime_data.children["child-a"]
    assert manager.overview.current is not None
    assert manager.sound.error == error
    assert manager.sound.session is None
    assert player.volume == 0.6
    if "volume_set" in broken:
        assert ("play_media", "rain.mp3") not in player.calls

    with pytest.raises(HomeAssistantError) as caught:
        await act(hass, "start_sound")
    assert caught.value.translation_key == error


async def test_player_that_does_not_stop(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    player: FakePlayer,
) -> None:
    """It is reported and tried again. The volume stays low until it worked."""
    await act(hass, "start_sound")
    player.broken = {"media_stop", "media_pause"}
    with pytest.raises(HomeAssistantError) as caught:
        await act(hass, "stop_sound")
    assert caught.value.translation_key == "sound_not_stopped"
    assert sound(entry).error == "sound_not_stopped"
    assert sound(entry).session is not None
    # Restoring the volume of a playing player could wake the child
    assert player.volume <= 0.2

    player.broken = set()
    await wait(hass, freezer, 61)
    assert sound(entry).session is None
    assert sound(entry).error is None
    assert player.volume == 0.6


async def test_player_that_never_stops(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    player: FakePlayer,
) -> None:
    """After some attempts, Schlummer gives up. The card still tells the reason."""
    await act(hass, "start_sound")
    player.broken = {"media_stop", "media_pause"}
    with pytest.raises(HomeAssistantError):
        await act(hass, "stop_sound")
    for _ in range(3):
        await wait(hass, freezer, 61)
    assert sound(entry).session is not None
    await wait(hass, freezer, 61)
    assert sound(entry).session is None
    assert sound(entry).error == "sound_not_stopped"
    assert player.volume <= 0.2


async def test_stop_while_the_player_is_unreachable(
    hass: HomeAssistant, entry: MockConfigEntry, player: FakePlayer
) -> None:
    """The action fails, and the player stops as soon as it is back."""
    await act(hass, "start_sound")
    player.set_state("unavailable")
    with pytest.raises(HomeAssistantError) as caught:
        await act(hass, "stop_sound")
    assert caught.value.translation_key == "sound_player_unavailable"
    player.set_state("playing")
    await hass.async_block_till_done()
    assert sound(entry).session is None
    assert player.volume == 0.6


async def test_player_was_deleted(
    hass: HomeAssistant, entry: MockConfigEntry, player: FakePlayer
) -> None:
    """There is nothing left to stop or to restore."""
    await act(hass, "start_sound")
    player.calls.clear()
    with patch.object(SoundPlayer, "_entity_id", return_value=None):
        await act(hass, "stop_sound")
        with pytest.raises(HomeAssistantError) as caught:
            await act(hass, "start_sound")
    assert caught.value.translation_key == "sound_player_unavailable"
    assert sound(entry).session is None
    assert player.calls == []


async def test_timer_starts_again_while_fading(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    player: FakePlayer,
) -> None:
    """A longer timer brings back the volume from before the fading."""
    await act(hass, "start_sound")
    await wait(hass, freezer, 29 * 60 + 30)
    assert player.volume == pytest.approx(0.1)
    await act(hass, "start_sound", duration=10)
    assert player.volume == pytest.approx(0.2)
    assert sound(entry).session is not None


async def test_child_without_sound(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """Without settings, there is nothing to play."""
    with pytest.raises(HomeAssistantError) as caught:
        await act(hass, "start_sound")
    assert caught.value.translation_key == "sound_not_set_up"
    await act(hass, "stop_sound")


def configure(hass: HomeAssistant, entry: MockConfigEntry, **data: Any) -> None:
    """Change the settings of child A."""
    child = entry.subentries["child-a"]
    hass.config_entries.async_update_subentry(entry, child, data={**child.data, **data})


async def test_sound_from_laying_down(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    player: FakePlayer,
) -> None:
    """The sound starts with laying down and goes on for a while after that."""
    configure(hass, entry, sound_after_minutes=10)
    await hass.async_block_till_done()
    await act(hass, "lay_down")
    assert ("play_media", "rain.mp3") in player.calls
    await wait(hass, freezer, 20 * 60)
    player.calls.clear()
    await act(hass, "start_sleep")
    assert player.calls == []
    # Beyond the 30 minutes of the longest duration has no effect
    session = sound(entry).session
    assert session is not None
    assert session.ends_at.isoformat() == "2026-12-02T11:30:00+00:00"
    await wait(hass, freezer, 9 * 60 + 30)
    assert player.volume == pytest.approx(0.1)
    await wait(hass, freezer, 30)
    assert sound(entry).session is None
    assert player.volume == 0.6


async def test_sound_stops(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    player: FakePlayer,
) -> None:
    """It stops when giving up, after the longest duration, or while falling asleep."""
    await act(hass, "lay_down")
    await act(hass, "cancel_settling")
    assert sound(entry).session is None
    assert ("media_stop", None) in player.calls

    # A sound that has ended does not wake up the child again
    await act(hass, "lay_down")
    await wait(hass, freezer, 30 * 60)
    assert sound(entry).session is None
    player.calls.clear()
    await act(hass, "start_sleep")
    assert player.calls == []

    await wait(hass, freezer, 60)
    await act(hass, "end_sleep")
    configure(hass, entry, sound_after_minutes=0)
    await hass.async_block_till_done()
    await act(hass, "lay_down")
    assert sound(entry).session is not None
    await wait(hass, freezer, 60)
    await act(hass, "start_sleep")
    assert sound(entry).session is None


async def test_chosen_timer_stays(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    player: FakePlayer,
) -> None:
    """A timer from the card has priority, one of the settings does not."""
    configure(hass, entry, sound_after_minutes=10, sound_automatic=False)
    await hass.async_block_till_done()
    await act(hass, "lay_down")
    assert sound(entry).session is None
    await act(hass, "start_sound", duration=90)
    session = sound(entry).session
    await act(hass, "start_sleep")
    assert sound(entry).session == session
    await wait(hass, freezer, 60)
    await act(hass, "end_sleep")

    await act(hass, "start_sound")
    await act(hass, "start_sleep")
    changed = sound(entry).session
    assert changed is not None
    assert changed.ends_at.isoformat() == "2026-12-02T11:11:00+00:00"


@pytest.mark.parametrize(("mode", "lasts"), [("always", True), ("night", False)])
async def test_sound_until_getting_up(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    entry: MockConfigEntry,
    player: FakePlayer,
    mode: str,
    lasts: bool,
) -> None:
    """The sound can last until the child gets up, also after a restart."""
    configure(hass, entry, sound_after_minutes=10, sound_until_wake=mode)
    await hass.async_block_till_done()
    # Without laying down, it starts now. It is noon, so this is a nap.
    await act(hass, "start_sleep")
    await wait(hass, freezer, 60)
    await hass.config_entries.async_reload(entry.entry_id)
    await wait(hass, freezer, 3600)
    assert (sound(entry).session is not None) is lasts
    assert player.volume == (0.2 if lasts else 0.6)
    await act(hass, "end_sleep")
    assert sound(entry).session is None
    assert player.volume == 0.6
