import type { Product } from "@/types"
import { categories } from "@/data/categories"
import { categoryStockImages } from "@/data/categories"
import { c2oProducts } from "@/data/c2o-products"
import { buildStandardVariants, COLOR_STOCK_IMAGES } from "@/lib/product-colors"
import { GBP_BASE_PRICES } from "@/lib/product-variants"

const PARENT_IMAGES: Record<string, string> = {
  "cat-clothing": categoryStockImages.clothing,
  "cat-jackets-fleeces": categoryStockImages.jacketsFleeces,
  "cat-hi-vis": categoryStockImages.hiVis,
  "cat-ppe": categoryStockImages.ppe,
  "cat-caps-hats": categoryStockImages.capsHats,
  "cat-bags": categoryStockImages.bags,
}

const PRODUCT_NAMES: Record<string, string> = {
  "cat-aprons": "Classic Apron",
  "cat-chefs-whites": "Chef's White Jacket",
  "cat-jogging-bottoms": "Jogging Bottoms",
  "cat-knitwear": "Knit Jumper",
  "cat-leggings": "Performance Leggings",
  "cat-overalls": "Work Overalls",
  "cat-rugby-shirts": "Rugby Shirt",
  "cat-schoolwear": "School Polo Shirt",
  "cat-scrubs": "Medical Scrub Top",
  "cat-shirts": "Oxford Shirt",
  "cat-shorts": "Work Shorts",
  "cat-sportswear": "Sports T-Shirt",
  "cat-suits": "Two-Piece Suit",
  "cat-sweatshirts": "Crew Neck Sweatshirt",
  "cat-tabards": "Tabard",
  "cat-tunics": "Healthcare Tunic",
  "cat-trousers": "Work Trousers",
  "cat-vests": "Bodywarmer Vest",
  "cat-jackets": "Softshell Jacket",
  "cat-fleeces": "Full-Zip Fleece",
  "cat-gilets": "Gilet",
  "cat-softshell": "Softshell Jacket",
  "cat-waterproofs": "Waterproof Jacket",
  "cat-hi-vis-jackets": "Hi-Vis Jacket",
  "cat-hi-vis-polos": "Hi-Vis Polo Shirt",
  "cat-hi-vis-trousers": "Hi-Vis Trousers",
  "cat-hi-vis-vests": "Hi-Vis Safety Vest",
  "cat-head-protection": "Safety Helmet",
  "cat-eye-protection": "Safety Goggles",
  "cat-hearing-protection": "Ear Defenders",
  "cat-respiratory-protection": "Dust Mask",
  "cat-hand-protection": "Work Gloves",
  "cat-foot-protection": "Safety Boots",
  "cat-beanies": "Knitted Beanie",
  "cat-caps": "Baseball Cap",
  "cat-backpacks": "Day Backpack",
  "cat-gym-bags": "Gym Bag",
  "cat-tote-bags": "Canvas Tote Bag",
  "cat-travel-holdalls": "Travel Holdall",
  "cat-other-bags": "Multi-Purpose Bag",
}

const BASE_PRICES: Record<string, number> = {
  "cat-clothing": GBP_BASE_PRICES.clothing,
  "cat-jackets-fleeces": GBP_BASE_PRICES.jackets,
  "cat-hi-vis": GBP_BASE_PRICES.hiVis,
  "cat-ppe": GBP_BASE_PRICES.ppe,
  "cat-caps-hats": GBP_BASE_PRICES.caps,
  "cat-bags": GBP_BASE_PRICES.bags,
}

function productSlug(subcategorySlug: string): string {
  return `sample-${subcategorySlug}`
}

function imageForSubcategory(subcategoryId: string): string {
  const sub = categories.find((c) => c.id === subcategoryId)
  if (!sub?.parentId) return categoryStockImages.clothing
  return PARENT_IMAGES[sub.parentId] ?? categoryStockImages.clothing
}

const PARENT_CATEGORY_IDS = new Set([
  "cat-clothing",
  "cat-jackets-fleeces",
  "cat-hi-vis",
  "cat-ppe",
  "cat-caps-hats",
  "cat-bags",
])

const coveredSubcategoryIds = new Set(
  c2oProducts.flatMap((p) =>
    p.categoryIds.filter((id) => !PARENT_CATEGORY_IDS.has(id))
  )
)

export const generatedCatalogProducts: Product[] = categories
  .filter((c) => c.parentId)
  .filter((c) => !coveredSubcategoryIds.has(c.id))
  .map((sub) => {
    const parent = categories.find((c) => c.id === sub.parentId)!
    const name = PRODUCT_NAMES[sub.id] ?? `Custom ${sub.name}`
    const productId = `prod-${sub.slug}`
    const price = BASE_PRICES[parent.id] ?? GBP_BASE_PRICES.default
    const fallbackImage = imageForSubcategory(sub.id)

    return {
      id: productId,
      name,
      slug: productSlug(sub.slug),
      description: `${name} — available for custom print and embroidery. Request a quote with your logo and quantities.`,
      body: `<p>Sample catalogue item for <strong>${sub.name}</strong>. Configure colours, sizes, and decoration when requesting a quote.</p>`,
      images: Object.entries(COLOR_STOCK_IMAGES).map(([color, url]) => ({
        url: url || fallbackImage,
        alt: `${name} — ${color}`,
        width: 800,
        height: 800,
      })),
      status: "active" as const,
      brandId: "brand-wpe",
      categoryIds: [sub.id],
      tags: ["workwear", "quote"],
      rating: 4.5,
      reviewCount: 8,
      featured: false,
      createdAt: "2026-01-15T00:00:00Z",
      updatedAt: "2026-06-08T00:00:00Z",
      variants: buildStandardVariants(productId, price, ["M", "L", "XL"]),
    }
  })
