"""Config flow of the Schlummer integration."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from datetime import date
from typing import Any, override
import uuid

import probatio

from homeassistant.config_entries import (
    SOURCE_RECONFIGURE,
    SOURCE_USER,
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    ConfigSubentryFlow,
    FlowType,
    SubentryFlowContext,
    SubentryFlowResult,
)
from homeassistant.const import CONF_NAME, PERCENTAGE, UnitOfTime
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.selector import (
    BooleanSelector,
    DateSelector,
    EntitySelector,
    EntitySelectorConfig,
    MediaSelector,
    MediaSelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    ObjectSelector,
    ObjectSelectorConfig,
    ObjectSelectorField,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TimeSelector,
)
from homeassistant.util import dt as dt_util

from .const import (
    CONF_BIRTH_DATE,
    CONF_CAREGIVER_ID,
    CONF_CAREGIVER_LABEL,
    CONF_CAREGIVER_PERSON,
    CONF_CAREGIVER_PERSON_ID,
    CONF_CAREGIVERS,
    CONF_DUE_DATE,
    CONF_INTERRUPTION_MINUTES,
    CONF_NIGHT_END,
    CONF_NIGHT_START,
    CONF_NO_NAPS,
    CONF_NOTIFY_ENABLED,
    CONF_NOTIFY_LEAD_MINUTES,
    CONF_NOTIFY_MEASUREMENT_DAYS,
    CONF_NOTIFY_QUIET_END,
    CONF_NOTIFY_QUIET_START,
    CONF_NOTIFY_RECIPIENTS,
    CONF_SEX,
    CONF_SOUND_AFTER_MINUTES,
    CONF_SOUND_AUTOMATIC,
    CONF_SOUND_FADE_MINUTES,
    CONF_SOUND_LIGHT,
    CONF_SOUND_LIGHT_BRIGHTNESS,
    CONF_SOUND_MEDIA,
    CONF_SOUND_MINUTES,
    CONF_SOUND_PLAYER,
    CONF_SOUND_UNTIL_WAKE,
    CONF_SOUND_VOLUME,
    CONF_SOUND_VOLUME_MAX,
    CONF_SOUND_VOLUME_NIGHT,
    CONF_WAKE_WINDOW_MAX,
    CONF_WAKE_WINDOW_MIN,
    DEFAULT_INTERRUPTION_MINUTES,
    DEFAULT_NIGHT_END,
    DEFAULT_NIGHT_START,
    DEFAULT_NOTIFY_LEAD_MINUTES,
    DEFAULT_NOTIFY_MEASUREMENT_DAYS,
    DEFAULT_SOUND_AFTER_MINUTES,
    DEFAULT_SOUND_LIGHT_BRIGHTNESS,
    DEFAULT_SOUND_MINUTES,
    DEFAULT_SOUND_VOLUME,
    DEFAULT_SOUND_VOLUME_MAX,
    DEFAULT_SOUND_VOLUME_NIGHT,
    DOMAIN,
    MAX_BORN_EARLY,
    MAX_BORN_LATE,
    SEX_FEMALE,
    SEX_MALE,
    SUBENTRY_TYPE_CHILD,
)
from .settings import UntilWake

PERSON_DOMAIN = "person"


def _minutes_selector(minimum: int, maximum: int) -> NumberSelector:
    """Return a number field for whole minutes."""
    return NumberSelector(
        NumberSelectorConfig(
            min=minimum,
            max=maximum,
            step=1,
            mode=NumberSelectorMode.BOX,
            unit_of_measurement=UnitOfTime.MINUTES,
        )
    )


def _percent_selector() -> NumberSelector:
    """Return a slider."""
    return NumberSelector(
        NumberSelectorConfig(
            min=1,
            max=100,
            step=1,
            mode=NumberSelectorMode.SLIDER,
            unit_of_measurement=PERCENTAGE,
        )
    )


PROFILE_SCHEMA = probatio.Schema(
    {
        probatio.Required(CONF_NAME): TextSelector(),
        probatio.Required(CONF_BIRTH_DATE): DateSelector(),
        probatio.Optional(CONF_DUE_DATE): DateSelector(),
        probatio.Optional(CONF_SEX): SelectSelector(
            SelectSelectorConfig(
                options=[SEX_FEMALE, SEX_MALE],
                mode=SelectSelectorMode.DROPDOWN,
                translation_key=CONF_SEX,
            )
        ),
    }
)

SLEEP_SCHEMA = probatio.Schema(
    {
        probatio.Required(
            CONF_NIGHT_START, default=DEFAULT_NIGHT_START
        ): TimeSelector(),
        probatio.Required(CONF_NIGHT_END, default=DEFAULT_NIGHT_END): TimeSelector(),
        probatio.Optional(CONF_WAKE_WINDOW_MIN): _minutes_selector(15, 960),
        probatio.Optional(CONF_WAKE_WINDOW_MAX): _minutes_selector(15, 960),
        probatio.Required(CONF_NO_NAPS, default=False): BooleanSelector(),
        probatio.Required(
            CONF_INTERRUPTION_MINUTES, default=DEFAULT_INTERRUPTION_MINUTES
        ): _minutes_selector(1, 180),
    }
)

CAREGIVERS_SCHEMA = probatio.Schema(
    {
        probatio.Optional(CONF_CAREGIVERS): ObjectSelector(
            ObjectSelectorConfig(
                multiple=True,
                label_field=CONF_CAREGIVER_LABEL,
                description_field=CONF_CAREGIVER_PERSON,
                translation_key=CONF_CAREGIVERS,
                fields={
                    CONF_CAREGIVER_LABEL: ObjectSelectorField(
                        required=True, selector=TextSelector()
                    ),
                    CONF_CAREGIVER_PERSON: ObjectSelectorField(
                        selector=EntitySelector(
                            EntitySelectorConfig(domain=PERSON_DOMAIN)
                        )
                    ),
                },
            )
        )
    }
)

NOTIFICATIONS_SCHEMA = probatio.Schema(
    {
        probatio.Required(CONF_NOTIFY_ENABLED, default=False): BooleanSelector(),
        probatio.Optional(CONF_NOTIFY_RECIPIENTS): EntitySelector(
            EntitySelectorConfig(domain="notify", multiple=True)
        ),
        probatio.Required(
            CONF_NOTIFY_LEAD_MINUTES, default=DEFAULT_NOTIFY_LEAD_MINUTES
        ): _minutes_selector(0, 120),
        probatio.Required(
            CONF_NOTIFY_MEASUREMENT_DAYS, default=DEFAULT_NOTIFY_MEASUREMENT_DAYS
        ): NumberSelector(
            NumberSelectorConfig(
                min=0,
                max=365,
                step=1,
                mode=NumberSelectorMode.BOX,
                unit_of_measurement=UnitOfTime.DAYS,
            )
        ),
        probatio.Optional(CONF_NOTIFY_QUIET_START): TimeSelector(),
        probatio.Optional(CONF_NOTIFY_QUIET_END): TimeSelector(),
    }
)

SOUND_SCHEMA = probatio.Schema(
    {
        probatio.Optional(CONF_SOUND_PLAYER): EntitySelector(
            EntitySelectorConfig(domain="media_player")
        ),
        probatio.Optional(CONF_SOUND_MEDIA): MediaSelector(
            MediaSelectorConfig(accept=["audio/*"])
        ),
        probatio.Required(CONF_SOUND_AUTOMATIC, default=True): BooleanSelector(),
        probatio.Required(
            CONF_SOUND_MINUTES, default=DEFAULT_SOUND_MINUTES
        ): _minutes_selector(1, 1440),
        probatio.Required(
            CONF_SOUND_AFTER_MINUTES, default=DEFAULT_SOUND_AFTER_MINUTES
        ): _minutes_selector(0, 1440),
        probatio.Required(
            CONF_SOUND_UNTIL_WAKE, default=UntilWake.NEVER.value
        ): SelectSelector(
            SelectSelectorConfig(
                options=[option.value for option in UntilWake],
                mode=SelectSelectorMode.DROPDOWN,
                translation_key=CONF_SOUND_UNTIL_WAKE,
            )
        ),
        probatio.Required(CONF_SOUND_FADE_MINUTES, default=0): _minutes_selector(0, 60),
        probatio.Required(
            CONF_SOUND_VOLUME, default=DEFAULT_SOUND_VOLUME
        ): _percent_selector(),
        probatio.Required(
            CONF_SOUND_VOLUME_NIGHT, default=DEFAULT_SOUND_VOLUME_NIGHT
        ): _percent_selector(),
        probatio.Required(
            CONF_SOUND_VOLUME_MAX, default=DEFAULT_SOUND_VOLUME_MAX
        ): _percent_selector(),
        probatio.Optional(CONF_SOUND_LIGHT): EntitySelector(
            EntitySelectorConfig(domain="light")
        ),
        probatio.Required(
            CONF_SOUND_LIGHT_BRIGHTNESS, default=DEFAULT_SOUND_LIGHT_BRIGHTNESS
        ): _percent_selector(),
    }
)

# The number selector returns a float
WHOLE_NUMBERS = (
    CONF_INTERRUPTION_MINUTES,
    CONF_NOTIFY_LEAD_MINUTES,
    CONF_NOTIFY_MEASUREMENT_DAYS,
    CONF_SOUND_AFTER_MINUTES,
    CONF_SOUND_FADE_MINUTES,
    CONF_SOUND_LIGHT_BRIGHTNESS,
    CONF_SOUND_MINUTES,
    CONF_SOUND_VOLUME,
    CONF_SOUND_VOLUME_MAX,
    CONF_SOUND_VOLUME_NIGHT,
    CONF_WAKE_WINDOW_MAX,
    CONF_WAKE_WINDOW_MIN,
)


class SchlummerConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up the integration. The children follow as subentries."""

    VERSION = 1

    @override
    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Create the only config entry, it has no settings of its own."""
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title="Schlummer", data={})

    @override
    async def async_on_create_entry(self, result: ConfigFlowResult) -> ConfigFlowResult:
        """Continue with the first child right away."""
        subentry_result = await self.hass.config_entries.subentries.async_init(
            (result["result"].entry_id, SUBENTRY_TYPE_CHILD),
            context=SubentryFlowContext(source=SOURCE_USER),
        )
        result["next_flow"] = (
            FlowType.CONFIG_SUBENTRIES_FLOW,
            subentry_result["flow_id"],
        )
        return result

    @classmethod
    @callback
    @override
    def async_get_supported_subentry_types(
        cls, config_entry: ConfigEntry
    ) -> dict[str, type[ConfigSubentryFlow]]:
        """Return the subentry types of this integration."""
        return {SUBENTRY_TYPE_CHILD: ChildSubentryFlow}


class ChildSubentryFlow(ConfigSubentryFlow):
    """Add a child or change its settings, in a few short steps."""

    def __init__(self) -> None:
        """Initialize the flow."""
        self._name = ""
        # Collected from empty in both cases. An optional field that the user
        # clears is missing in the input and must not survive a reconfiguration.
        self._data: dict[str, Any] = {}

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Add a child."""
        return await self.async_step_profile()

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Change a child."""
        return await self.async_step_profile()

    async def async_step_profile(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Ask who the child is."""
        errors: dict[str, str] = {}
        if user_input is not None:
            errors = self._validate_profile(user_input)
            if not errors:
                self._name = user_input[CONF_NAME].strip()
                self._data |= {
                    key: value for key, value in user_input.items() if key != CONF_NAME
                }
                return await self.async_step_sleep()
        elif self.source == SOURCE_RECONFIGURE:
            subentry = self._get_reconfigure_subentry()
            user_input = {CONF_NAME: subentry.title, **subentry.data}

        return self.async_show_form(
            step_id="profile",
            data_schema=self.add_suggested_values_to_schema(PROFILE_SCHEMA, user_input),
            errors=errors,
            last_step=False,
        )

    async def async_step_sleep(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Ask for the settings of the sleep logic."""
        errors: dict[str, str] = {}
        if user_input is not None:
            errors = _validate_sleep(user_input)
            if not errors:
                self._data |= _with_whole_numbers(user_input)
                return await self.async_step_caregivers()
        elif self.source == SOURCE_RECONFIGURE:
            user_input = dict(self._get_reconfigure_subentry().data)

        return self.async_show_form(
            step_id="sleep",
            data_schema=self.add_suggested_values_to_schema(SLEEP_SCHEMA, user_input),
            errors=errors,
            last_step=False,
        )

    async def async_step_caregivers(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Ask who can put the child to bed."""
        errors: dict[str, str] = {}
        previous: list[dict[str, Any]] = []
        if self.source == SOURCE_RECONFIGURE:
            previous = self._get_reconfigure_subentry().data[CONF_CAREGIVERS]

        if user_input is not None:
            rows = user_input.get(CONF_CAREGIVERS, [])
            caregivers, error = _caregivers_from_form(self.hass, rows, previous)
            if error is None:
                self._data[CONF_CAREGIVERS] = caregivers
                return await self.async_step_notifications()
            errors[CONF_CAREGIVERS] = error
        else:
            user_input = {CONF_CAREGIVERS: _caregivers_to_form(self.hass, previous)}

        return self.async_show_form(
            step_id="caregivers",
            data_schema=self.add_suggested_values_to_schema(
                CAREGIVERS_SCHEMA, user_input
            ),
            errors=errors,
            last_step=False,
        )

    async def async_step_notifications(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Ask who wants to know when the child gets tired."""
        errors: dict[str, str] = {}
        if user_input is not None:
            errors = _validate_notifications(user_input)
            if not errors:
                self._data |= _with_whole_numbers(user_input)
                self._data[CONF_NOTIFY_RECIPIENTS] = [
                    _to_reference(self.hass, entity_id)
                    for entity_id in user_input.get(CONF_NOTIFY_RECIPIENTS, [])
                ]
                return await self.async_step_sound()
        elif self.source == SOURCE_RECONFIGURE:
            user_input = dict(self._get_reconfigure_subentry().data)
            user_input[CONF_NOTIFY_RECIPIENTS] = _to_entity_ids(
                self.hass, user_input.get(CONF_NOTIFY_RECIPIENTS, [])
            )

        return self.async_show_form(
            step_id="notifications",
            data_schema=self.add_suggested_values_to_schema(
                NOTIFICATIONS_SCHEMA, user_input
            ),
            errors=errors,
            last_step=False,
        )

    async def async_step_sound(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Ask for the sound to fall asleep to, then save everything."""
        errors: dict[str, str] = {}
        if user_input is not None:
            errors = _validate_sound(user_input)
            if not errors:
                self._data |= _with_whole_numbers(user_input)
                for key in (CONF_SOUND_PLAYER, CONF_SOUND_LIGHT):
                    if key in user_input:
                        self._data[key] = _to_reference(self.hass, user_input[key])
                return self._async_save()
        elif self.source == SOURCE_RECONFIGURE:
            user_input = dict(self._get_reconfigure_subentry().data)
            if CONF_SOUND_MINUTES in user_input:
                # Before version 1.8, there was only the timer
                user_input.setdefault(
                    CONF_SOUND_AFTER_MINUTES, user_input[CONF_SOUND_MINUTES]
                )
            for key in (CONF_SOUND_PLAYER, CONF_SOUND_LIGHT):
                # Stays empty if the entity was deleted
                references = [user_input.pop(key)] if key in user_input else []
                for entity_id in _to_entity_ids(self.hass, references):
                    user_input[key] = entity_id

        return self.async_show_form(
            step_id="sound",
            data_schema=self.add_suggested_values_to_schema(SOUND_SCHEMA, user_input),
            errors=errors,
            last_step=True,
        )

    @callback
    def _async_save(self) -> SubentryFlowResult:
        """Create or update the subentry. The update listener reloads the entry."""
        if self.source == SOURCE_RECONFIGURE:
            return self.async_update_and_abort(
                self._get_entry(),
                self._get_reconfigure_subentry(),
                title=self._name,
                data=self._data,
            )
        return self.async_create_entry(title=self._name, data=self._data)

    def _validate_profile(self, user_input: dict[str, Any]) -> dict[str, str]:
        """Return the errors of the first step by field."""
        errors: dict[str, str] = {}

        name = user_input[CONF_NAME].strip()
        own_id = (
            self._reconfigure_subentry_id if self.source == SOURCE_RECONFIGURE else None
        )
        if not name:
            errors[CONF_NAME] = "name_empty"
        elif any(
            subentry.title.casefold() == name.casefold()
            for subentry in self._get_entry().get_subentries_of_type(
                SUBENTRY_TYPE_CHILD
            )
            if subentry.subentry_id != own_id
        ):
            errors[CONF_NAME] = "name_exists"

        birth_date = date.fromisoformat(user_input[CONF_BIRTH_DATE])
        if birth_date > dt_util.now().date():
            errors[CONF_BIRTH_DATE] = "birth_date_in_future"
        elif CONF_DUE_DATE in user_input:
            born_early = date.fromisoformat(user_input[CONF_DUE_DATE]) - birth_date
            if not -MAX_BORN_LATE <= born_early <= MAX_BORN_EARLY:
                errors[CONF_DUE_DATE] = "due_date_implausible"
        return errors


def _validate_sleep(user_input: dict[str, Any]) -> dict[str, str]:
    """Return the errors of the second step by field."""
    errors: dict[str, str] = {}
    if user_input[CONF_NIGHT_START] == user_input[CONF_NIGHT_END]:
        errors[CONF_NIGHT_END] = "night_empty"

    minimum = user_input.get(CONF_WAKE_WINDOW_MIN)
    maximum = user_input.get(CONF_WAKE_WINDOW_MAX)
    if minimum is None and maximum is not None:
        errors[CONF_WAKE_WINDOW_MIN] = "wake_window_incomplete"
    elif minimum is not None and maximum is None:
        errors[CONF_WAKE_WINDOW_MAX] = "wake_window_incomplete"
    elif minimum is not None and maximum is not None and minimum > maximum:
        errors[CONF_WAKE_WINDOW_MAX] = "wake_window_reversed"
    return errors


def _validate_notifications(user_input: dict[str, Any]) -> dict[str, str]:
    """Return the errors of the notifications by field."""
    errors: dict[str, str] = {}
    if user_input[CONF_NOTIFY_ENABLED] and not user_input.get(CONF_NOTIFY_RECIPIENTS):
        errors[CONF_NOTIFY_RECIPIENTS] = "recipients_empty"
    if (
        CONF_NOTIFY_QUIET_START in user_input
        and CONF_NOTIFY_QUIET_END not in user_input
    ):
        errors[CONF_NOTIFY_QUIET_END] = "quiet_incomplete"
    elif (
        CONF_NOTIFY_QUIET_END in user_input
        and CONF_NOTIFY_QUIET_START not in user_input
    ):
        errors[CONF_NOTIFY_QUIET_START] = "quiet_incomplete"
    return errors


def _validate_sound(user_input: dict[str, Any]) -> dict[str, str]:
    """Return the errors of the sound by field."""
    errors: dict[str, str] = {}
    if CONF_SOUND_PLAYER in user_input and CONF_SOUND_MEDIA not in user_input:
        errors[CONF_SOUND_MEDIA] = "sound_incomplete"
    elif CONF_SOUND_MEDIA in user_input and CONF_SOUND_PLAYER not in user_input:
        errors[CONF_SOUND_PLAYER] = "sound_incomplete"
    for key in (CONF_SOUND_VOLUME, CONF_SOUND_VOLUME_NIGHT):
        if user_input[key] > user_input[CONF_SOUND_VOLUME_MAX]:
            errors[key] = "volume_too_high"
    return errors


def _with_whole_numbers(user_input: dict[str, Any]) -> dict[str, Any]:
    """Return the input with integers instead of floats."""
    return {
        key: int(value) if key in WHOLE_NUMBERS else value
        for key, value in user_input.items()
    }


def _to_reference(hass: HomeAssistant, entity_id: str) -> str:
    """Return the registry ID of an entity, which survives a new entity ID.

    Entities without a unique ID are not in the registry and keep the entity ID.
    """
    entry = er.async_get(hass).async_get(entity_id)
    return entry.id if entry else entity_id


def _to_entity_ids(hass: HomeAssistant, references: list[str]) -> list[str]:
    """Return the current entity IDs, without entities that were deleted."""
    registry = er.async_get(hass)
    return [
        entity_id
        for reference in references
        if (entity_id := er.async_resolve_entity_id(registry, reference))
    ]


def _caregivers_from_form(
    hass: HomeAssistant,
    rows: list[dict[str, Any]],
    previous: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], str | None]:
    """Convert the rows of the form to caregivers, or return an error.

    A caregiver keeps its ID as long as the person or the label is still the same.
    Recorded sleep phases refer to that ID.
    """
    registry = er.async_get(hass)
    caregivers: list[dict[str, Any]] = []
    labels: set[str] = set()
    person_ids: set[str] = set()

    for row in rows:
        label = row[CONF_CAREGIVER_LABEL].strip()
        if not label:
            return [], "caregiver_label_empty"
        if label.casefold() in labels:
            return [], "caregiver_label_exists"
        labels.add(label.casefold())

        person_id: str | None = None
        if entity_id := row.get(CONF_CAREGIVER_PERSON):
            if (person := registry.async_get(entity_id)) is None:
                return [], "person_unknown"
            person_id = person.unique_id
            if person_id in person_ids:
                return [], "person_exists"
            person_ids.add(person_id)

        caregivers.append(
            {
                CONF_CAREGIVER_ID: "",
                CONF_CAREGIVER_LABEL: label,
                CONF_CAREGIVER_PERSON_ID: person_id,
            }
        )

    # The person is the stronger match, so all persons get their ID first. The
    # label covers a person that was linked, unlinked or deleted since then.
    available = {caregiver[CONF_CAREGIVER_ID]: caregiver for caregiver in previous}
    for key in (CONF_CAREGIVER_PERSON_ID, CONF_CAREGIVER_LABEL):
        for caregiver in caregivers:
            if caregiver[CONF_CAREGIVER_ID] or caregiver[key] is None:
                continue
            for caregiver_id, candidate in available.items():
                if candidate[key] == caregiver[key]:
                    caregiver[CONF_CAREGIVER_ID] = caregiver_id
                    del available[caregiver_id]
                    break
    for caregiver in caregivers:
        caregiver[CONF_CAREGIVER_ID] = caregiver[CONF_CAREGIVER_ID] or uuid.uuid4().hex
    return caregivers, None


def _caregivers_to_form(
    hass: HomeAssistant, caregivers: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    """Convert stored caregivers to rows of the form.

    A person that was deleted in Home Assistant is left out, its label stays.
    """
    registry = er.async_get(hass)
    rows: list[dict[str, Any]] = []
    for caregiver in caregivers:
        row = {CONF_CAREGIVER_LABEL: caregiver[CONF_CAREGIVER_LABEL]}
        if (person_id := caregiver[CONF_CAREGIVER_PERSON_ID]) is not None and (
            entity_id := registry.async_get_entity_id(
                PERSON_DOMAIN, PERSON_DOMAIN, person_id
            )
        ):
            row[CONF_CAREGIVER_PERSON] = entity_id
        rows.append(row)
    return rows
