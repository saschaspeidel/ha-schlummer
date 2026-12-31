# Schlummer

[Deutsch](README.de.md)

Schlummer records the sleep of your children in Home Assistant, suggests when the next
sleep is due and shows everything on a page of its own and in a card for your dashboards.
All data stays at home.

- One tap for laying down, falling asleep, an interruption and getting up, made for one hand at
  night
- Several children and several caregivers, live on every device
- A page in the sidebar with the whole history, a card for the dashboard
- Expected time to wake up, for naps and for the night
- Suggested next sleep and bedtime, learned from the last 14 days, or based on the age at first
- Message before a child gets tired, sound to fall asleep that starts with laying
  down, for the whole night if you like
- Weight and height with the percentiles of the WHO, export as CSV
- A binary sensor **Asleep** for your own automations

The suggested sleep times are rough guidance, not medical advice.

<img src="docs/page.png" alt="The page with the history of a week and the entries of a day" width="720">

## Installation

Schlummer needs Home Assistant 2026.12.2 or later.

[![Open the repository in the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=saschaspeidel&repository=ha-schlummer&category=integration)

1. Select the button above. Or open **Settings > Marketplace**, select **Add from link**
   and enter `https://github.com/saschaspeidel/ha-schlummer`.
2. Install Schlummer and restart Home Assistant.

Without the Marketplace, copy the folder `custom_components/schlummer` of the
[latest release](https://github.com/saschaspeidel/ha-schlummer/releases/latest) into the
folder `custom_components` of your configuration and restart Home Assistant.

## Setup

[![Set up Schlummer.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=schlummer)

1. Open **Settings > Devices & services**, select **Add integration** and search for
   Schlummer.
2. Enter the name and the date of birth of your first child. Everything else is optional
   or has a default that you can change at any time.
3. Open [Schlummer](#page) in the sidebar, or add the [card](#card) to a dashboard.

You can add, edit and remove children on the page of the integration. These settings
exist per child:

### Settings: Child

| Field | Meaning |
| --- | --- |
| Name | Required. What the child is called in the card, in messages and as a device. |
| Date of birth | Required. The age, the guide values for the wake window and the percentiles are based on it. |
| Due date | Optional. For children born early, Schlummer then uses the corrected age. |
| Sex | Optional. Only used for the WHO growth percentiles. Without it, no percentiles are shown. |

### Settings: Sleep

| Field | Meaning |
| --- | --- |
| Night starts at | Sleep that starts up to 30 minutes before this time, or later, is night sleep. Default: 19:00. |
| Night ends at | From this time on, sleep is a nap again. Default: 07:00. |
| Shortest wake window | Optional. Time awake after which the child can sleep again at the earliest. |
| Longest wake window | Optional. Time awake after which the child should sleep again at the latest. |
| No longer takes naps | Schlummer then only suggests a time for the night. Default: off. |
| Default length of an interruption | Used when you count an interruption with a single tap. You can change it afterwards. Default: 5 min. |

### Settings: Caregivers

| Field | Meaning |
| --- | --- |
| Caregivers | Optional. You can choose from them in the card when the child falls asleep. |

### Settings: Notifications

| Field | Meaning |
| --- | --- |
| Notify before the next sleep | Sends a message to the recipients before the child gets tired. The reminder for weight and height does not depend on it. Default: off. |
| Recipients | In the companion app, the message has a button "Fell asleep". |
| Lead time | The message is sent this long before the suggested sleep. Default: 15 min. |
| Reminder for weight and height | This many days after the latest measurement, the same recipients get a reminder, during the day and outside of the quiet hours. 0 turns it off. Default: 30 days. |
| Quiet hours start at | Optional. No message is sent during the quiet hours. |
| Quiet hours end at | Optional. A held back message is still sent afterwards if the suggestion is still valid. |

### Settings: Sound to fall asleep

| Field | Meaning |
| --- | --- |
| Media player | Home Assistant must be able to set the volume of the player. |
| Sound | An audio file from the media of Home Assistant. If the player cannot repeat, the sound ends with the file. |
| Start automatically | Starts the sound with "Lay down", or with "Fell asleep" if you skip "Lay down". Otherwise, start it in the card or with the action "start_sound". Default: on. |
| Longest duration | The sound plays for this long at most if nobody taps "Fell asleep" or "Did not work". Afterwards, the previous volume is restored. Default: 60 min. |
| Go on after falling asleep | From "Fell asleep" on. 0 stops the sound right away. A timer that you choose in the card has priority. Default: 10 min. |
| Go on until getting up | Never, only for night sleep, or for every sleep. Applies instead of the time after falling asleep. The sound ends with "Got up", after 16 hours at the latest. Default: never. |
| Fade out | The sound gets quieter this long before the end. 0 turns the fading off. Default: 0 min. |
| Volume during the day | Used when the sound starts outside of the night. Default: 15 %. |
| Volume at night | Used when the sound starts in the night of the child. Default: 10 %. |
| Maximum volume | If somebody turns up the player during the sound, Schlummer sets it back to this value. Default: 30 %. |
| Light to dim at night | Optional. Dimmed when the sound starts at night. A light that is off stays off. |
| Brightness of the light | The light is dimmed to this value. Default: 10 %. |

## Putting to bed

Three buttons accompany falling asleep, in the card and on the page. You do not need a media
player for that.

1. **Lay down** begins to put the child to bed and, if set up, starts the
   [sound](#sound-to-fall-asleep). The child still counts as awake, and the card shows how long it
   has taken so far.
2. **Fell asleep** starts the sleep. Schlummer remembers how long it took to fall asleep and
   shows it with the entry. The sound goes on for as long as you have set.
3. **Did not work** stops both without recording any sleep.

**Lay down** is optional: you can always tap **Fell asleep** right away. If you forget the
second tap, it ends after three hours without an entry. When the child was laid down can be
added, changed and removed in every entry.

## Page

**Schlummer** in the sidebar shows all children. Switch between them at the top.

- **Today** has the large buttons, the next sleep or the expected wake-up, and all entries of
  today.
- **History** goes back week by week, or to any day. Select a day to see, edit or delete its
  entries.
- **Growth** shows weight and height with the percentiles of the WHO.
- The menu at the top right has the import and the export as CSV, and the settings.

Every child has an address of its own, so you can bookmark it. To hide the page, edit the
sidebar in your user profile.

## Card

The card is for your dashboard: it shows if the child is awake or asleep, has the large
buttons and tells the next sleep or the expected wake-up. A tap on the name opens the page of
the child with everything else.

<img src="docs/card.png" alt="The card with the state, the large buttons and the next sleep" width="390">

The card comes with the integration, there is nothing to add to the dashboard
resources. Add the card **Schlummer** to a dashboard and select a child. Use one card
per child.

The length of an interruption can be changed or the interruption undone with one tap, right
away or later. All times are in the time zone of Home Assistant.

If you want more on the dashboard, show these sections in the visual editor or in YAML:

- The age, and the sound to fall asleep with its timer.
- The caregivers. The one linked to the signed-in user is preselected, another tap changes it.
  The preselection also applies while the section is hidden.
- Time awake, naps, night sleep and interruptions of today.
- The last 7 days as a timeline. Select a day to see, edit or delete its entries.
- Weight and height as a chart with the percentiles of the WHO.
- Import and export as CSV, for example for the pediatrician.

```yaml
type: custom:schlummer-card
device_id: 0123456789abcdef0123456789abcdef # The visual editor fills it in
name: Anton # Optional, instead of the name of the device
show_age: false
show_actions: true
show_caregiver: false
show_sound: false
show_suggestion: true
show_today: false
show_history: false
show_growth: false
show_export: false
```

A section that the YAML does not mention is shown. Cards from before version 1.7.0 therefore
keep all their sections.

## Entities

Every child is a device with these entities:

- **Asleep**, a binary sensor for your own automations. It stays on during an
  interruption and turns off when the child gets up.
- **Settling**, a binary sensor. It is on from "Lay down" to "Fell asleep" or "Did not work", with
  the start as an attribute. "Asleep" stays off meanwhile.
- Buttons for **Lay down**, **Did not work**, **Fell asleep**, **Interruption** and **Got up**.
- Sensors for the state, awake or asleep since, the next suggested sleep, the expected
  bedtime, the expected wake-up while the child is asleep, the time awake and the naps of today, the
  last night, how long it last took to fall asleep, and who last put the child to bed.
- The sensor for the time awake of today changes every minute. In new installations it is
  disabled, and you can enable it in the settings of the entity.
- Sensors for the latest **weight** and **height**, with the day of the measurement as an
  attribute. If the sex is set, there are also sensors for both percentiles.

## Actions

| Action | Purpose |
| --- | --- |
| `schlummer.lay_down`, `cancel_settling` | Begin to put the child to bed, or stop without any sleep |
| `start_sleep`, `add_interruption`, `undo_interruption`, `end_sleep` | Record what happens now |
| `create_sleep`, `update_sleep`, `delete_sleep` | Add, change and delete sleep phases afterwards |
| `create_measurement`, `update_measurement`, `delete_measurement` | Manage weight and height |
| `start_sound`, `stop_sound` | Control the sound |
| `export_csv` | Returns the CSV text of a period as its response |

The actions for sleep and measurements return the entry if you ask for a response.

### Fields of the actions

| Field | Used by | Meaning |
| --- | --- | --- |
| `device_id` | all | Required. The child, as a device. |
| `caregiver` | `lay_down` | Name of the person who puts the child to bed. Leave it out to choose the person linked to the user. |
| `caregiver` | `start_sleep` | Name of the person who put the child to bed. Without it, the one from laying down applies, or else the person linked to the user. |
| `caregiver` | `create_sleep`, `update_sleep` | Name of the person who put the child to bed. An empty text clears the field. |
| `duration` | `add_interruption` | Duration in minutes. Without it, the default of the child applies. |
| `duration` | `start_sound` | Time until the stop in minutes. Without it, the setting of the child applies. |
| `interruption_id` | `undo_interruption` | Only undo this interruption instead of the last one. |
| `start` | `create_sleep` | Required. When the child fell asleep. |
| `start` | `update_sleep` | When the child fell asleep. |
| `type` | `create_sleep` | Without a type, it follows from the start and the night of the child. |
| `type` | `update_sleep` | Nap or night sleep. |
| `end` | `create_sleep`, `update_sleep` | When the child got up. Without an end, the sleep is still running. |
| `laid_down` | `create_sleep`, `update_sleep` | When somebody began to put the child to bed. It tells how long it took to fall asleep. An empty text clears the field. |
| `interruptions` | `create_sleep`, `update_sleep` | List of interruptions, each with a time and a duration in minutes. It replaces the existing list. |
| `note` | `create_sleep`, `update_sleep` | Any text, up to 1000 characters. |
| `location` | `create_sleep` | Where the child slept. Without it, in bed. |
| `location` | `update_sleep` | Where the child slept. |
| `sleep_id` | `update_sleep`, `delete_sleep` | Required. ID of the sleep phase, from the response of another action. |
| `revision` | `update_sleep`, `delete_sleep`, `update_measurement`, `delete_measurement` | If set, the action fails if the entry has been changed since this revision. |
| `day` | `create_measurement` | Day of the measurement. Today, if not specified. |
| `day` | `update_measurement` | Day of the measurement. |
| `weight` | `create_measurement`, `update_measurement` | Weight in kilograms. |
| `height` | `create_measurement`, `update_measurement` | Height in centimeters. |
| `measurement_id` | `update_measurement`, `delete_measurement` | Required. ID of the measurement from the response of another action. |
| `first` | `export_csv` | Required. Start of the period. |
| `last` | `export_csv` | End of the period. Today, if not specified. |

## Examples

The entity IDs depend on the name of the child and the language of Home Assistant. With
the language German, `binary_sensor.anton_asleep` is `binary_sensor.anton_schlaft`.

### Mute the doorbell while a child is asleep

```yaml
alias: Mute the doorbell while a child is asleep
mode: queued
triggers:
  - trigger: state
    entity_id:
      - binary_sensor.anton_asleep
      - binary_sensor.paula_asleep
    to: ["on", "off"]
actions:
  - if:
      - condition: state
        entity_id:
          - binary_sensor.anton_asleep
          - binary_sensor.paula_asleep
        match: any
        state: "on"
    then:
      - action: switch.turn_off
        target:
          entity_id: switch.doorbell_chime
    else:
      - action: switch.turn_on
        target:
          entity_id: switch.doorbell_chime
```

### Dim the hallway light while a child is asleep

```yaml
alias: Hallway light with motion
triggers:
  - trigger: state
    entity_id: binary_sensor.hallway_motion
    to: "on"
actions:
  - action: light.turn_on
    target:
      entity_id: light.hallway
    data:
      brightness_pct: "{{ 10 if is_state('binary_sensor.anton_asleep', 'on') else 100 }}"
```

### Start the vacuum only when nobody is asleep

It waits up to four hours, then it skips the day.

```yaml
alias: Vacuum when nobody is asleep
triggers:
  - trigger: time
    at: "10:00:00"
actions:
  - wait_template: >
      {{ is_state('binary_sensor.anton_asleep', 'off')
         and is_state('binary_sensor.paula_asleep', 'off') }}
    timeout: "04:00:00"
    continue_on_timeout: false
  - action: vacuum.start
    target:
      entity_id: vacuum.robot
```

### Dashboard

[examples/dashboard.yaml](examples/dashboard.yaml) is a complete dashboard for two
children. Create a new dashboard, open its raw configuration editor and paste the file.

## Notifications

Schlummer can tell several recipients before the suggested sleep. There is at most one
message per suggestion. In the companion app, the message has a button **Fell asleep**
and disappears as soon as you lay the child down or it sleeps. During the quiet hours nothing is sent. If
the suggestion is still valid afterwards, the message follows.

At the same time, the event `schlummer_tired` is fired, even without recipients and
during quiet hours, but not while somebody puts the child to bed. Its data are `device_id`, `name`, `type` (`nap` or `night`),
`earliest`, `suggested` and `latest`.

### Reminder for weight and height

The same recipients can get a reminder when the latest measurement is too old, after 30 days
by default. Set the days in the settings of the child, 0 turns it off. It arrives between
9:00 and 19:00 and outside of the quiet hours. In the companion app, it disappears after the
next entry. If it is ignored, it comes again after the same time. Without any measurement,
there is no reminder.

## Sound to fall asleep

Select a media player and an audio file from the media of Home Assistant in the settings
of the child. No sounds are included.

- The sound starts automatically with **Lay down**, from the card or with the action
  `start_sound`. If you skip **Lay down**, it starts with **Fell asleep**.
- After **Fell asleep**, it goes on for as long as you have set, or until the child gets up.
  **Did not work** stops it right away. If nobody taps, it stops after the longest duration.
  All of this also works after a restart of Home Assistant.
- If the sound has already ended when the child falls asleep, it does not start again.
- Schlummer sets the volume before it plays anything and never above the maximum. If
  somebody turns the player up during the sound, it is set back. A player whose volume
  cannot be set is not used.
- Afterwards the previous volume returns, but only once the player has really stopped.
- If the player can repeat, the file is repeated. Otherwise the sound ends with the
  file, so choose a long one.
- At night, a quieter volume applies, and a light that is on can be dimmed. A light that
  is off stays off.
- If the player does not stop, the card and the action tell you. Schlummer tries it again
  every minute, five times in total.
- Problems with the player never prevent the sleep from being recorded. The card shows
  the reason.

## Weight and height

Record weight in kilograms, height in centimeters or both, once per day. The chart shows
the percentiles P3, P15, P50, P85 and P97 of the
[WHO Child Growth Standards](https://www.who.int/tools/child-growth-standards/standards)
from birth to five years. The percentile of a value tells how many percent of all
children of the same age and sex are at or below it. Without the sex in the settings of
the child, there are no percentiles.

- For children born at least three weeks early, the corrected age is used up to 24
  months, as for the wake windows.
- The WHO standards are for children measured lying down before the age of two and
  standing afterwards. That is why the lines for the height drop slightly at that age.
- A single percentile says little. Ask your pediatrician if you are worried.

The values come from the package [anthro](https://github.com/WorldHealthOrganization/anthro)
of the World Health Organization, commit `b776d8a`, © World Health Organization, under
the GPL-3.0. They are bundled unchanged in
`custom_components/schlummer/data/who_growth.json`, and the tests compare the results
with the percentile tables the WHO publishes. The WHO does not endorse Schlummer.

## CSV format

The export has one row per sleep phase, followed by one row per measurement of the
period. A night belongs to the day on which the child gets up. The file is encoded in
UTF-8 and separated by commas. If a spreadsheet puts everything into one column, use its
import function and select the comma.

| Column | Content |
| --- | --- |
| `record` | `sleep` or `measurement` |
| `type` | `nap` or `night`, only for sleep |
| `start` | Start of the sleep like `2026-12-01 19:30:00+01:00`, or day of the measurement like `2026-12-01` |
| `end` | End of the sleep, empty while it is running |
| `net_minutes`, `awake_minutes` | Calculated, empty while the sleep is running |
| `interruption_count` | Number of interruptions |
| `interruptions` | Start and minutes of every interruption, like `2026-12-01 23:15:00+01:00/5`, separated by `; ` |
| `location` | `bed`, `stroller`, `car`, `carrier` or `other` |
| `caregiver`, `note` | Free text. An apostrophe in front of `=`, `+`, `-` or `@` keeps spreadsheets from running it as a formula |
| `weight_kg`, `height_cm` | Measured values with a decimal point |
| `weight_percentile`, `height_percentile` | Calculated, empty without the sex or after five years |
| `laid_down` | When the child was laid down, empty if unknown |

The card offers the file as a download with a link that is only valid for the signed-in
user and expires after 30 seconds. Schlummer never stores an export on the server.

### Import

The page and the card read the same format. Select **Import CSV**, choose a file and check the preview,
which shows what will be added and which lines have problems. Nothing is saved before you
confirm.

- Create a backup of Home Assistant before. An import cannot be undone in one step.
- An import only adds. Existing entries are never changed, and entries that are already
  recorded are skipped. So you can import the same file again.
- Only `record` and `start` are required as columns, and `end` for every sleep. Calculated
  columns are ignored. Without `type`, it follows from the start and the night of the child.
- A time without an offset is in the time zone of Home Assistant.
- The separator can be a comma or a semicolon, the encoding has to be UTF-8.

To move from another app, convert its export to this format. A minimal file:

```csv
record,start,end,type,interruptions,weight_kg
sleep,2026-12-01 19:30,2026-12-02 06:45,night,2026-12-01 23:15/5; 2026-12-02 03:00/10,
sleep,2026-12-02 12:15,2026-12-02 13:40,nap,,
measurement,2026-12-02,,,,11.4
```

## How it calculates

- Net sleep is the time between falling asleep and getting up, minus all interruptions.
- Sleep that starts in the night of the child, or up to 30 minutes before it, is night
  sleep. It counts for the day on which the child gets up. A nap counts for the day on
  which it starts.
- If a child gets up at night and falls asleep again, the time between is time awake at
  night.
- The next sleep is learned from the last 14 days. Schlummer looks at the times when the
  child was awake after as many naps as today, and whether a nap or the night followed.
  The suggestion is the middle of these times. For the night, the usual time of day counts
  as much as the time awake, so a late nap moves the bedtime by half as much. The range
  leaves out the earliest and the latest fifth of the days.
- With fewer than five comparable days, the wake window for the age from the table applies.
  For children born at least three weeks early, the corrected age is used up to 24 months.
- If you set your own wake window, it always applies, before naps and before the night, and
  nothing is learned. The card shows what the suggestion is based on.
- The expected wake-up is also learned from the last 14 days. A nap is compared with the
  same nap of the other days, or with all naps if there are fewer than five. For the night,
  the usual time in the morning counts as much as the length. If the child sleeps longer
  than usual, only days with even longer sleep count, if there are at least three. The card
  then also shows what was expected when the child fell asleep. With
  fewer than five naps or nights, there is no forecast.
- The expected bedtime assumes naps as long as those of the last seven days, or one hour
  if fewer than three naps were recorded. If another nap is ahead and
  nothing has been learned yet, it is at most one hour after the start of the night.

| Age | Wake window |
| --- | --- |
| Under 2 months | 45 to 90 min |
| 2 to under 4 months | 75 to 120 min |
| 4 to under 6 months | 105 to 150 min |
| 6 to under 9 months | 135 to 195 min |
| 9 to under 12 months | 180 to 240 min |
| 12 to under 18 months | 210 to 300 min |
| From 18 months | 300 to 360 min |

There is no uniform medical standard for these values and little evidence behind them.
They were compared with the ranges of the
[Cleveland Clinic](https://health.clevelandclinic.org/wake-windows-by-age),
[Craig Canapari, MD](https://drcraigcanapari.com/wake-windows) and
[Care.com](https://www.care.com/c/wake-windows-by-age/).

## Troubleshooting

| Problem | Solution |
| --- | --- |
| The card says "Configuration error" | Reload the page. This happens if the page was opened while Home Assistant was still starting. In the companion app, close the app completely or clear the frontend cache in its debugging settings. |
| The card or the page says that it is outdated | Select **Reload**. The browser still has the previous version. |
| Schlummer is missing in the sidebar | It appears after a restart of Home Assistant and a reload of the page. It could also be hidden in your user profile. |
| The card says that Schlummer is not running | Check **Settings > Devices & services > Schlummer**. An error there tells the reason. If the child was removed, select another one in the settings of the card. |
| No caregiver is preselected | Link the person to the user in **Settings > People**, and select this person for a caregiver of the child. |
| No next sleep is shown | There is none while the child is asleep and before the first recorded sleep. |
| No percentiles are shown | Set the sex in the settings of the child. The WHO tables end at five years. |
| No message arrives | Check the recipients and the quiet hours. There is no message if the child sleeps or the suggestion has already passed. |
| The sound does not start | The card shows the reason. The player must be reachable and let Home Assistant set its volume. |
| "The records were written by a newer version" | An older version of Schlummer was installed afterwards. Install the newer one again, nothing is lost. |

To report a problem, open an [issue](https://github.com/saschaspeidel/ha-schlummer/issues)
and attach the diagnostics from the menu of the integration. They contain the times of
the last 20 sleep phases, but no names, dates of birth, notes or measured values.

## Known limitations

- Sleep has to be recorded by hand or by your own automations. Schlummer does not detect it.
- Learned suggestions and the expected wake-up need at least five comparable days, and
  some days to adapt to a change such as an illness or a journey.
- A child has one running sleep at a time and one measurement per day.
- The sound needs a player whose volume Home Assistant can set. One light can be dimmed.
- The WHO percentiles end at five years.
- The button in a message and removing old messages need the companion app.
- Every user of Home Assistant can see and change the records of all children.

## Data

- All data stays in Home Assistant. There is no cloud and no telemetry.
- Records are stored in the `.storage` folder and are part of every Home Assistant backup.
- Removing a child keeps its records. A repair lets you restore the child or delete the
  records permanently.
- Removing the integration keeps the records as well. Set it up again to restore or
  delete them.

### Removing Schlummer

1. To delete the records too, first remove every child on the page of the integration. Then
   open **Settings > Repairs** and select **Delete records permanently** for each of them.
   This cannot be undone.
2. Open **Settings > Devices & services > Schlummer** and select **Delete** in the menu.
3. Remove the cards from your dashboards.
4. Remove Schlummer in the Marketplace, or delete the folder
   `custom_components/schlummer`, and restart Home Assistant.

## Development

Python 3.14 and [uv](https://docs.astral.sh/uv/) are required.

```shell
uv venv --python 3.14
source .venv/bin/activate
uv pip install -r requirements_test.txt
ruff format --check . && ruff check . && mypy && pytest
```

The card is written in TypeScript and needs Node.js 24. The build writes the finished
files into the integration. They are part of the repository, so commit them as well.

```shell
cd frontend
npm ci
npm run check && npm test && npm run build
```

To update the WHO values, clone the package anthro and run
`python scripts/build_growth_data.py PATH_TO_ANTHRO`.

The only bundled library is [Lit](https://lit.dev) (BSD-3-Clause). Home Assistant's own
frontend is based on it, and it updates only the changed parts of the card.

## License

[GPL-3.0](LICENSE), by Sascha Speidel
