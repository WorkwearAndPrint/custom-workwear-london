#!/usr/bin/env python3
"""Import Clothes2Order products into src/data/c2o-products.json (≥10 per category)."""

from __future__ import annotations

import csv
import hashlib
import json
import re
from collections import defaultdict
from pathlib import Path
from dataclasses import dataclass, field
from typing import Optional

PRODUCTS_PER_CATEGORY = 10

# C2O Trustpilot: 4.6/5 average, 29k+ company reviews (per-product scores derived from stock/core)
C2O_TRUSTPILOT_RATING = 4.6

TSHIRT_PREFERRED = [
    "Gildan Men's Ring Spun, SoftStyle T-Shirt",
    "Fruit of the Loom Original T-Shirt",
    "Stanley/Stella Unisex Creator 2.0 Iconic T-Shirt",
    "Gildan Heavy Cotton Adult T-Shirt",
    "Fruit of the Loom Iconic 195 Ringspun Premium T",
    "Anthem Organic/Vegan T-shirt",
    "AWDis Cool T-Shirt",
    "Fruit Of The Loom Men's Valueweight T-Shirt",
    "Fruit of the Loom Premium Heavyweight T-shirt",
    "Russell Classic T-Shirt",
]

CODE_MAP_PATH = Path("src/data/c2o-position-code-map.json")

SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "2XL", "XXXL", "3XL", "4XL", "5XL"]

PREMIUM_BRANDS = (
    "Gildan",
    "Fruit of the Loom",
    "Russell",
    "Stanley/Stella",
    "AWDis",
    "Portwest",
    "Regatta",
    "Henbury",
    "Pro RTX",
    "Kustom Kit",
    "Result",
    "Uneek",
    "BagBase",
    "Beechfield",
)

KIDS_PATTERN = re.compile(
    r"\b(kids?|children'?s?|baby|girlie|junior|infant|toddler)\b", re.I
)


@dataclass
class CategoryRule:
    site_id: str
    parent_id: str
    c2o_ids: set[int] = field(default_factory=set)
    include_keywords: list[str] = field(default_factory=list)
    exclude_keywords: list[str] = field(default_factory=list)
    preferred: list[str] = field(default_factory=list)
    require_all_keywords: bool = False


CATEGORY_RULES: list[CategoryRule] = [
    CategoryRule("cat-t-shirts", "cat-clothing", {15}, ["t-shirt", "tshirt"], ["polo", "rugby", "vest", "hoodie", "sweatshirt"], TSHIRT_PREFERRED),
    CategoryRule("cat-polo-shirts", "cat-clothing", {14}, ["polo"], ["t-shirt"]),
    CategoryRule("cat-hoodies", "cat-clothing", {32}, ["hoodie", "hoody", "zoodie"], ["sweatshirt"]),
    CategoryRule("cat-sweatshirts", "cat-clothing", {16}, ["sweatshirt"], ["hoodie", "hoody", "zip"]),
    CategoryRule("cat-aprons", "cat-clothing", {21}, ["apron"], []),
    CategoryRule("cat-chefs-whites", "cat-clothing", {83, 172}, ["chef"], []),
    CategoryRule("cat-jogging-bottoms", "cat-clothing", {59, 82}, ["jog", "jogging", "trackpant", "sweatpant"], []),
    CategoryRule("cat-knitwear", "cat-clothing", {175, 83}, ["jumper", "sweater", "knit", "roll neck", "cardigan"], ["fleece"]),
    CategoryRule("cat-leggings", "cat-clothing", {137}, ["legging", "tight"], []),
    CategoryRule("cat-overalls", "cat-clothing", {171, 103}, ["overall", "boilersuit", "coverall", "bib & brace"], []),
    CategoryRule("cat-rugby-shirts", "cat-clothing", {20}, ["rugby"], []),
    CategoryRule("cat-schoolwear", "cat-clothing", set(), ["school", "schoolgear", "blazer", "academy", "education", "student", "leavers"], []),
    CategoryRule("cat-scrubs", "cat-clothing", set(), ["scrub"], []),
    CategoryRule("cat-shirts", "cat-clothing", {17}, ["oxford", "blouse", "poplin"], ["t-shirt", "polo", "rugby", "sweat", "hoodie"]),
    CategoryRule("cat-shorts", "cat-clothing", {135, 59}, ["short"], ["sleeve"]),
    CategoryRule("cat-sportswear", "cat-clothing", set(), ["sport", "athletic", "performance", "wicking"], ["cap", "bag"]),
    CategoryRule("cat-suits", "cat-clothing", set(), ["suit"], []),
    CategoryRule("cat-tabards", "cat-clothing", {145, 29}, ["tabard"], []),
    CategoryRule("cat-tunics", "cat-clothing", {146, 88}, ["tunic"], []),
    CategoryRule("cat-trousers", "cat-clothing", {87}, ["trouser", "chino", "cargo"], ["short", "jog", "hi-vis", "rain"]),
    CategoryRule("cat-vests", "cat-clothing", {33}, ["tank", "vest"], ["hi-vis", "hi vis", "bodywarmer", "gilet", "fleece"]),
    CategoryRule("cat-jackets", "cat-jackets-fleeces", {18}, ["jacket"], ["fleece", "softshell", "bodywarmer", "gilet", "vest", "parka"]),
    CategoryRule("cat-fleeces", "cat-jackets-fleeces", {18}, ["fleece"], ["softshell"]),
    CategoryRule("cat-gilets", "cat-jackets-fleeces", {176, 18}, ["gilet", "bodywarmer"], ["hi-vis", "hi vis", "fleece jacket"]),
    CategoryRule("cat-softshell", "cat-jackets-fleeces", {18}, ["softshell"], []),
    CategoryRule("cat-waterproofs", "cat-jackets-fleeces", {18}, ["waterproof", "rain jacket", "rain trouser", "parka"], []),
    CategoryRule("cat-hi-vis-jackets", "cat-hi-vis", {18, 29}, ["hi-vis", "hi vis"], ["vest", "waistcoat", "polo", "trouser", "bag"]),
    CategoryRule("cat-hi-vis-polos", "cat-hi-vis", {14, 15}, ["hi-vis", "hi vis"], ["jacket", "vest", "waistcoat", "trouser", "bag", "t-shirt", "tshirt"]),
    CategoryRule("cat-hi-vis-trousers", "cat-hi-vis", {29}, ["hi-vis", "hi vis"], ["vest", "jacket", "polo", "bag"]),
    CategoryRule("cat-hi-vis-vests", "cat-hi-vis", {29}, ["hi-vis", "hi vis"], ["jacket", "polo", "trouser", "bag"]),
    CategoryRule("cat-head-protection", "cat-ppe", {195}, ["helmet", "hard hat", "bump cap"], []),
    CategoryRule("cat-eye-protection", "cat-ppe", {195}, ["goggle", "spectacle", "glasses"], []),
    CategoryRule("cat-hearing-protection", "cat-ppe", {195}, ["ear", "hearing", "defender"], []),
    CategoryRule("cat-respiratory-protection", "cat-ppe", {195}, ["mask", "respirator", "respiratory"], []),
    CategoryRule("cat-hand-protection", "cat-ppe", {195, 239}, ["glove"], []),
    CategoryRule("cat-foot-protection", "cat-ppe", {174}, ["boot", "shoe", "trainer", "safety"], []),
    CategoryRule("cat-beanies", "cat-caps-hats", {30}, ["beanie"], []),
    CategoryRule("cat-caps", "cat-caps-hats", {30}, ["cap", "hat"], ["beanie", "scarf", "trucker"]),
    CategoryRule("cat-backpacks", "cat-bags", {35}, ["backpack"], []),
    CategoryRule("cat-gym-bags", "cat-bags", {35}, ["gym", "gymsac", "duffel", "drawstring", "sport bag", "kit bag"], []),
    CategoryRule("cat-tote-bags", "cat-bags", {35}, ["tote", "shopper"], []),
    CategoryRule("cat-travel-holdalls", "cat-bags", {35}, ["holdall", "airporter", "travel"], []),
    CategoryRule("cat-other-bags", "cat-bags", {35, 29}, ["bag"], ["backpack", "holdall", "tote", "gym", "gymsac", "hi-vis", "hi vis"]),
]


def slugify(name: str) -> str:
    s = name.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return re.sub(r"-+", "-", s).strip("-")[:80]


def color_slug(color: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", color.lower()).strip("-")[:40]


def size_sort_key(size: str) -> int:
    try:
        return SIZE_ORDER.index(size)
    except ValueError:
        return 99


def load_code_map() -> dict[str, str]:
    if not CODE_MAP_PATH.exists():
        raise SystemExit(
            f"Missing {CODE_MAP_PATH} — run: python3 scripts/generate-c2o-positions.py"
        )
    with open(CODE_MAP_PATH, encoding="utf-8") as f:
        return json.load(f)


def map_positions(raw: str, code_map: dict[str, str]) -> list[str]:
    if not raw:
        return []
    ids: list[str] = []
    seen: set[str] = set()
    for code in raw.split(";"):
        code = code.strip()
        pid = code_map.get(code)
        if pid and pid not in seen:
            seen.add(pid)
            ids.append(pid)
    return ids


def map_customisations(raw: str) -> list[str]:
    """C2O Allowed Customisations → ['print'] and/or ['embroidery']."""
    parts = [p.strip() for p in raw.split(";") if p.strip()]
    techniques: list[str] = []
    if any(p == "print" or p.startswith("print_") for p in parts):
        techniques.append("print")
    if "embroidery" in parts:
        techniques.append("embroidery")
    return techniques


def name_hash(name: str) -> int:
    return int(hashlib.md5(name.encode()).hexdigest(), 16)


def derive_rating(name: str, is_core: bool, total_stock: int) -> float:
    """Per-product rating aligned with C2O Trustpilot reputation (4.6 avg)."""
    score = C2O_TRUSTPILOT_RATING - 0.15
    if is_core:
        score += 0.2
    if total_stock >= 8000:
        score += 0.12
    elif total_stock >= 3000:
        score += 0.08
    elif total_stock >= 800:
        score += 0.04
    if any(brand in name for brand in PREMIUM_BRANDS):
        score += 0.06
    jitter = (name_hash(name) % 9) * 0.01
    return round(min(4.9, score + jitter), 1)


def derive_review_count(name: str, is_core: bool, total_stock: int) -> int:
    base = 22
    if is_core:
        base += 40
    base += min(90, total_stock // 120)
    jitter = name_hash(name) % 30
    return int(min(180, base + jitter))


def score_product(rows: list[dict]) -> int:
    name = rows[0]["Product Name"]
    is_core = any(r["Is Core"] == "1" for r in rows)
    stock = sum(int(r["Stock Level"] or 0) for r in rows)
    variants = len(rows)
    colors = len({r["Colour"] for r in rows})
    score = stock + variants * 4 + colors * 8
    if is_core:
        score += 2500
    if any(b in name for b in PREMIUM_BRANDS):
        score += 800
    return score


def matches_rule(name: str, rows: list[dict], rule: CategoryRule) -> bool:
    allow_kids = rule.site_id in ("cat-schoolwear", "cat-tabards")
    if not allow_kids and KIDS_PATTERN.search(name):
        return False
    nlow = name.lower()
    cid = int(rows[0]["Product Category"])

    if rule.c2o_ids and cid not in rule.c2o_ids:
        if not rule.include_keywords:
            return False

    if rule.include_keywords:
        if rule.require_all_keywords:
            if not all(k in nlow for k in rule.include_keywords):
                return False
        elif not any(k in nlow for k in rule.include_keywords):
            return False
    elif rule.c2o_ids and cid not in rule.c2o_ids:
        return False

    if any(ex in nlow for ex in rule.exclude_keywords):
        return False

    return True


def build_product(
    name: str,
    rows: list[dict],
    prices: dict[str, float],
    rule: CategoryRule,
    featured: bool,
    code_map: dict[str, str],
) -> dict:
    slug = slugify(name)
    product_id = f"prod-c2o-{slug[:48]}"
    mfg = rows[0]["Manufacturer Code"]
    allowed = map_positions(rows[0]["Allowed Positions"], code_map)
    techniques = map_customisations(rows[0]["Allowed Customisations"])
    is_core = any(r["Is Core"] == "1" for r in rows)
    total_stock = sum(int(r["Stock Level"] or 0) for r in rows)

    color_images: dict[str, str] = {}
    variants = []
    seen_color_image: set[str] = set()

    for row in rows:
        color = row["Colour"]
        size = row["Size"]
        sku = row["SKU"]
        img = row["Image URL"]
        if color not in color_images:
            color_images[color] = img
        price_gbp = prices.get(sku)
        if price_gbp is None:
            continue
        price_pence = round(price_gbp * 100)
        cs = color_slug(color)
        ss = size.lower().replace(" ", "")
        variant_images = []
        if color not in seen_color_image:
            seen_color_image.add(color)
            variant_images = [
                {
                    "url": img,
                    "alt": f"{name} — {color}",
                    "width": 800,
                    "height": 800,
                }
            ]
        variants.append(
            {
                "id": f"{product_id}-{cs}-{ss}",
                "productId": product_id,
                "sku": sku,
                "name": f"{color} / {size}",
                "price": price_pence,
                "currency": "GBP",
                "inventory": {
                    "quantity": int(row["Stock Level"] or 0),
                    "trackInventory": False,
                    "allowBackorder": True,
                },
                "options": [
                    {"name": "Color", "value": color},
                    {"name": "Size", "value": size},
                ],
                "images": variant_images,
                "_color": color,
                "_size": size,
            }
        )

    if not variants:
        raise ValueError(f"No priced variants for {name}")

    variants.sort(key=lambda v: (v["_color"], size_sort_key(v["_size"])))
    for v in variants:
        del v["_color"]
        del v["_size"]

    images = [
        {
            "url": color_images[c],
            "alt": f"{name} — {c}",
            "width": 800,
            "height": 800,
        }
        for c in sorted(color_images.keys())
    ]

    rating = 0
    review_count = 0

    return {
        "id": product_id,
        "name": name,
        "slug": slug,
        "description": (
            f"{name} — supplied for custom print and embroidery. "
            "Request a quote with your logo and quantities."
        ),
        "body": (
            f"<p><strong>{name}</strong> (ref. {mfg}). "
            "Choose your colours and sizes, then add print or embroidery "
            "positions for an instant quote.</p>"
        ),
        "images": images,
        "status": "active",
        "brandId": "brand-wpe",
        "categoryIds": [rule.site_id, rule.parent_id],
        "tags": ["workwear", "quote", "c2o"],
        "manufacturerCode": mfg,
        "allowedPositionIds": allowed,
        "allowedDecorationTechniques": techniques,
        "variants": variants,
        "rating": rating,
        "reviewCount": review_count,
        "featured": featured,
        "createdAt": "2026-06-09T00:00:00Z",
        "updatedAt": "2026-06-09T00:00:00Z",
    }


def select_for_category(
    by_name: dict[str, list[dict]],
    rule: CategoryRule,
    taken_slugs: set[str],
) -> list[str]:
    selected: list[str] = []

    for preferred in rule.preferred:
        if preferred in by_name and slugify(preferred) not in taken_slugs:
            selected.append(preferred)
        if len(selected) >= PRODUCTS_PER_CATEGORY:
            return selected[:PRODUCTS_PER_CATEGORY]

    candidates: list[tuple[int, str]] = []
    for name, rows in by_name.items():
        if name in selected:
            continue
        if slugify(name) in taken_slugs:
            continue
        if not matches_rule(name, rows, rule):
            continue
        candidates.append((score_product(rows), name))

    candidates.sort(key=lambda x: (-x[0], x[1]))
    for _, name in candidates:
        if name in selected:
            continue
        selected.append(name)
        if len(selected) >= PRODUCTS_PER_CATEGORY * 2:
            break

    return selected


def main() -> None:
    prices: dict[str, float] = {}
    with open("csv_od_c2o/pricing.csv", newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            prices[row["SKU"]] = float(row["Price"])

    by_name: dict[str, list[dict]] = defaultdict(list)
    with open("csv_od_c2o/products.csv", newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            by_name[row["Product Name"]].append(row)

    code_map = load_code_map()

    products: list[dict] = []
    taken_slugs: set[str] = set()
    summary: list[str] = []

    for rule in CATEGORY_RULES:
        names = select_for_category(by_name, rule, taken_slugs)
        added = 0
        for idx, name in enumerate(names):
            if added >= PRODUCTS_PER_CATEGORY:
                break
            rows = by_name[name]
            try:
                product = build_product(
                    name,
                    rows,
                    prices,
                    rule,
                    featured=added == 0 and rule.site_id == "cat-t-shirts",
                    code_map=code_map,
                )
            except ValueError:
                continue
            products.append(product)
            taken_slugs.add(product["slug"])
            added += 1
        summary.append(f"  {rule.site_id}: {added} products")

    map_path = Path("src/data/c2o-image-map.json")
    if map_path.exists():
        with open(map_path, encoding="utf-8") as f:
            image_map = json.load(f)

        def rewrite_urls(obj: dict) -> None:
            for img in obj.get("images", []):
                remote = img.get("url", "")
                if remote in image_map:
                    img["url"] = image_map[remote]
            for variant in obj.get("variants", []):
                for img in variant.get("images", []):
                    remote = img.get("url", "")
                    if remote in image_map:
                        img["url"] = image_map[remote]

        for product in products:
            rewrite_urls(product)
        print(f"Applied {len(image_map)} local image paths from {map_path}")

    out_path = "src/data/c2o-products.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(products, f, indent=2)
        f.write("\n")

    variant_count = sum(len(p["variants"]) for p in products)
    print(f"Wrote {out_path}")
    print(f"  {len(products)} products, {variant_count} variants")
    print("Per category:")
    print("\n".join(summary))

    short = [s for s in summary if not s.strip().endswith("10 products")]
    if short:
        print("\nCategories with fewer than 10 products:")
        print("\n".join(short))


if __name__ == "__main__":
    main()
