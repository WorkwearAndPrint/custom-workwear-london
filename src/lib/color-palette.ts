import type { Product, ProductVariant } from "@/types"

/** Standard quote colour palette — only these names appear in the UI */
export const QUOTE_COLOR_PALETTE = [
  "White",
  "Black",
  "Burgundy",
  "Red",
  "Orange",
  "Yellow",
  "Sunflower",
  "Lime",
  "Kelly Green",
  "Bottle Green",
  "Sky Blue",
  "Royal Blue",
  "Navy",
  "Purple",
  "Fuchsia",
] as const

export type QuoteColor = (typeof QUOTE_COLOR_PALETTE)[number]

const PALETTE_SET = new Set<string>(QUOTE_COLOR_PALETTE)

/** Legacy demo catalogue colour names → palette slot */
const DEMO_SOURCE_TO_PALETTE: Record<string, QuoteColor> = {
  Blue: "Sky Blue",
  Green: "Kelly Green",
}

const PALETTE_TO_DEMO_SOURCES: Partial<Record<QuoteColor, string[]>> = {
  "Sky Blue": ["Sky Blue", "Blue"],
  "Kelly Green": ["Kelly Green", "Green"],
}

export const QUOTE_COLOR_SWATCHES: Record<QuoteColor, string> = {
  White: "#f5f5f5",
  Black: "#171717",
  Burgundy: "#7f1d1d",
  Red: "#dc2626",
  Orange: "#ea580c",
  Yellow: "#eab308",
  Sunflower: "#f5c518",
  Lime: "#84cc16",
  "Kelly Green": "#16a34a",
  "Bottle Green": "#14532d",
  "Sky Blue": "#38bdf8",
  "Royal Blue": "#2563eb",
  Navy: "#1e3a5f",
  Purple: "#7c3aed",
  Fuchsia: "#d946ef",
}

const SPECIAL_COLOR_PATTERN =
  /\b(hi[\s-]?vis|fluorescent|neon|reflective)\b|\/|two[\s-]?tone|contrast/i

export function isSpecialColor(color: string): boolean {
  return SPECIAL_COLOR_PATTERN.test(color)
}

export function isPaletteColor(color: string): color is QuoteColor {
  return PALETTE_SET.has(color)
}

const SPECIAL_COLOR_SWATCHES: Record<string, string> = {
  "Fluorescent Orange": "#ff6600",
  "Fluorescent Yellow": "#d4ff00",
  "Fluorescent Pink": "#ff1493",
}

/** C2O colour name fragments → hex (for split swatches and unmapped names) */
const COLOR_PART_HEX: Record<string, string> = {
  white: "#f5f5f5",
  black: "#171717",
  burgundy: "#7f1d1d",
  red: "#dc2626",
  "classic red": "#dc2626",
  "cherry red": "#dc2626",
  "bright red": "#dc2626",
  orange: "#ea580c",
  yellow: "#eab308",
  sunflower: "#f5c518",
  lime: "#84cc16",
  green: "#16a34a",
  "kelly green": "#16a34a",
  "bottle green": "#14532d",
  blue: "#38bdf8",
  "sky blue": "#38bdf8",
  "royal blue": "#2563eb",
  royal: "#2563eb",
  navy: "#1e3a5f",
  "dark navy": "#1e293b",
  "french navy": "#1e3a5f",
  "oxford navy": "#1e293b",
  purple: "#7c3aed",
  fuchsia: "#d946ef",
  pink: "#ec4899",
  ash: "#9ca3af",
  grey: "#9ca3af",
  gray: "#9ca3af",
  "heather grey": "#9ca3af",
  "seal grey": "#6b7280",
  charcoal: "#374151",
  natural: "#e7e5e4",
  sand: "#d6d3d1",
  gold: "#eab308",
  silver: "#c0c0c0",
}

export type ColorSwatchStyle =
  | { type: "solid"; color: string }
  | { type: "split"; left: string; right: string }

function resolveColorPart(part: string): string {
  const trimmed = part.trim()
  const lower = trimmed.toLowerCase()

  if (isPaletteColor(trimmed)) {
    return QUOTE_COLOR_SWATCHES[trimmed]
  }

  if (SPECIAL_COLOR_SWATCHES[trimmed]) {
    return SPECIAL_COLOR_SWATCHES[trimmed]
  }

  if (COLOR_PART_HEX[lower]) {
    return COLOR_PART_HEX[lower]
  }

  const aliases = Object.entries(COLOR_PART_HEX).sort(
    (a, b) => b[0].length - a[0].length
  )
  for (const [alias, hex] of aliases) {
    if (lower.includes(alias)) {
      return hex
    }
  }

  return "#d4d4d4"
}

export function getColorSwatchStyle(color: string): ColorSwatchStyle {
  if (color.includes("/")) {
    const [leftPart, rightPart] = color.split("/")
    if (leftPart && rightPart) {
      return {
        type: "split",
        left: resolveColorPart(leftPart),
        right: resolveColorPart(rightPart),
      }
    }
  }

  return {
    type: "solid",
    color:
      QUOTE_COLOR_SWATCHES[color as QuoteColor] ??
      SPECIAL_COLOR_SWATCHES[color] ??
      resolveColorPart(color),
  }
}

/** Single hex — for legacy callers; split colours use the left part */
export function getColorSwatch(color: string): string {
  const style = getColorSwatchStyle(color)
  return style.type === "split" ? style.left : style.color
}

function getVariantColor(variant: ProductVariant): string | undefined {
  return variant.options.find((o) => o.name === "Color")?.value
}

function getVariantSize(variant: ProductVariant): string | undefined {
  return variant.options.find((o) => o.name === "Size")?.value
}

export function getRawProductColors(product: Product): string[] {
  const colors = new Set<string>()
  for (const variant of product.variants) {
    const color = getVariantColor(variant)
    if (color) colors.add(color)
  }
  return Array.from(colors)
}

function sortDisplayColors(colors: string[]): string[] {
  const paletteIndex = new Map(QUOTE_COLOR_PALETTE.map((c, i) => [c, i]))
  return [...colors].sort((a, b) => {
    const ai = paletteIndex.get(a as QuoteColor)
    const bi = paletteIndex.get(b as QuoteColor)
    if (ai !== undefined || bi !== undefined) {
      return (ai ?? 99) - (bi ?? 99)
    }
    return a.localeCompare(b)
  })
}

/**
 * Colours shown in the quote UI.
 * Only palette names the product actually stocks, plus hi-vis / two-tone specials.
 */
export function getFilteredProductColors(product: Product): string[] {
  const raw = getRawProductColors(product)
  const display = new Set<string>()

  for (const source of raw) {
    if (isSpecialColor(source)) {
      display.add(source)
      continue
    }
    if (isPaletteColor(source)) {
      display.add(source)
      continue
    }
    const demo = DEMO_SOURCE_TO_PALETTE[source]
    if (demo) display.add(demo)
  }

  return sortDisplayColors(Array.from(display))
}

function sourceColorsForDisplay(
  product: Product,
  displayColor: string
): string[] {
  const raw = getRawProductColors(product)

  if (isSpecialColor(displayColor)) {
    return raw.filter((c) => c === displayColor)
  }

  const exact = raw.filter((c) => c === displayColor)
  if (exact.length > 0) return exact

  const demoSources = PALETTE_TO_DEMO_SOURCES[displayColor as QuoteColor]
  if (demoSources) {
    return raw.filter((c) => demoSources.includes(c))
  }

  return []
}

/** Resolve a display colour to the underlying catalogue colour name */
export function resolveSourceColor(
  product: Product,
  displayColor: string,
  size?: string
): string | undefined {
  const sources = sourceColorsForDisplay(product, displayColor)
  if (sources.length === 0) return undefined

  if (!size) return sources[0]

  for (const source of sources) {
    const match = product.variants.find(
      (v) => getVariantColor(v) === source && getVariantSize(v) === size
    )
    if (match) return source
  }

  return undefined
}

export function findVariantForDisplayColor(
  product: Product,
  displayColor: string,
  size: string
): ProductVariant | undefined {
  const sourceColor = resolveSourceColor(product, displayColor, size)
  if (!sourceColor) return undefined

  return product.variants.find(
    (v) =>
      getVariantColor(v) === sourceColor && getVariantSize(v) === size
  )
}

export function getProductSizesForColor(
  product: Product,
  displayColor: string
): string[] {
  const sources = new Set(sourceColorsForDisplay(product, displayColor))
  const sizes = new Set<string>()
  for (const variant of product.variants) {
    const color = getVariantColor(variant)
    const size = getVariantSize(variant)
    if (color && size && sources.has(color)) sizes.add(size)
  }
  const order = [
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
  ]
  return Array.from(sizes).sort(
    (a, b) => order.indexOf(a) - order.indexOf(b) || a.localeCompare(b)
  )
}
