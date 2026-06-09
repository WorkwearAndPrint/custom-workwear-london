#!/usr/bin/env python3
"""Download C2O product images locally and rewrite c2o-products.json URLs."""

from __future__ import annotations

import hashlib
import json
import re
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PRODUCTS_JSON = ROOT / "src/data/c2o-products.json"
IMAGE_MAP_JSON = ROOT / "src/data/c2o-image-map.json"
IMAGE_DIR = ROOT / "public/images/products/c2o"
WORKERS = 12
TIMEOUT = 30


def local_path_for_url(url: str) -> str:
    clean = url.split("?")[0]
    match = re.search(r"\.(jpe?g|png|webp|gif)$", clean, re.I)
    ext = match.group(1).lower() if match else "jpg"
    if ext == "jpeg":
        ext = "jpg"
    digest = hashlib.sha256(url.encode()).hexdigest()[:20]
    return f"/images/products/c2o/{digest}.{ext}"


def collect_urls(products: list[dict]) -> set[str]:
    urls: set[str] = set()
    for product in products:
        for img in product.get("images", []):
            if img.get("url", "").startswith("http"):
                urls.add(img["url"])
        for variant in product.get("variants", []):
            for img in variant.get("images", []):
                if img.get("url", "").startswith("http"):
                    urls.add(img["url"])
    return urls


def apply_map(products: list[dict], url_map: dict[str, str]) -> None:
    for product in products:
        for img in product.get("images", []):
            url = img.get("url", "")
            if url in url_map:
                img["url"] = url_map[url]
        for variant in product.get("variants", []):
            for img in variant.get("images", []):
                url = img.get("url", "")
                if url in url_map:
                    img["url"] = url_map[url]


def download_one(url: str, dest: Path) -> tuple[str, bool, str]:
    if dest.exists() and dest.stat().st_size > 0:
        return url, True, "cached"
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "WorkwearPrintEasy/1.0 (catalog image sync)"},
    )
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            data = resp.read()
        if len(data) < 500:
            return url, False, "too small"
        dest.write_bytes(data)
        return url, True, "downloaded"
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        return url, False, str(exc)


def main() -> None:
    if not PRODUCTS_JSON.exists():
        print(f"Missing {PRODUCTS_JSON} — run import:c2o first.")
        sys.exit(1)

    with open(PRODUCTS_JSON, encoding="utf-8") as f:
        products = json.load(f)

    remote_urls = collect_urls(products)
    if not remote_urls:
        print("No remote image URLs found — already local?")
        return

    existing_map: dict[str, str] = {}
    if IMAGE_MAP_JSON.exists():
        with open(IMAGE_MAP_JSON, encoding="utf-8") as f:
            existing_map = json.load(f)

    IMAGE_DIR.mkdir(parents=True, exist_ok=True)

    url_map: dict[str, str] = dict(existing_map)
    to_fetch: list[tuple[str, Path]] = []

    for url in sorted(remote_urls):
        local_url = url_map.get(url) or local_path_for_url(url)
        url_map[url] = local_url
        dest = ROOT / "public" / local_url.lstrip("/")
        if not dest.exists() or dest.stat().st_size == 0:
            to_fetch.append((url, dest))

    print(f"Remote URLs: {len(remote_urls)}")
    print(f"Already on disk: {len(remote_urls) - len(to_fetch)}")
    print(f"To download: {len(to_fetch)}")

    ok = len(remote_urls) - len(to_fetch)
    fail = 0

    if to_fetch:
        with ThreadPoolExecutor(max_workers=WORKERS) as pool:
            futures = {
                pool.submit(download_one, url, dest): url for url, dest in to_fetch
            }
            for i, future in enumerate(as_completed(futures), 1):
                url, success, msg = future.result()
                if success:
                    ok += 1
                else:
                    fail += 1
                    print(f"  FAIL {url[:70]}... — {msg}")
                if i % 100 == 0 or i == len(to_fetch):
                    print(f"  Progress: {i}/{len(to_fetch)}")

    apply_map(products, url_map)

    with open(PRODUCTS_JSON, "w", encoding="utf-8") as f:
        json.dump(products, f, indent=2)
        f.write("\n")

    with open(IMAGE_MAP_JSON, "w", encoding="utf-8") as f:
        json.dump(url_map, f, indent=2)
        f.write("\n")

    print(f"\nDone — ok: {ok}, failed: {fail}")
    print(f"Updated {PRODUCTS_JSON}")
    print(f"Images in {IMAGE_DIR}")


if __name__ == "__main__":
    main()
