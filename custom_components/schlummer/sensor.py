"""Sensors with the results of the sleep logic."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Any, Final, override

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import PERCENTAGE, UnitOfLength, UnitOfMass, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.typing import StateType
from homeassistant.util import dt as dt_util

from . import SchlummerConfigEntry
from .entity import SchlummerEntity
from .growth import MeasurementKind
from .manager import Overview
from .models import SleepType

PARALLEL_UPDATES: Final = 0

STATE_AWAKE: Final = "awake"


def _minutes(duration: timedelta | None) -> int | None:
    """Return a duration in whole minutes."""
    return None if duration is None else round(duration.total_seconds() / 60)


def _state(overview: Overview) -> str | None:
    """Return what the child is doing, unknown before the first record."""
    if overview.current is not None:
        return overview.current.sleep_type.value
    return STATE_AWAKE if overview.since is not None else None


def _suggestion_attributes(overview: Overview) -> dict[str, Any] | None:
    """Return the details of the suggested sleep."""
    if (suggestion := overview.suggestion) is None:
        return None
    return {
        "sleep_type": suggestion.sleep_type.value,
        "earliest": suggestion.earliest,
        "latest": suggestion.latest,
        "basis": suggestion.basis.value,
    }


@dataclass(frozen=True, kw_only=True)
class SchlummerSensorDescription(SensorEntityDescription):
    """Describes a sensor."""

    value: Callable[[Overview], StateType | datetime]
    attributes: Callable[[Overview], dict[str, Any] | None] = lambda _: None


def _duration_sensor(
    key: str,
    value: Callable[[Overview], int | None],
    state_class: SensorStateClass,
    *,
    enabled: bool = True,
) -> SchlummerSensorDescription:
    """Describe a sensor for a duration."""
    return SchlummerSensorDescription(
        key=key,
        translation_key=key,
        device_class=SensorDeviceClass.DURATION,
        native_unit_of_measurement=UnitOfTime.MINUTES,
        state_class=state_class,
        entity_registry_enabled_default=enabled,
        value=value,
    )


# The values of today start again at midnight, which is what a total stands for
SENSORS: Final = (
    SchlummerSensorDescription(
        key="state",
        translation_key="state",
        device_class=SensorDeviceClass.ENUM,
        options=[STATE_AWAKE, SleepType.NAP.value, SleepType.NIGHT.value],
        value=_state,
    ),
    SchlummerSensorDescription(
        key="since",
        translation_key="since",
        device_class=SensorDeviceClass.TIMESTAMP,
        value=lambda overview: overview.since,
    ),
    SchlummerSensorDescription(
        key="next_sleep",
        translation_key="next_sleep",
        device_class=SensorDeviceClass.TIMESTAMP,
        value=lambda overview: (
            overview.suggestion.suggested if overview.suggestion else None
        ),
        attributes=_suggestion_attributes,
    ),
    SchlummerSensorDescription(
        key="bedtime",
        translation_key="bedtime",
        device_class=SensorDeviceClass.TIMESTAMP,
        value=lambda overview: (
            overview.suggestion.bedtime if overview.suggestion else None
        ),
    ),
    SchlummerSensorDescription(
        key="wake_up",
        translation_key="wake_up",
        device_class=SensorDeviceClass.TIMESTAMP,
        value=lambda overview: overview.wake_up.expected if overview.wake_up else None,
        attributes=lambda overview: (
            {
                "earliest": overview.wake_up.earliest,
                "latest": overview.wake_up.latest,
                "original": overview.wake_up.original,
            }
            if overview.wake_up
            else None
        ),
    ),
    _duration_sensor(
        "today_awake",
        lambda overview: _minutes(overview.today.awake),
        SensorStateClass.TOTAL,
        # Changes every minute while the child is awake, which fills the history
        enabled=False,
    ),
    _duration_sensor(
        "today_nap_sleep",
        lambda overview: _minutes(overview.today.nap_sleep),
        SensorStateClass.TOTAL,
    ),
    SchlummerSensorDescription(
        key="today_naps",
        translation_key="today_naps",
        state_class=SensorStateClass.TOTAL,
        value=lambda overview: overview.today.naps,
    ),
    _duration_sensor(
        "last_night_sleep",
        lambda overview: (
            _minutes(overview.last_night.net_sleep) if overview.last_night else None
        ),
        SensorStateClass.MEASUREMENT,
    ),
    _duration_sensor(
        "last_night_awake",
        lambda overview: (
            _minutes(overview.last_night.awake) if overview.last_night else None
        ),
        SensorStateClass.MEASUREMENT,
    ),
    SchlummerSensorDescription(
        key="last_night_interruptions",
        translation_key="last_night_interruptions",
        state_class=SensorStateClass.MEASUREMENT,
        value=lambda overview: (
            overview.last_night.interruptions if overview.last_night else None
        ),
    ),
    _duration_sensor(
        "last_settling",
        lambda overview: _minutes(overview.last_settling),
        SensorStateClass.MEASUREMENT,
    ),
    SchlummerSensorDescription(
        key="last_caregiver",
        translation_key="last_caregiver",
        value=lambda overview: overview.last_caregiver,
    ),
)


def _measured_on(kind: MeasurementKind) -> Callable[[Overview], dict[str, Any] | None]:
    """Return a function that tells when the value was measured."""

    def attributes(overview: Overview) -> dict[str, Any] | None:
        growth = overview.growth.get(kind)
        return {"measured_on": growth.day} if growth else None

    return attributes


def _growth_sensor(
    kind: MeasurementKind, device_class: SensorDeviceClass, unit: str, precision: int
) -> SchlummerSensorDescription:
    """Describe a sensor for a measurement."""

    def value(overview: Overview) -> float | None:
        growth = overview.growth.get(kind)
        return growth.value if growth else None

    return SchlummerSensorDescription(
        key=kind.value,
        translation_key=kind.value,
        device_class=device_class,
        native_unit_of_measurement=unit,
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=precision,
        value=value,
        attributes=_measured_on(kind),
    )


def _percentile_sensor(kind: MeasurementKind) -> SchlummerSensorDescription:
    """Describe a sensor for the percentile of a measurement."""

    def value(overview: Overview) -> float | None:
        growth = overview.growth.get(kind)
        if growth is None or growth.percentile is None:
            return None
        return round(growth.percentile, 1)

    return SchlummerSensorDescription(
        key=f"{kind.value}_percentile",
        translation_key=f"{kind.value}_percentile",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=0,
        value=value,
        attributes=_measured_on(kind),
    )


GROWTH_SENSORS: Final = (
    _growth_sensor(
        MeasurementKind.WEIGHT, SensorDeviceClass.WEIGHT, UnitOfMass.KILOGRAMS, 2
    ),
    _growth_sensor(
        MeasurementKind.HEIGHT, SensorDeviceClass.DISTANCE, UnitOfLength.CENTIMETERS, 1
    ),
)
# Only for children whose sex is known
PERCENTILE_SENSORS: Final = (
    _percentile_sensor(MeasurementKind.WEIGHT),
    _percentile_sensor(MeasurementKind.HEIGHT),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SchlummerConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the sensors of every child."""
    for child_id, manager in entry.runtime_data.children.items():
        descriptions = [*SENSORS, *GROWTH_SENSORS]
        if manager.settings.sex is not None:
            descriptions += PERCENTILE_SENSORS
        async_add_entities(
            (SchlummerSensor(manager, description) for description in descriptions),
            config_subentry_id=child_id,
        )


class SchlummerSensor(SchlummerEntity, SensorEntity):
    """Shows one value of the overview."""

    entity_description: SchlummerSensorDescription

    @property
    @override
    def native_value(self) -> StateType | datetime:
        """Return the current value."""
        return self.entity_description.value(self._manager.overview)

    @property
    @override
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Return the details that belong to the value."""
        return self.entity_description.attributes(self._manager.overview)

    @property
    @override
    def last_reset(self) -> datetime | None:
        """Return the start of the day for the totals of today."""
        if self.entity_description.state_class is not SensorStateClass.TOTAL:
            return None
        return dt_util.start_of_local_day(self._manager.overview.today.day)
