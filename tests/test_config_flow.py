"""Tests for the config flow."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

import json
from pathlib import Path
from typing import Any

from freezegun.api import FrozenDateTimeFactory
import pytest
from pytest_homeassistant.common import MockConfigEntry

from homeassistant.config_entries import (
    SOURCE_RECONFIGURE,
    SOURCE_USER,
    SubentryFlowResult,
)
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er

from custom_components.schlummer.const import DOMAIN

PROFILE = {"name": " Kind C ", "birth_date": "2026-03-01"}
SLEEP = {
    "night_start": "19:00:00",
    "night_end": "07:00:00",
    "no_naps": False,
    "interruption_minutes": 5.0,
}


@pytest.fixture(autouse=True)
def fixed_date(freezer: FrozenDateTimeFactory) -> None:
    """Pin the date, the validation compares with today."""
    freezer.move_to("2026-12-28 12:00:00+00:00")


@pytest.fixture
def persons(entity_registry: er.EntityRegistry) -> list[str]:
    """Register two persons."""
    return [
        entity_registry.async_get_or_create(
            "person", "person", f"id-{number}", suggested_object_id=f"test_{number}"
        ).entity_id
        for number in (1, 2)
    ]


async def start(
    hass: HomeAssistant, entry: MockConfigEntry, child_id: str | None = None
) -> SubentryFlowResult:
    """Start to add a child, or to change the given one."""
    if child_id is None:
        context: Any = {"source": SOURCE_USER}
    else:
        context = {"source": SOURCE_RECONFIGURE, "subentry_id": child_id}
    return await hass.config_entries.subentries.async_init(
        (entry.entry_id, "child"), context=context
    )


async def submit(
    hass: HomeAssistant, result: SubentryFlowResult, *steps: dict[str, Any]
) -> SubentryFlowResult:
    """Submit one or more steps."""
    for user_input in steps:
        result = await hass.config_entries.subentries.async_configure(
            result["flow_id"], dict(user_input)
        )
    await hass.async_block_till_done()
    return result


async def test_setup_continues_with_first_child(hass: HomeAssistant) -> None:
    """The config flow creates the entry and opens the form for a child."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()

    flow_id = result["next_flow"][1]
    flows = hass.config_entries.subentries.async_progress()
    assert [(flow["flow_id"], flow["step_id"]) for flow in flows] == [
        (flow_id, "profile")
    ]

    # The integration can only be set up once
    second = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )
    assert second["reason"] == "single_instance_allowed"


async def test_add_child(
    hass: HomeAssistant, entry: MockConfigEntry, persons: list[str]
) -> None:
    """All settings are stored, the new child is loaded without a restart."""
    result = await submit(
        hass,
        await start(hass, entry),
        PROFILE | {"due_date": "2026-04-12", "sex": "female"},
        SLEEP | {"wake_window_min": 90.0, "wake_window_max": 120.0},
        {"caregivers": [{"label": "Mama", "person": persons[0]}, {"label": "Oma"}]},
        {},
        {},
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY

    child = next(s for s in entry.subentries.values() if s.title == "Kind C")
    caregivers = child.data["caregivers"]
    assert [(c["label"], c["person_id"]) for c in caregivers] == [
        ("Mama", "id-1"),
        ("Oma", None),
    ]
    assert len({c["id"] for c in caregivers}) == 2
    assert {k: v for k, v in child.data.items() if k != "caregivers"} == {
        "birth_date": "2026-03-01",
        "due_date": "2026-04-12",
        "sex": "female",
        "night_start": "19:00:00",
        "night_end": "07:00:00",
        "wake_window_min": 90,
        "wake_window_max": 120,
        "no_naps": False,
        "interruption_minutes": 5,
        "notify_enabled": False,
        "notify_recipients": [],
        "notify_lead_minutes": 15,
        "notify_measurement_days": 30,
        "sound_automatic": True,
        "sound_minutes": 60,
        "sound_after_minutes": 10,
        "sound_until_wake": "never",
        "sound_fade_minutes": 0,
        "sound_volume": 15,
        "sound_volume_night": 10,
        "sound_volume_max": 30,
        "sound_light_brightness": 10,
    }
    assert child.subentry_id in entry.runtime_data.children


async def test_reconfigure_clears_optional_fields(
    hass: HomeAssistant, entry: MockConfigEntry
) -> None:
    """An optional field that is left empty is removed again."""
    await submit(
        hass,
        await start(hass, entry, "child-a"),
        PROFILE | {"sex": "male"},
        SLEEP | {"wake_window_min": 90, "wake_window_max": 120},
        {},
        {},
        {},
    )
    assert entry.subentries["child-a"].title == "Kind C"
    assert entry.subentries["child-a"].data["sex"] == "male"

    result = await submit(
        hass, await start(hass, entry, "child-a"), PROFILE, SLEEP, {}, {}, {}
    )
    assert result["reason"] == "reconfigure_successful"
    data = entry.subentries["child-a"].data
    assert not {"sex", "wake_window_min", "wake_window_max"} & set(data)
    assert len(entry.subentries) == 2


async def test_caregivers_keep_their_id(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    persons: list[str],
    entity_registry: er.EntityRegistry,
) -> None:
    """Records stay assigned after a caregiver was changed."""

    async def save(*rows: dict[str, str]) -> dict[str, str]:
        result = await submit(hass, await start(hass, entry, "child-a"), PROFILE, SLEEP)
        await submit(hass, result, {"caregivers": list(rows)}, {}, {})
        saved = entry.subentries["child-a"].data["caregivers"]
        return {caregiver["label"]: caregiver["id"] for caregiver in saved}

    first = await save({"label": "Mama", "person": persons[0]}, {"label": "Oma"})

    # Renaming the caregiver or the entity keeps the ID, as does linking a person
    entity_registry.async_update_entity(persons[0], new_entity_id="person.renamed")
    second = await save(
        {"label": "Mami", "person": "person.renamed"},
        {"label": "Oma", "person": persons[1]},
    )
    assert second == {"Mami": first["Mama"], "Oma": first["Oma"]}

    # A deleted person disappears from the form, the caregiver stays
    entity_registry.async_remove("person.renamed")
    result = await submit(hass, await start(hass, entry, "child-a"), PROFILE, SLEEP)
    schema = result["data_schema"].schema
    assert next(iter(schema)).description["suggested_value"] == [
        {"label": "Mami"},
        {"label": "Oma", "person": persons[1]},
    ]
    third = await save({"label": "Mami"}, {"label": "Papa"})
    assert third["Mami"] == first["Mama"]
    assert third["Papa"] not in first.values()


@pytest.mark.parametrize(
    ("changes", "errors"),
    [
        ({"name": "  "}, {"name": "name_empty"}),
        ({"name": "kind a"}, {"name": "name_exists"}),
        ({"birth_date": "2026-12-29"}, {"birth_date": "birth_date_in_future"}),
        ({"due_date": "2026-01-01"}, {"due_date": "due_date_implausible"}),
        ({"due_date": "2026-09-01"}, {"due_date": "due_date_implausible"}),
    ],
)
async def test_invalid_profile(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    changes: dict[str, str],
    errors: dict[str, str],
) -> None:
    """The first step explains what is wrong and can be corrected."""
    result = await submit(hass, await start(hass, entry), PROFILE | changes)
    assert (result["step_id"], result["errors"]) == ("profile", errors)
    result = await submit(hass, result, PROFILE, SLEEP, {}, {}, {})
    assert result["type"] is FlowResultType.CREATE_ENTRY


@pytest.mark.parametrize(
    ("changes", "errors"),
    [
        ({"night_end": "19:00:00"}, {"night_end": "night_empty"}),
        ({"wake_window_min": 90}, {"wake_window_max": "wake_window_incomplete"}),
        ({"wake_window_max": 90}, {"wake_window_min": "wake_window_incomplete"}),
        (
            {"wake_window_min": 90, "wake_window_max": 60},
            {"wake_window_max": "wake_window_reversed"},
        ),
    ],
)
async def test_invalid_sleep(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    changes: dict[str, Any],
    errors: dict[str, str],
) -> None:
    """The second step explains what is wrong and can be corrected."""
    result = await submit(hass, await start(hass, entry), PROFILE, SLEEP | changes)
    assert (result["step_id"], result["errors"]) == ("sleep", errors)
    result = await submit(hass, result, SLEEP, {}, {}, {})
    assert result["type"] is FlowResultType.CREATE_ENTRY


@pytest.mark.parametrize(
    ("rows", "error"),
    [
        ([{"label": " "}], "caregiver_label_empty"),
        ([{"label": "Oma"}, {"label": "oma "}], "caregiver_label_exists"),
        ([{"label": "Oma", "person": "person.missing"}], "person_unknown"),
        (
            [
                {"label": "Mama", "person": "person.test_1"},
                {"label": "Papa", "person": "person.test_1"},
            ],
            "person_exists",
        ),
    ],
)
@pytest.mark.usefixtures("persons")
async def test_invalid_caregivers(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    rows: list[dict[str, str]],
    error: str,
) -> None:
    """The third step explains what is wrong and can be corrected."""
    result = await submit(
        hass, await start(hass, entry), PROFILE, SLEEP, {"caregivers": rows}
    )
    assert (result["step_id"], result["errors"]) == (
        "caregivers",
        {"caregivers": error},
    )
    result = await submit(hass, result, {}, {}, {})
    assert result["type"] is FlowResultType.CREATE_ENTRY


def test_every_field_is_explained() -> None:
    """No field of the settings is left without a description."""
    folder = Path(__file__).parents[1] / "custom_components/schlummer/translations"
    texts = json.loads((folder / "en.json").read_text(encoding="utf-8"))
    for step in texts["config_subentries"]["child"]["step"].values():
        assert step["data"].keys() == step["data_description"].keys()


def test_translations_have_the_same_keys() -> None:
    """German and English cover exactly the same texts."""

    def keys(value: Any, prefix: str = "") -> set[str]:
        if not isinstance(value, dict):
            return {prefix}
        return set().union(*(keys(v, f"{prefix}.{k}") for k, v in value.items()))

    folder = Path(__file__).parents[1] / "custom_components/schlummer/translations"
    english, german = (
        keys(json.loads((folder / f"{language}.json").read_text(encoding="utf-8")))
        for language in ("en", "de")
    )
    assert english == german


MEDIA = {
    "media_content_id": "media-source://media_source/local/rain.mp3",
    "media_content_type": "audio/mpeg",
}


def suggested(result: SubentryFlowResult) -> dict[str, Any]:
    """Return the values a form is filled with."""
    schema = result["data_schema"]
    assert schema is not None
    return {
        str(key): key.description["suggested_value"]
        for key in schema.schema
        if key.description and "suggested_value" in key.description
    }


async def test_notifications_and_sound(
    hass: HomeAssistant, entry: MockConfigEntry, entity_registry: er.EntityRegistry
) -> None:
    """Entities are stored so that a new entity ID does not matter."""
    phone = entity_registry.async_get_or_create("notify", "test", "phone")
    player = entity_registry.async_get_or_create("media_player", "test", "player")
    notifications = {
        "notify_enabled": True,
        "notify_recipients": [phone.entity_id, "notify.without_registry"],
        "notify_quiet_start": "21:00:00",
        "notify_quiet_end": "06:00:00",
    }
    sound = {
        "sound_player": player.entity_id,
        "sound_media": MEDIA,
        "sound_light": "light.lamp",
    }
    result = await submit(
        hass, await start(hass, entry, "child-a"), PROFILE, SLEEP, {}, notifications
    )
    assert result["step_id"] == "sound"
    await submit(hass, result, sound)
    child = entry.subentries["child-a"]
    data = child.data
    # A child from before version 1.8 only has the timer
    old = {
        key: value
        for key, value in data.items()
        if key not in ("sound_after_minutes", "sound_until_wake")
    }
    hass.config_entries.async_update_subentry(
        entry, child, data={**old, "sound_minutes": 25}
    )
    await hass.async_block_till_done()
    assert data["notify_recipients"] == [phone.id, "notify.without_registry"]
    assert (data["sound_player"], data["sound_light"]) == (player.id, "light.lamp")

    # The form shows the current entity IDs and leaves out what was deleted
    entity_registry.async_update_entity(
        phone.entity_id, new_entity_id="notify.new_name"
    )
    entity_registry.async_remove(player.entity_id)
    result = await submit(hass, await start(hass, entry, "child-a"), PROFILE, SLEEP, {})
    assert suggested(result)["notify_recipients"] == [
        "notify.new_name",
        "notify.without_registry",
    ]
    values = suggested(await submit(hass, result, notifications))
    assert "sound_player" not in values
    assert values["sound_light"] == "light.lamp"
    assert values["sound_media"] == MEDIA
    # Saving the form does not change how long the sound plays
    assert values["sound_after_minutes"] == 25


@pytest.mark.parametrize(
    ("steps", "errors"),
    [
        ([{"notify_enabled": True}], {"notify_recipients": "recipients_empty"}),
        (
            [{"notify_quiet_start": "21:00:00"}],
            {"notify_quiet_end": "quiet_incomplete"},
        ),
        (
            [{"notify_quiet_end": "06:00:00"}],
            {"notify_quiet_start": "quiet_incomplete"},
        ),
        (
            [{}, {"sound_player": "media_player.x"}],
            {"sound_media": "sound_incomplete"},
        ),
        ([{}, {"sound_media": MEDIA}], {"sound_player": "sound_incomplete"}),
        (
            [{}, {"sound_volume": 40, "sound_volume_night": 31}],
            {
                "sound_volume": "volume_too_high",
                "sound_volume_night": "volume_too_high",
            },
        ),
    ],
)
async def test_invalid_notifications_and_sound(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    steps: list[dict[str, Any]],
    errors: dict[str, str],
) -> None:
    """The last two steps explain what is wrong and can be corrected."""
    result = await submit(hass, await start(hass, entry), PROFILE, SLEEP, {}, *steps)
    assert result["errors"] == errors
    corrections: list[dict[str, Any]] = [{}, {}][len(steps) - 1 :]
    result = await submit(hass, result, *corrections)
    assert result["type"] is FlowResultType.CREATE_ENTRY
