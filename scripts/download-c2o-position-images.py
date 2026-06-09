#!/usr/bin/env python3
"""Download C2O position mockup images and map them to site position IDs."""

from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CODE_MAP_JSON = ROOT / "src/data/c2o-position-code-map.json"
IMAGE_MAP_JSON = ROOT / "src/data/c2o-position-images.json"
IMAGE_DIR = ROOT / "public/images/positions/c2o"
BASE_URL = (
    "https://www.clothes2order.com/images/c2o_new_2013/layout/checkout/positions/{}.jpg"
)
WORKERS = 8
TIMEOUT = 20


def load_codes(code_map: dict[str, str]) -> list[str]:
    """Download images for every C2O code we map to a site position."""
    return sorted(code_map.keys(), key=lambda c: int(c))


def download_one(code: str) -> tuple[str, bool, str]:
    url = BASE_URL.format(code)
    dest = IMAGE_DIR / f"{code}.jpg"
    if dest.exists() and dest.stat().st_size > 500:
        return code, True, "cached"

    req = urllib.request.Request(
        url,
        headers={"User-Agent": "WorkwearPrintEasy/1.0 (position image sync)"},
    )
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            data = resp.read()
        if len(data) < 500:
            return code, False, "too small"
        dest.write_bytes(data)
        return code, True, "downloaded"
    except urllib.error.HTTPError as exc:
        return code, False, f"HTTP {exc.code}"
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        return code, False, str(exc)


def build_position_image_map(
    code_map: dict[str, str], downloaded: set[str]
) -> dict[str, str]:
    """Map each position ID to its local image path (first available C2O code)."""
    by_position: dict[str, str] = {}
    for code in sorted(code_map, key=lambda c: int(c)):
        if code not in downloaded:
            continue
        pos_id = code_map[code]
        if pos_id not in by_position:
            by_position[pos_id] = f"/images/positions/c2o/{code}.jpg"
    return by_position


def main() -> None:
    if not CODE_MAP_JSON.exists():
        print(f"Missing {CODE_MAP_JSON} — run: npm run generate:positions")
        sys.exit(1)

    with open(CODE_MAP_JSON, encoding="utf-8") as f:
        code_map = json.load(f)

    codes = load_codes(code_map)
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)

    downloaded: set[str] = set()
    failed: list[tuple[str, str]] = []
    stats = {"downloaded": 0, "cached": 0}

    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futures = {pool.submit(download_one, code): code for code in codes}
        for future in as_completed(futures):
            code, ok, msg = future.result()
            if ok:
                downloaded.add(code)
                stats[msg] = stats.get(msg, 0) + 1
            else:
                failed.append((code, msg))

    image_map = build_position_image_map(code_map, downloaded)

    with open(IMAGE_MAP_JSON, "w", encoding="utf-8") as f:
        json.dump(image_map, f, indent=2, sort_keys=True)
        f.write("\n")

    print(f"Downloaded {stats.get('downloaded', 0)} new images")
    print(f"Cached {stats.get('cached', 0)} existing images")
    print(f"Mapped {len(image_map)} position IDs → {IMAGE_MAP_JSON}")
    if failed:
        print(f"Missing on C2O ({len(failed)}):", ", ".join(c for c, _ in failed))


if __name__ == "__main__":
    main()
