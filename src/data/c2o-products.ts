import type { Product } from "@/types"
import c2oProductsJson from "@/data/c2o-products.json"

/** Auto-generated — run: python3 scripts/import-c2o-catalog.py */
export const c2oProducts = c2oProductsJson as Product[]
