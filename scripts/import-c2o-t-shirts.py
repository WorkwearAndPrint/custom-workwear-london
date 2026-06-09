#!/usr/bin/env python3
"""Import selected Clothes2Order t-shirts from csv_od_c2o into src/data/c2o-t-shirts.ts"""

import csv
import json
import re
from collections import defaultdict

TARGETS = [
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

C2O_POSITION_MAP = {
    "1": "right-sleeve",
    "3": "right-chest",
    "4": "centre-chest",
    "5": "left-chest",
    "7": "left-sleeve",
    "8": "back-large",
    "9": "upper-back",
    "12": "back-large",
    "17": "centre-chest",
}

SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "2XL", "XXXL", "3XL", "4XL", "5XL"]
POSITION_ORDER = [
    "left-chest",
    "right-chest",
    "centre-chest",
    "back-large",
    "upper-back",
    "left-sleeve",
    "right-sleeve",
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


def map_positions(raw: str) -> list[str]:
    if not raw:
        return POSITION_ORDER.copy()
    ids: list[str] = []
    seen: set[str] = set()
    for code in raw.split(";"):
        code = code.strip()
        pid = C2O_POSITION_MAP.get(code)
        if pid and pid not in seen:
            seen.add(pid)
            ids.append(pid)
    return sorted(
        ids, key=lambda x: POSITION_ORDER.index(x) if x in POSITION_ORDER else 99
    ) or ["left-chest"]


def main() -> None:
    prices: dict[str, float] = {}
    with open("csv_od_c2o/pricing.csv", newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            prices[row["SKU"]] = float(row["Price"])

    groups: dict[str, list[dict[str, str]]] = defaultdict(list)
    with open("csv_od_c2o/products.csv", newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if row["Product Name"] in TARGETS:
                groups[row["Product Name"]].append(row)

    products = []
    for idx, name in enumerate(TARGETS):
        rows = groups[name]
        if not rows:
            raise SystemExit(f"Missing product: {name}")

        slug = slugify(name)
        product_id = f"prod-c2o-{slug[:48]}"
        mfg = rows[0]["Manufacturer Code"]
        allowed = map_positions(rows[0]["Allowed Positions"])

        color_images: dict[str, str] = {}
        variants = []
        for row in rows:
            color = row["Colour"]
            size = row["Size"]
            sku = row["SKU"]
            img = row["Image URL"]
            if color not in color_images:
                color_images[color] = img
            price_gbp = prices.get(sku)
            if price_gbp is None:
                raise SystemExit(f"No price for SKU {sku}")
            price_pence = round(price_gbp * 100)
            cs = color_slug(color)
            ss = size.lower().replace(" ", "")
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
                    "images": [
                        {
                            "url": img,
                            "alt": f"{name} — {color}",
                            "width": 800,
                            "height": 800,
                        }
                    ],
                    "_color": color,
                    "_size": size,
                }
            )

        variants.sort(key=lambda v: (v["_color"], size_sort_key(v["_size"])))
        for v in variants:
            del v["_color"]
            del v["_size"]

        colors_sorted = sorted(color_images.keys())
        images = [
            {
                "url": color_images[c],
                "alt": f"{name} — {c}",
                "width": 800,
                "height": 800,
            }
            for c in colors_sorted
        ]

        products.append(
            {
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
                "categoryIds": ["cat-t-shirts", "cat-clothing"],
                "tags": ["workwear", "quote", "c2o"],
                "manufacturerCode": mfg,
                "allowedPositionIds": allowed,
                "variants": variants,
                "rating": 4.7,
                "reviewCount": 12,
                "featured": idx == 0,
                "createdAt": "2026-06-09T00:00:00Z",
                "updatedAt": "2026-06-09T00:00:00Z",
            }
        )

    out = [
        'import type { Product } from "@/types"\n',
        "/** Auto-generated from csv_od_c2o — run: python3 scripts/import-c2o-t-shirts.py */\n",
        "export const c2oTShirtProducts = ",
        json.dumps(products, indent=2),
        " as Product[]\n",
    ]

    with open("src/data/c2o-t-shirts.ts", "w", encoding="utf-8") as f:
        f.write("".join(out))

    variant_count = sum(len(p["variants"]) for p in products)
    print(
        f"Wrote src/data/c2o-t-shirts.ts — {len(products)} products, {variant_count} variants"
    )


if __name__ == "__main__":
    main()
