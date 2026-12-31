"""Constants for the Schlummer integration."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from datetime import timedelta
import logging
from typing import Final

DOMAIN: Final = "schlummer"
LOGGER: Final = logging.getLogger(__package__)

# Every child is a config subentry of this type and owns exactly one device.
SUBENTRY_TYPE_CHILD: Final = "child"

# Keys of the data of a child subentry. The name is the title of the subentry.
CONF_BIRTH_DATE: Final = "birth_date"
CONF_CAREGIVERS: Final = "caregivers"
CONF_DUE_DATE: Final = "due_date"
CONF_INTERRUPTION_MINUTES: Final = "interruption_minutes"
CONF_NIGHT_END: Final = "night_end"
CONF_NIGHT_START: Final = "night_start"
CONF_NO_NAPS: Final = "no_naps"
CONF_SEX: Final = "sex"
CONF_WAKE_WINDOW_MAX: Final = "wake_window_max"
CONF_WAKE_WINDOW_MIN: Final = "wake_window_min"

# Keys of one caregiver. The person ID is missing for a caregiver without a
# Home Assistant person.
CONF_CAREGIVER_ID: Final = "id"
CONF_CAREGIVER_LABEL: Final = "label"
CONF_CAREGIVER_PERSON_ID: Final = "person_id"

# Key of the person entity in the form. It is stored as a person ID, because an
# entity ID can be renamed at any time.
CONF_CAREGIVER_PERSON: Final = "person"

CONF_NOTIFY_ENABLED: Final = "notify_enabled"
CONF_NOTIFY_LEAD_MINUTES: Final = "notify_lead_minutes"
CONF_NOTIFY_MEASUREMENT_DAYS: Final = "notify_measurement_days"
CONF_NOTIFY_QUIET_END: Final = "notify_quiet_end"
CONF_NOTIFY_QUIET_START: Final = "notify_quiet_start"
CONF_NOTIFY_RECIPIENTS: Final = "notify_recipients"

CONF_SOUND_AFTER_MINUTES: Final = "sound_after_minutes"
CONF_SOUND_AUTOMATIC: Final = "sound_automatic"
CONF_SOUND_FADE_MINUTES: Final = "sound_fade_minutes"
CONF_SOUND_LIGHT: Final = "sound_light"
CONF_SOUND_LIGHT_BRIGHTNESS: Final = "sound_light_brightness"
CONF_SOUND_MEDIA: Final = "sound_media"
CONF_SOUND_MINUTES: Final = "sound_minutes"
CONF_SOUND_PLAYER: Final = "sound_player"
CONF_SOUND_UNTIL_WAKE: Final = "sound_until_wake"
CONF_SOUND_VOLUME: Final = "sound_volume"
CONF_SOUND_VOLUME_MAX: Final = "sound_volume_max"
CONF_SOUND_VOLUME_NIGHT: Final = "sound_volume_night"

SEX_FEMALE: Final = "female"
SEX_MALE: Final = "male"

DEFAULT_INTERRUPTION_MINUTES: Final = 5
DEFAULT_NIGHT_END: Final = "07:00:00"
DEFAULT_NIGHT_START: Final = "19:00:00"

DEFAULT_NOTIFY_LEAD_MINUTES: Final = 15
DEFAULT_NOTIFY_MEASUREMENT_DAYS: Final = 30

# Volumes in percent. They start low, as nobody knows how loud a player is.
DEFAULT_SOUND_AFTER_MINUTES: Final = 10
DEFAULT_SOUND_LIGHT_BRIGHTNESS: Final = 10
DEFAULT_SOUND_MINUTES: Final = 60
DEFAULT_SOUND_VOLUME: Final = 15
DEFAULT_SOUND_VOLUME_MAX: Final = 30
DEFAULT_SOUND_VOLUME_NIGHT: Final = 10

# Fired before the suggested sleep, for automations
EVENT_TIRED: Final = "schlummer_tired"

# Plausible distance between due date and birth. A child born after 21 weeks of
# pregnancy arrives about 19 weeks early, one born after 44 weeks 4 weeks late.
MAX_BORN_EARLY: Final = timedelta(weeks=19)
MAX_BORN_LATE: Final = timedelta(weeks=4)

# Prefix of the repair issue that asks what to do with the data of a removed child
ISSUE_REMOVED_CHILD: Final = "removed_child"
