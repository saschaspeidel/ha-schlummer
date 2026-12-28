# Schlummer

Schlummer is a local sleep tracker for children, for Home Assistant 2026.12.2 or later.

> **In development.** You can add children and their settings. Recording sleep, the
> suggestions and the card are not available yet.

The suggested sleep times will be rough guidance, not medical advice.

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
