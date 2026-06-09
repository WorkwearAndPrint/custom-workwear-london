import printingData from "@/data/printing.json"
import {
  findVariantForDisplayColor,
  getProductSizesForColor,
} from "@/lib/color-palette"
import {
  getDecorationQuotePrice,
  getGarmentQuotePrice,
} from "@/lib/quote-pricing"
import type { Product, ProductVariant } from "@/types"

export type DecorationTechnique = "print" | "embroidery"

export type PrintZone =
  | "front"
  | "back"
  | "left"
  | "right"
  | "cap"
  | "bag"
  | "leg"
  | "other"

export interface PrintPosition {
  id: string
  label: string
  zone: PrintZone
  printPrice: number
  embroideryPrice: number
}

export const PRINT_ZONES: { id: PrintZone; label: string }[] = [
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "left", label: "Left sleeve" },
  { id: "right", label: "Right sleeve" },
  { id: "cap", label: "Cap / hat" },
  { id: "bag", label: "Bag" },
  { id: "leg", label: "Leg / pocket" },
  { id: "other", label: "Other" },
]

export function getPositionsByZone(zone: PrintZone): PrintPosition[] {
  return positions.filter((p) => p.zone === zone)
}

export interface DecorationLine {
  positionId: string
  positionLabel: string
  technique: DecorationTechnique
  unitPrice: number
  lineTotal: number
}

export interface SizeQuantityLine {
  color?: string
  size: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

/** Per-colour size quantities — colour → size → qty */
export type ColorQuantities = Record<string, Record<string, number>>

export interface QuotePriceBreakdown {
  garmentLines: SizeQuantityLine[]
  decorationLines: DecorationLine[]
  totalQuantity: number
  garmentsSubtotal: number
  decorationSubtotal: number
  total: number
  currency: string
}

export const SIZE_ORDER = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "2XL",
  "XXXL",
  "3XL",
  "4XL",
  "5XL",
] as const

export const printingConfig = printingData

const positions = printingData.positions as PrintPosition[]

export function getPositions(): PrintPosition[] {
  return positions
}

export function getProductPositions(product: Product): PrintPosition[] {
  const allowed = product.allowedPositionIds
  if (allowed === undefined) return getPositions()
  if (allowed.length === 0) return []
  const allowedSet = new Set(allowed)
  return positions.filter((p) => allowedSet.has(p.id))
}

export function getProductDecorationTechniques(
  product: Product
): DecorationTechnique[] {
  const allowed = product.allowedDecorationTechniques
  if (allowed === undefined) return ["print", "embroidery"]
  return allowed
}

export function productSupportsDecoration(product: Product): boolean {
  return (
    getProductPositions(product).length > 0 &&
    getProductDecorationTechniques(product).length > 0
  )
}

export function getPositionById(id: string): PrintPosition | undefined {
  return positions.find((p) => p.id === id)
}

export function getDecorationUnitPrice(
  positionId: string,
  technique: DecorationTechnique
): number {
  const position = getPositionById(positionId)
  if (!position) return 0
  const base =
    technique === "print" ? position.printPrice : position.embroideryPrice
  return getDecorationQuotePrice(base, technique)
}

export { getProductColors, getProductImagesForColor } from "@/lib/product-colors"

export function getProductSizes(product: Product): string[] {
  const sizes = new Set<string>()
  for (const variant of product.variants) {
    const size = variant.options.find((o) => o.name === "Size")?.value
    if (size) sizes.add(size)
  }
  return Array.from(sizes).sort(
    (a, b) => SIZE_ORDER.indexOf(a as (typeof SIZE_ORDER)[number]) - SIZE_ORDER.indexOf(b as (typeof SIZE_ORDER)[number])
  )
}

export function getSizesForColor(product: Product, displayColor: string): string[] {
  return getProductSizesForColor(product, displayColor)
}

export function findVariant(
  product: Product,
  color: string,
  size: string
): ProductVariant | undefined {
  return findVariantForDisplayColor(product, color, size)
}

export function getColorTotal(colorQuantities: ColorQuantities, color: string): number {
  return Object.values(colorQuantities[color] ?? {}).reduce((sum, q) => sum + q, 0)
}

export function initColorQuantities(
  colors: string[],
  sizes: string[]
): ColorQuantities {
  return Object.fromEntries(
    colors.map((color) => [
      color,
      Object.fromEntries(sizes.map((size) => [size, 0])),
    ])
  )
}

export function formatColorsSummary(colorQuantities: ColorQuantities): string {
  return Object.entries(colorQuantities)
    .map(([color, sizes]) => {
      const total = Object.values(sizes).reduce((sum, q) => sum + q, 0)
      return total > 0 ? `${color} (${total})` : null
    })
    .filter(Boolean)
    .join(", ")
}

export function calculateQuotePrice(input: {
  product: Product
  colorQuantities: ColorQuantities
  decorations: Array<{ positionId: string; technique: DecorationTechnique }>
  currency?: string
}): QuotePriceBreakdown {
  const { product, colorQuantities, decorations } = input
  const currency = input.currency ?? product.variants[0]?.currency ?? "GBP"

  const garmentLines: SizeQuantityLine[] = []
  let totalQuantity = 0
  let garmentsSubtotal = 0

  for (const [color, sizeQuantities] of Object.entries(colorQuantities)) {
    for (const [size, quantity] of Object.entries(sizeQuantities)) {
      if (quantity <= 0) continue
      const variant = findVariant(product, color, size)
      if (!variant) continue
      const unitPrice = getGarmentQuotePrice(variant.price, product)
      const lineTotal = unitPrice * quantity
      garmentLines.push({
        color,
        size,
        quantity,
        unitPrice,
        lineTotal,
      })
      totalQuantity += quantity
      garmentsSubtotal += lineTotal
    }
  }

  const decorationLines: DecorationLine[] = decorations.map((d) => {
    const position = getPositionById(d.positionId)
    const unitPrice = getDecorationUnitPrice(d.positionId, d.technique)
    const lineTotal = unitPrice * totalQuantity
    return {
      positionId: d.positionId,
      positionLabel: position?.label ?? d.positionId,
      technique: d.technique,
      unitPrice,
      lineTotal,
    }
  })

  const decorationSubtotal = decorationLines.reduce((sum, l) => sum + l.lineTotal, 0)

  return {
    garmentLines,
    decorationLines,
    totalQuantity,
    garmentsSubtotal,
    decorationSubtotal,
    total: garmentsSubtotal + decorationSubtotal,
    currency,
  }
}
