# Changelog

All notable changes are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow
[Semantic Versioning](https://semver.org/).

## [1.8.0] - 2026-12-31

### Added

- Putting to bed: "Lay down" begins, "Fell asleep" starts the sleep and "Did not work" stops
  without recording any. The card, the page, buttons, actions and a binary sensor have it, also
  without a media player. "Lay down" is optional
- How long it took to fall asleep, in the entries, as a sensor and in the CSV file. The time of
  laying down can be edited
- The sound starts with "Lay down". How long it goes on after falling asleep is a setting of the
  child, up to the whole night

### Changed

- The timer in the settings of the sound is now the longest duration. Existing children keep
  their values. The sound goes on as before until you save the settings of the child
- The message before the next sleep disappears as soon as somebody lays the child down
- The records have a new format. A backup of Home Assistant is needed to return to an older
  version of Schlummer
- Use the new names of Home Assistant for the actions of media players, lights and
  notifications. The old ones will be removed in Home Assistant 2028.2

### Fixed

- The original forecast of the sensor "Expected wake-up" has a translated name

## [1.7.0] - 2026-12-31

### Added

- A tap on the name in the card opens the page of the child

### Changed

- New cards start compact, with the state, the buttons and the next sleep or the expected
  wake-up. The other sections can be shown in the editor of the card. Existing cards keep all
  their sections

## [1.6.1] - 2026-12-31

### Changed

- The tabs of the page are at the top on every screen, also on phones

### Fixed

- The header of the page stays below the status bar of a phone while scrolling

## [1.6.0] - 2026-12-31

### Added

- A page in the sidebar with all children: today, the whole history week by week, and weight
  and height. Every entry can be edited, however old it is
- Import, export and the settings are in the menu of the page

### Changed

- The dashboard card loads faster, as the dialogs and the chart are only loaded if needed

## [1.5.0] - 2026-12-31

### Added

- While the child is asleep, the card also shows when the wake-up was expected originally, if
  that has changed by five minutes or more. The sensor has it as the attribute `original`

### Fixed

- `stop_sound` and the card report it if the player does not stop or cannot be reached.
  Schlummer tries to stop it again instead of forgetting it

### Changed

- Every field of the settings has an explanation
- The sensor for the time awake of today is disabled in new installations, as it changes
  every minute. Existing installations keep it
- The README explains all settings, the fields of the actions, the known limitations and how
  to remove Schlummer

## [1.4.0] - 2026-12-29

### Added

- The card shows the age in years, months and weeks
- Reminder for weight and height some time after the latest measurement. After an update it
  is off until the settings of the child are saved again

### Changed

- New sleep takes place in bed, unless another location is chosen
- Notifications no longer depend on how the companion app stores its data

## [1.3.0] - 2026-12-29

### Added

- Expected time to wake up while the child is asleep, in the card and as a sensor

### Changed

- The length of the last interruption can be set from 1 to 10 minutes with one tap

### Fixed

- Fields for date and time were too wide on iPhones and overlapped with others

## [1.2.0] - 2026-12-28

### Changed

- The next sleep and the bedtime are learned from the last 14 days, separately for naps and
  for the night. The guide values for the age only apply until enough sleep is recorded. An
  own wake window still takes precedence.

### Added

- The card and the sensor for the next sleep show what the suggestion is based on

## [1.1.1] - 2026-12-28

### Fixed

- Sleep that starts and ends in the same minute was missing in the timeline and in the list
  of its day, so it could not be changed or deleted

## [1.1.0] - 2026-12-28

### Added

- Import of sleep and measurements from a CSV file in the format of the export, with a
  preview

## [1.0.0] - 2026-12-28

First release.

### Added

- Setup in the user interface, with one device per child
- Settings per child: dates, night, wake windows, caregivers
- Versioned local storage that is part of the Home Assistant backup
- Repair that restores or permanently deletes the records of a removed child
- Recording of sleep phases with interruptions, place, note and caregiver
- Suggestion for the next sleep and the expected bedtime, based on age
- Entities and actions for every child
- Live updates for several clients, conflict detection for simultaneous edits
- Anonymous diagnostics
- Dashboard card with the current state, large buttons, the next sleep, today's
  values and the last 7 days, including a visual editor
- Adding, changing and deleting sleep in the card
- Message before the child gets tired, with lead time, quiet hours and a button in the
  companion app, and the event `schlummer_tired` for automations
- Sound to fall asleep with a timer, fading and a maximum volume
- Weight and height with sensors, actions and a chart with the percentiles of the WHO
- Export of sleep and measurements as CSV, as a download in the card and as an action
- Documentation in English and German with examples and troubleshooting

[1.8.0]: https://github.com/saschaspeidel/ha-schlummer/releases/tag/v1.8.0
[1.7.0]: https://github.com/saschaspeidel/ha-schlummer/releases/tag/v1.7.0
[1.6.1]: https://github.com/saschaspeidel/ha-schlummer/releases/tag/v1.6.1
[1.6.0]: https://github.com/saschaspeidel/ha-schlummer/releases/tag/v1.6.0
[1.5.0]: https://github.com/saschaspeidel/ha-schlummer/releases/tag/v1.5.0
[1.4.0]: https://github.com/saschaspeidel/ha-schlummer/releases/tag/v1.4.0
[1.3.0]: https://github.com/saschaspeidel/ha-schlummer/releases/tag/v1.3.0
[1.2.0]: https://github.com/saschaspeidel/ha-schlummer/releases/tag/v1.2.0
[1.1.1]: https://github.com/saschaspeidel/ha-schlummer/releases/tag/v1.1.1
[1.1.0]: https://github.com/saschaspeidel/ha-schlummer/releases/tag/v1.1.0
[1.0.0]: https://github.com/saschaspeidel/ha-schlummer/releases/tag/v1.0.0
