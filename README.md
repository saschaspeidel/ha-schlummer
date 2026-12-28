# Schlummer

Schlummer is a local sleep tracker for children, for Home Assistant 2026.12.2 or later.

> **In development.** Recording sleep and the suggestions work. The card,
> notifications, sounds and growth charts are not available yet.

The suggested sleep times are rough guidance, not medical advice.

## Entities

Every child is a device with these entities:

- **Asleep**, a binary sensor for your own automations. It stays on during an
  interruption and turns off when the child gets up.
- Buttons for **Fell asleep**, **Interruption** and **Got up**.
- Sensors for the state, awake or asleep since, the next suggested sleep, the expected
  bedtime, the time awake and the naps of today, the last night, and who last put the
  child to bed.

## Actions

`start_sleep`, `add_interruption`, `undo_interruption` and `end_sleep` record what
happens now. `create_sleep`, `update_sleep` and `delete_sleep` change the records
afterwards. Every action returns the sleep phase if you ask for a response.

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

## License

[GPL-3.0](LICENSE), by Sascha Speidel
