"""Diagnostics without names, dates of birth, notes and users."""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

from typing import Any, Final

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from . import SchlummerConfigEntry
from .logic import age_in_months
from .manager import ChildManager
from .models import SleepPhase

RECENT_PHASES: Final = 20


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: SchlummerConfigEntry
) -> dict[str, Any]:
    """Return the diagnostics. Only listed values are included, nothing is copied."""
    return {
        "children": [
            _child(manager) for manager in entry.runtime_data.children.values()
        ]
    }


def _child(manager: ChildManager) -> dict[str, Any]:
    """Describe a child without telling who it is."""
    settings = manager.settings
    phases = manager.records.sleeps
    return {
        "age_in_months": age_in_months(settings, dt_util.now().date()),
        "due_date_set": settings.due_date is not None,
        "night_start": settings.night_start.isoformat(),
        "night_end": settings.night_end.isoformat(),
        "own_wake_window": settings.wake_window is not None,
        "no_naps": settings.no_naps,
        "caregivers": len(settings.caregivers),
        "notifications": settings.notifications.enabled,
        "recipients": len(settings.notifications.recipients),
        "settling": manager.settling is not None,
        "sound": settings.sound is not None,
        "sound_playing": manager.sound.session is not None,
        "sound_error": manager.sound.error,
        "sex_set": settings.sex is not None,
        "measurements": len(manager.records.measurements),
        "phases": len(phases),
        "recent_phases": [_phase(phase) for phase in phases[-RECENT_PHASES:]],
    }


def _phase(phase: SleepPhase) -> dict[str, Any]:
    """Describe a sleep phase without any free text."""
    return {
        "type": phase.sleep_type.value,
        "start": phase.start.isoformat(),
        "end": phase.end.isoformat() if phase.end else None,
        "settling_minutes": (
            (phase.start - phase.laid_down).total_seconds() / 60
            if phase.laid_down
            else None
        ),
        "interruptions": [
            item.duration.total_seconds() for item in phase.interruptions
        ],
        "location": phase.location.value if phase.location else None,
        "revision": phase.revision,
        "has_note": phase.note is not None,
        "has_caregiver": phase.caregiver_id is not None,
    }
