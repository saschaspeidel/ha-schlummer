# Schlummer

Schlummer is a local sleep tracker for children, for Home Assistant 2026.12.2 or later.

> **In development.** All planned functions work, the first release is being prepared.

The suggested sleep times are rough guidance, not medical advice.

## Card

The card comes with the integration, there is nothing to add to the dashboard
resources. Add the card **Schlummer** to a dashboard and select a child. Use one card
per child.

- Large buttons for what happens now. The length of an interruption can be changed or
  the interruption undone with one tap, right away or later.
- The caregiver linked to the signed-in user is preselected. Another tap changes it.
- Time awake, naps, night sleep and interruptions of today.
- The last 7 days as a timeline. Select a day to see, edit or delete its entries.
- Weight and height as a chart with the percentiles of the WHO.
- Export of a period as CSV, for example for the pediatrician.

All times are in the time zone of Home Assistant. Every section can be hidden in the
visual editor or in YAML:

```yaml
type: custom:schlummer-card
device_id: 0123456789abcdef0123456789abcdef # The visual editor fills it in
name: Kind A # Optional, instead of the name of the device
show_actions: true
show_caregiver: true
show_sound: true
show_suggestion: true
show_today: true
show_history: true
show_growth: true
show_export: true
```

## Entities

Every child is a device with these entities:

- **Asleep**, a binary sensor for your own automations. It stays on during an
  interruption and turns off when the child gets up.
- Buttons for **Fell asleep**, **Interruption** and **Got up**.
- Sensors for the state, awake or asleep since, the next suggested sleep, the expected
  bedtime, the time awake and the naps of today, the last night, and who last put the
  child to bed.
- Sensors for the latest **weight** and **height**, with the day of the measurement as an
  attribute. If the sex is set, there are also sensors for both percentiles.

## Actions

`start_sleep`, `add_interruption`, `undo_interruption` and `end_sleep` record what
happens now. `create_sleep`, `update_sleep` and `delete_sleep` change the records
afterwards. All of them return the sleep phase if you ask for a response. `start_sound`
and `stop_sound` control the sound. `create_measurement`, `update_measurement` and
`delete_measurement` manage weight and height. `export_csv` returns the CSV text of a
period as its response.

## Notifications

Schlummer can tell several recipients before the suggested sleep. There is at most one
message per suggestion. In the companion app, the message has a button **Fell asleep**
and disappears as soon as the child sleeps. During the quiet hours nothing is sent. If
the suggestion is still valid afterwards, the message follows.

At the same time, the event `schlummer_tired` is fired, even without recipients and
during quiet hours. Its data are `device_id`, `name`, `type` (`nap` or `night`),
`earliest`, `suggested` and `latest`.

## Sound to fall asleep

Select a media player and an audio file from the media of Home Assistant in the settings
of the child. No sounds are included.

- The sound starts from the card, with the action `start_sound`, or automatically when the
  child falls asleep. The timer stops it, also after a restart of Home Assistant.
- Schlummer sets the volume before it plays anything and never above the maximum. If
  somebody turns the player up during the sound, it is set back. A player whose volume
  cannot be set is not used.
- Afterwards the previous volume returns, but only once the player has really stopped.
- If the player can repeat, the file is repeated. Otherwise use a file as long as the
  timer.
- At night, a quieter volume applies, and a light that is on can be dimmed. A light that
  is off stays off.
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

The card offers the file as a download with a link that is only valid for the signed-in
user and expires after 30 seconds. Schlummer never stores an export on the server.

## How it calculates

- Net sleep is the time between falling asleep and getting up, minus all interruptions.
- Sleep that starts in the night of the child, or up to 30 minutes before it, is night
  sleep. It counts for the day on which the child gets up. A nap counts for the day on
  which it starts.
- If a child gets up at night and falls asleep again, the time between is time awake at
  night.
- The next sleep is due after a wake window that depends on the age. For children born
  at least three weeks early, the corrected age is used up to 24 months. You can set
  your own wake window.
- The expected bedtime assumes naps as long as those of the last seven days, or one hour
  if fewer than three naps were recorded. If another nap is ahead, it is at most one
  hour after the start of the night.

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

## Data

- All data stays in Home Assistant. There is no cloud and no telemetry.
- Records are stored in the `.storage` folder and are part of every Home Assistant backup.
- Removing a child keeps its records. A repair lets you restore the child or delete the
  records permanently.
- Removing the integration keeps the records as well. Set it up again to restore or
  delete them.

## Development

Python 3.14 and [uv](https://docs.astral.sh/uv/) are required.

```shell
uv venv --python 3.14
source .venv/bin/activate
uv pip install -r requirements_test.txt
ruff format --check . && ruff check . && mypy && pytest
```

The card is written in TypeScript and needs Node.js 24. The build writes the finished
file into the integration. It is part of the repository, so commit it as well.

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
