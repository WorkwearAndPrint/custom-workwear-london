#!/usr/bin/env python3
"""Sync allowedPositionIds and allowedDecorationTechniques from C2O products.csv."""

from __future__ import annotations

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PRODUCTS_JSON = ROOT / "src/data/c2o-products.json"
CODE_MAP_JSON = ROOT / "src/data/c2o-position-code-map.json"
PRODUCTS_CSV = ROOT / "csv_od_c2o/products.csv"

POSITION_ORDER = [
    "left-chest",
    "right-chest",
    "centre-chest",
    "top-chest",
    "bottom-left",
    "bottom-right",
    "left-pocket",
    "right-pocket",
    "above-left-pocket",
    "above-right-pocket",
    "left-collar",
    "right-collar",
    "back-large",
    "upper-back",
    "bottom-back",
    "shoulder-blades",
    "back-bottom-left",
    "back-bottom-right",
    "inside-back-label",
    "left-sleeve",
    "right-sleeve",
    "left-sleeve-cuff",
    "right-sleeve-cuff",
    "front-of-hat",
    "back-of-cap",
    "left-side-cap",
    "right-side-cap",
    "bucket-hat-front",
    "bucket-hat-peak",
    "front-of-bag",
    "rear-of-bag",
    "shorts-bottom-left",
    "shorts-bottom-right",
    "centre-left-leg-down",
    "centre-right-leg-down",
    "left-pocket-down",
    "right-pocket-down",
    "custom-spo",
]


def sort_positions(ids: list[str]) -> list[str]:
    order = {pid: i for i, pid in enumerate(POSITION_ORDER)}
    return sorted(ids, key=lambda x: order.get(x, 999))


def map_customisations(raw: str) -> list[str]:
    parts = [p.strip() for p in (raw or "").split(";") if p.strip()]
    techniques: list[str] = []
    if any(p == "print" or p.startswith("print_") for p in parts):
        techniques.append("print")
    if "embroidery" in parts:
        techniques.append("embroidery")
    return techniques


def map_raw_positions(raw: str, code_map: dict[str, str]) -> list[str]:
    if not raw:
        return []
    seen: set[str] = set()
    result: list[str] = []
    for code in raw.split(";"):
        code = code.strip()
        if not code:
            continue
        pos_id = code_map.get(code)
        if pos_id and pos_id not in seen:
            seen.add(pos_id)
            result.append(pos_id)
    return sort_positions(result)


def main() -> None:
    with open(CODE_MAP_JSON, encoding="utf-8") as f:
        code_map = json.load(f)

    with open(PRODUCTS_JSON, encoding="utf-8") as f:
        products = json.load(f)

    by_name = {p["name"]: p for p in products}

    csv_rows: dict[str, dict[str, str]] = {}
    with open(PRODUCTS_CSV, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            name = row["Product Name"]
            if name in by_name and name not in csv_rows:
                csv_rows[name] = row

    updated = 0
    no_positions = 0
    no_techniques = 0
    missing = 0
    technique_counts: dict[str, int] = {}
    for name, product in by_name.items():
        row = csv_rows.get(name)
        if row is None:
            missing += 1
            continue
        new_ids = map_raw_positions(row["Allowed Positions"], code_map)
        techniques = map_customisations(row["Allowed Customisations"])
        product["allowedPositionIds"] = new_ids
        product["allowedDecorationTechniques"] = techniques
        updated += 1
        if not new_ids:
            no_positions += 1
        if not techniques:
            no_techniques += 1
        key = ",".join(techniques) or "none"
        technique_counts[key] = technique_counts.get(key, 0) + 1

    with open(PRODUCTS_JSON, "w", encoding="utf-8") as f:
        json.dump(products, f, indent=2)
        f.write("\n")

    print(f"Updated {updated} products")
    if no_positions:
        print(f"  {no_positions} products have no positions in C2O CSV")
    if no_techniques:
        print(f"  {no_techniques} products have no customisation techniques")
    for key in sorted(technique_counts):
        print(f"  {key}: {technique_counts[key]}")
    if missing:
        print(f"Warning: {missing} products not found in CSV")


if __name__ == "__main__":
    main()
