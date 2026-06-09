#!/usr/bin/env python3
"""Generate printing.json positions and C2O code map from positions.csv."""

from __future__ import annotations

import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POSITIONS_CSV = ROOT / "csv_od_c2o/positions.csv"
PRINTING_JSON = ROOT / "src/data/printing.json"
CODE_MAP_JSON = ROOT / "src/data/c2o-position-code-map.json"

# C2O code -> (site id, zone) — semantic ids aligned with quote UI
C2O_CODE_CONFIG: dict[str, tuple[str, str]] = {
    "1": ("right-sleeve", "right"),
    "2": ("bottom-right", "front"),
    "3": ("right-chest", "front"),
    "4": ("centre-chest", "front"),
    "5": ("left-chest", "front"),
    "6": ("bottom-left", "front"),
    "7": ("left-sleeve", "left"),
    "8": ("back-large", "back"),
    "9": ("upper-back", "back"),
    "11": ("front-of-hat", "cap"),
    "12": ("bottom-back", "back"),
    "13": ("front-of-bag", "bag"),
    "14": ("centre-towel", "other"),
    "15": ("left-pocket", "front"),
    "16": ("right-pocket", "front"),
    "17": ("top-chest", "front"),
    "18": ("inside-back-label", "back"),
    "19": ("front-of-tie", "other"),
    "23": ("custom-spo", "other"),
    "26": ("left-side-mask", "other"),
    "27": ("right-side-mask", "other"),
    "32": ("shorts-bottom-left", "leg"),
    "33": ("shorts-bottom-right", "leg"),
    "34": ("above-left-pocket", "front"),
    "35": ("towel-centre-hood", "other"),
    "36": ("left-sleeve-cuff", "left"),
    "37": ("right-sleeve-cuff", "right"),
    "39": ("above-right-pocket", "front"),
    "40": ("bucket-hat-peak", "cap"),
    "41": ("bucket-hat-front", "cap"),
    "42": ("hem-bottom-left", "front"),
    "43": ("hem-bottom-right", "front"),
    "44": ("hem-sleeve-left", "left"),
    "45": ("hem-sleeve-right", "right"),
    "56": ("front-of-cap-3d", "cap"),
    "59": ("left-collar", "front"),
    "60": ("right-collar", "front"),
    "61": ("back-of-cap", "cap"),
    "62": ("inner-left-chest", "front"),
    "63": ("inner-left-sleeve", "left"),
    "64": ("inner-right-sleeve", "right"),
    "65": ("shoulder-blades", "back"),
    "68": ("inner-shoulder-blades", "back"),
    "69": ("inner-bottom-back", "back"),
    "72": ("right-side-cap", "cap"),
    "73": ("left-side-cap", "cap"),
    "74": ("rear-of-bag", "bag"),
    "76": ("back-bottom-left", "back"),
    "77": ("back-bottom-right", "back"),
    "78": ("centre-left-leg-down", "leg"),
    "79": ("centre-right-leg-down", "leg"),
    "80": ("left-pocket-down", "leg"),
    "81": ("right-pocket-down", "leg"),
    "82": ("left-pocket-up", "leg"),
    "83": ("right-pocket-up", "leg"),
    "84": ("left-pocket-stacked", "leg"),
    "85": ("right-pocket-stacked", "leg"),
    "86": ("centre-left-leg-up", "leg"),
    "87": ("centre-right-leg-up", "leg"),
    "88": ("centre-left-leg-stacked", "leg"),
    "89": ("centre-right-leg-stacked", "leg"),
    "92": ("cuff-left-leg-down", "leg"),
    "93": ("cuff-right-leg-down", "leg"),
    "94": ("cuff-left-leg-up", "leg"),
    "95": ("cuff-right-leg-up", "leg"),
    "96": ("cuff-left-leg-stacked", "leg"),
    "97": ("cuff-right-leg-stacked", "leg"),
    "101": ("inner-right-chest", "front"),
    "102": ("inner-top-back", "back"),
    "103": ("inner-centre-back", "back"),
}


def slugify(name: str) -> str:
    s = name.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return re.sub(r"-+", "-", s).strip("-")[:48]


def label_from_c2o(name: str) -> str:
    cleaned = name.replace("DNU-", "").replace("DNU ", "").strip()
    if cleaned.lower().startswith("bi-"):
        cleaned = cleaned[3:]
    return cleaned[:1].upper() + cleaned[1:] if cleaned else name


def main() -> None:
    c2o_names: dict[str, str] = {}
    with open(POSITIONS_CSV, newline="", encoding="latin-1") as f:
        for row in csv.DictReader(f):
            c2o_names[row["Position Code"]] = row["Position Name"]

    code_to_id: dict[str, str] = {}
    positions_by_id: dict[str, dict] = {}

    for code, name in sorted(c2o_names.items(), key=lambda x: int(x[0])):
        if code in C2O_CODE_CONFIG:
            pos_id, zone = C2O_CODE_CONFIG[code]
        else:
            if name.upper().startswith("DNU"):
                continue
            pos_id = slugify(name)
            zone = "other"

        code_to_id[code] = pos_id
        if pos_id not in positions_by_id:
            positions_by_id[pos_id] = {
                "id": pos_id,
                "label": label_from_c2o(name),
                "zone": zone,
                "printPrice": 475,
                "embroideryPrice": 549,
                "c2oCodes": [code],
            }
        else:
            positions_by_id[pos_id]["c2oCodes"].append(code)

    zone_order = {
        "front": 0,
        "back": 1,
        "left": 2,
        "right": 3,
        "cap": 4,
        "bag": 5,
        "leg": 6,
        "other": 7,
    }

    positions = sorted(
        positions_by_id.values(),
        key=lambda p: (zone_order.get(p["zone"], 99), p["label"]),
    )
    for p in positions:
        del p["c2oCodes"]

    printing = {
        "positions": positions,
        "minQuantity": 1,
        "currency": "GBP",
    }

    with open(PRINTING_JSON, "w", encoding="utf-8") as f:
        json.dump(printing, f, indent=2)
        f.write("\n")

    with open(CODE_MAP_JSON, "w", encoding="utf-8") as f:
        json.dump(code_to_id, f, indent=2, sort_keys=True)
        f.write("\n")

    print(f"Wrote {len(positions)} positions to {PRINTING_JSON}")
    print(f"Wrote {len(code_to_id)} C2O code mappings to {CODE_MAP_JSON}")


if __name__ == "__main__":
    main()
