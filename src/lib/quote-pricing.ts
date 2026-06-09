import type { Product } from "@/types"

/** Customer markup on C2O garment unit price (GBP) */
export const GARMENT_MARKUP_PENCE = 300

/** Customer markup on C2O print / embroidery application (GBP) */
export const PRINT_MARKUP_PENCE = 100
export const EMBROIDERY_MARKUP_PENCE = 100

export function isC2oProduct(product: Product): boolean {
  return product.tags.includes("c2o") || Boolean(product.manufacturerCode)
}

/** Garment unit price shown in quotes — C2O wholesale + £3 */
export function getGarmentQuotePrice(
  basePricePence: number,
  product?: Product
): number {
  if (product && !isC2oProduct(product)) return basePricePence
  return basePricePence + GARMENT_MARKUP_PENCE
}

/** Decoration unit price — C2O application fee + £1 */
export function getDecorationQuotePrice(
  basePricePence: number,
  technique: "print" | "embroidery"
): number {
  return (
    basePricePence +
    (technique === "print" ? PRINT_MARKUP_PENCE : EMBROIDERY_MARKUP_PENCE)
  )
}

/** Lowest garment quote price across all variants */
export function getProductFromPrice(product: Product): number {
  if (product.variants.length === 0) return 0
  return Math.min(
    ...product.variants.map((v) => getGarmentQuotePrice(v.price, product))
  )
}
