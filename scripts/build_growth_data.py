"""Convert the WHO tables of the R package anthro to the file Schlummer uses.

Usage: python scripts/build_growth_data.py PATH_TO_ANTHRO

Get the package from https://github.com/WorldHealthOrganization/anthro. No value
is ever typed in or changed by hand.
"""

# Author: Sascha Speidel
# Created: 2026-12-28
# SPDX-License-Identifier: GPL-3.0-only

import csv
import json
from pathlib import Path
import sys
from typing import Any, Final

TARGET: Final = Path("custom_components/schlummer/data/who_growth.json")
TABLES: Final = {"weight": "weianthro.txt", "height": "lenanthro.txt"}
SEXES: Final = {"1": "male", "2": "female"}


def read_table(path: Path) -> dict[str, dict[str, list[float]]]:
    """Return L, M and S by sex, one value for each day of age from birth on."""
    result: dict[str, dict[str, list[float]]] = {
        sex: {"l": [], "m": [], "s": []} for sex in SEXES.values()
    }
    with path.open(encoding="utf-8", newline="") as file:
        for row in csv.DictReader(file, delimiter="\t"):
            values = result[SEXES[row["sex"]]]
            if int(row["age"]) != len(values["m"]):
                raise ValueError(f"{path.name}: a day is missing before {row['age']}")
            for key, column in values.items():
                column.append(float(row[key]))
    return result


def main() -> None:
    """Write the file."""
    source = Path(sys.argv[1]) / "data-raw" / "growthstandards"
    data: dict[str, Any] = {
        "source": "WHO Child Growth Standards, from the R package anthro",
        "url": "https://github.com/WorldHealthOrganization/anthro",
        "copyright": "World Health Organization",
        "license": "GPL-3.0-only",
    }
    data |= {kind: read_table(source / name) for kind, name in TABLES.items()}
    TARGET.parent.mkdir(exist_ok=True)
    TARGET.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
