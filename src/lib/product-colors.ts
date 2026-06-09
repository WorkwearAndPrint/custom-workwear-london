import type { Product, ProductImage, ProductVariant } from "@/types"
import {
  getColorSwatch,
  getColorSwatchStyle,
  getFilteredProductColors,
  resolveSourceColor,
} from "@/lib/color-palette"

/** Standard colour options for quote configurator */
export const STANDARD_PRODUCT_COLORS = [
  "White",
  "Blue",
  "Red",
  "Green",
  "Black",
] as const

export type StandardProductColor = (typeof STANDARD_PRODUCT_COLORS)[number]

export const COLOR_SWATCHES: Record<StandardProductColor, string> = {
  White: "#f5f5f5",
  Blue: "#2563eb",
  Red: "#dc2626",
  Green: "#16a34a",
  Black: "#171717",
}

/** Stock images per colour — shown in gallery when colour is selected */
export const COLOR_STOCK_IMAGES: Record<StandardProductColor, string> = {
  White:
    "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&q=80",
  Blue: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80",
  Red: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80",
  Green:
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
  Black:
    "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80&sat=-100&brightness=0.4",
}

const COLOR_SHORT: Record<StandardProductColor, string> = {
  White: "wht",
  Blue: "blu",
  Red: "red",
  Green: "grn",
  Black: "blk",
}

export function buildStandardVariants(
  productId: string,
  basePricePence: number,
  sizes: string[] = ["S", "M", "L", "XL", "XXL"],
  xxlPremiumPence = 100
): ProductVariant[] {
  const variants: ProductVariant[] = []

  for (const color of STANDARD_PRODUCT_COLORS) {
    for (const size of sizes) {
      const price =
        size === "XXL" ? basePricePence + xxlPremiumPence : basePricePence
      const short = COLOR_SHORT[color]
      variants.push({
        id: `${productId}-${short}-${size.toLowerCase()}`,
        productId,
        sku: `${productId.toUpperCase()}-${short.toUpperCase()}-${size}`,
        name: `${color} / ${size}`,
        price,
        currency: "GBP",
        inventory: {
          quantity: 999,
          trackInventory: false,
          allowBackorder: true,
        },
        options: [
          { name: "Color", value: color },
          { name: "Size", value: size },
        ],
        images: [
          {
            url: COLOR_STOCK_IMAGES[color],
            alt: `${color}`,
            width: 800,
            height: 800,
          },
        ],
      })
    }
  }

  return variants
}

export function getProductColors(product: Product): string[] {
  return getFilteredProductColors(product)
}

export { getColorSwatch, getColorSwatchStyle }

export function getProductImagesForColor(
  product: Product,
  color: string,
  productName?: string
): ProductImage[] {
  const sourceColor = resolveSourceColor(product, color) ?? color
  const colorVariants = product.variants.filter((v) =>
    v.options.some((o) => o.name === "Color" && o.value === sourceColor)
  )

  const variantImages = colorVariants.flatMap((v) => v.images).filter(Boolean)
  if (variantImages.length > 0) {
    return variantImages.map((img) => ({
      ...img,
      alt: img.alt || `${productName ?? product.name} — ${color}`,
    }))
  }

  const stockUrl =
    COLOR_STOCK_IMAGES[color as StandardProductColor] ??
    product.images[0]?.url

  if (stockUrl) {
    return [
      {
        url: stockUrl,
        alt: `${productName ?? product.name} — ${color}`,
        width: 800,
        height: 800,
      },
    ]
  }

  return product.images
}

export function getAllProductColorImages(
  product: Product
): ProductImage[] {
  const colors = getProductColors(product)
  return colors.flatMap((color) =>
    getProductImagesForColor(product, color, product.name)
  )
}
