import type { Product } from "@/types"
import { c2oProducts } from "@/data/c2o-products"
import { generatedCatalogProducts } from "@/data/generate-catalog-products"

export const allCatalogProducts: Product[] = [
  ...c2oProducts,
  ...generatedCatalogProducts,
]
