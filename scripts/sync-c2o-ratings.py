#!/usr/bin/env python3
"""Sync product star ratings and review counts from Clothes2Order Trustpilot widgets."""

from __future__ import annotations

import argparse
import asyncio
import html as html_module
import json
import re
import sys
import urllib.request
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
PRODUCTS_JSON = ROOT / "src/data/c2o-products.json"
C2O_IDS_JSON = ROOT / "src/data/c2o-product-ids.json"
SITEMAP_URL = "https://www.clothes2order.com/sitemap.xml"
BASE_URL = "https://www.clothes2order.com/products/"


def fetch_sitemap_slugs() -> list[str]:
    text = urllib.request.urlopen(SITEMAP_URL, timeout=30).read().decode("utf-8", "ignore")
    return list(dict.fromkeys(re.findall(r"clothes2order\.com/products/([^<\"\s?]+)", text)))


async def scrape_c2o_page(page, slug: str) -> dict | None:
    try:
        response = await page.goto(BASE_URL + slug, wait_until="domcontentloaded", timeout=45000)
        if response is None or response.status >= 400:
            return None
        await page.wait_for_timeout(2500)
    except Exception:
        return None

    meta = page.locator('meta[name="product-model"]')
    if not await meta.count():
        return None

    try:
        model = json.loads(html_module.unescape(await meta.get_attribute("content") or "{}"))
    except json.JSONDecodeError:
        return None

    result = {
        "c2oSlug": slug,
        "manufacturerCode": str(model.get("code") or "").strip(),
        "c2oId": model.get("c2oId") or model.get("id"),
        "title": model.get("title") or "",
        "rating": 0.0,
        "reviewCount": 0,
    }

    for frame in page.frames:
        if "trustpilot" not in frame.url:
            continue
        try:
            sr = frame.locator("#screen-reader-only-rating")
            if await sr.count():
                text = await sr.inner_text()
                match = re.search(r"Rated ([\d.]+) out of 5", text)
                if match:
                    result["rating"] = float(match.group(1))

            rev = frame.locator("#numberOfReviews")
            if await rev.count():
                text = await rev.inner_text()
                match = re.search(r"([\d,]+)\s*reviews?", text, re.I)
                if match:
                    result["reviewCount"] = int(match.group(1).replace(",", ""))
        except Exception:
            continue

        if result["rating"] == 0.0:
            try:
                html = await frame.content()
                stars = re.search(r"tp-stars--(\d+)", html)
                if stars:
                    result["rating"] = float(stars.group(1))
            except Exception:
                pass

    return result


async def scrape_catalog(slugs: list[str], concurrency: int = 4) -> list[dict]:
    results: list[dict] = []
    queue = list(slugs)
    lock = asyncio.Lock()

    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)

        async def worker(worker_id: int) -> None:
            context = await browser.new_context(
                user_agent=(
                    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
                )
            )
            page = await context.new_page()
            while True:
                async with lock:
                    if not queue:
                        break
                    slug = queue.pop(0)
                data = await scrape_c2o_page(page, slug)
                if data and data.get("manufacturerCode"):
                    results.append(data)
                    status = (
                        f"{data['rating']}★ ({data['reviewCount']})"
                        if data.get("reviewCount")
                        else "no reviews"
                    )
                    print(
                        f"[{worker_id}] {data['manufacturerCode']:<10} "
                        f"{slug[:42]:<42} {status}"
                    )
                else:
                    print(f"[{worker_id}] {slug[:50]:<50} skipped")
            await context.close()

        workers = [asyncio.create_task(worker(i)) for i in range(concurrency)]
        await asyncio.gather(*workers)
        await browser.close()

    return results


def apply_results(products: list[dict], scraped: list[dict]) -> dict[str, int]:
    by_code: dict[str, dict] = {}
    for item in scraped:
        code = item.get("manufacturerCode")
        if not code:
            continue
        existing = by_code.get(code)
        if existing is None or item.get("reviewCount", 0) > existing.get("reviewCount", 0):
            by_code[code] = item

    id_map: dict[str, str] = {}
    stats = {"updated": 0, "no_reviews": 0, "not_on_c2o": 0}

    for product in products:
        code = str(product.get("manufacturerCode") or "").strip()
        data = by_code.get(code)
        if not data:
            product["rating"] = 0
            product["reviewCount"] = 0
            stats["not_on_c2o"] += 1
            continue

        if data.get("c2oId"):
            id_map[product["slug"]] = str(data["c2oId"])

        rating = float(data.get("rating") or 0)
        review_count = int(data.get("reviewCount") or 0)

        if review_count <= 0 or rating <= 0:
            product["rating"] = 0
            product["reviewCount"] = 0
            stats["no_reviews"] += 1
        else:
            product["rating"] = round(rating, 1)
            product["reviewCount"] = review_count
            stats["updated"] += 1

    with open(C2O_IDS_JSON, "w", encoding="utf-8") as f:
        json.dump(id_map, f, indent=2, sort_keys=True)
        f.write("\n")

    with open(PRODUCTS_JSON, "w", encoding="utf-8") as f:
        json.dump(products, f, indent=2)
        f.write("\n")

    return stats


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--workers", type=int, default=4, help="Parallel browser workers")
    args = parser.parse_args()

    if not PRODUCTS_JSON.exists():
        print(f"Missing {PRODUCTS_JSON}")
        sys.exit(1)

    with open(PRODUCTS_JSON, encoding="utf-8") as f:
        products = json.load(f)

    slugs = fetch_sitemap_slugs()
    print(f"Scraping {len(slugs)} Clothes2Order products from sitemap…")
    scraped = asyncio.run(scrape_catalog(slugs, concurrency=max(1, args.workers)))

    print(f"\nMatched {len(scraped)} C2O pages with manufacturer codes")
    stats = apply_results(products, scraped)

    print(
        f"\nDone: {stats['updated']} with reviews, "
        f"{stats['no_reviews']} on C2O without reviews, "
        f"{stats['not_on_c2o']} not found on C2O"
    )


if __name__ == "__main__":
    main()
