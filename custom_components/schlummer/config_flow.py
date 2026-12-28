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
from homeassistant.const import CONF_NAME, UnitOfTime
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.selector import (
    BooleanSelector,
    DateSelector,
    EntitySelector,
    EntitySelectorConfig,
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
    CONF_SEX,
    CONF_WAKE_WINDOW_MAX,
    CONF_WAKE_WINDOW_MIN,
    DEFAULT_INTERRUPTION_MINUTES,
    DEFAULT_NIGHT_END,
    DEFAULT_NIGHT_START,
    DOMAIN,
    MAX_BORN_EARLY,
    MAX_BORN_LATE,
    SEX_FEMALE,
    SEX_MALE,
    SUBENTRY_TYPE_CHILD,
)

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
    """Add a child or change its settings, in three short steps."""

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
                for key in (
                    CONF_WAKE_WINDOW_MIN,
                    CONF_WAKE_WINDOW_MAX,
                    CONF_INTERRUPTION_MINUTES,
                ):
                    # The number selector returns a float
                    if key in user_input:
                        user_input[key] = int(user_input[key])
                self._data |= user_input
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
        """Ask who can put the child to bed, then save everything."""
        errors: dict[str, str] = {}
        previous: list[dict[str, Any]] = []
        if self.source == SOURCE_RECONFIGURE:
            previous = self._get_reconfigure_subentry().data[CONF_CAREGIVERS]

        if user_input is not None:
            rows = user_input.get(CONF_CAREGIVERS, [])
            caregivers, error = _caregivers_from_form(self.hass, rows, previous)
            if error is None:
                self._data[CONF_CAREGIVERS] = caregivers
                return self._async_save()
            errors[CONF_CAREGIVERS] = error
        else:
            user_input = {CONF_CAREGIVERS: _caregivers_to_form(self.hass, previous)}

        return self.async_show_form(
            step_id="caregivers",
            data_schema=self.add_suggested_values_to_schema(
                CAREGIVERS_SCHEMA, user_input
            ),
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
