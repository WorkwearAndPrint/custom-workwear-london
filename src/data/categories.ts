import type { Category } from "@/types"

/** Stock images (Unsplash) — replace with your own when ready */
export const categoryStockImages = {
  clothing:
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
  jacketsFleeces:
    "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=800&q=80",
  hiVis:
    "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80",
  ppe: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80",
  capsHats:
    "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&q=80",
  bags: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
  hero: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=1920&q=80",
  tShirt:
    "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80",
  polo: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=800&q=80",
  hoodie:
    "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80",
} as const

function img(url: string, alt: string) {
  return { url, alt, width: 800, height: 800 }
}

function sub(
  id: string,
  parentId: string,
  name: string,
  slug: string,
  order: number,
  imageUrl?: string
): Category {
  return {
    id,
    name,
    slug,
    description: `Browse ${name.toLowerCase()} — custom print and embroidery available.`,
    parentId,
    order,
    image: imageUrl ? img(imageUrl, name) : undefined,
  }
}

const clothingSubs: Omit<Category, "description">[] = [
  { id: "cat-t-shirts", name: "T-Shirts", slug: "t-shirts", parentId: "cat-clothing", order: 1 },
  { id: "cat-polo-shirts", name: "Polo Shirts", slug: "polo-shirts", parentId: "cat-clothing", order: 2 },
  { id: "cat-hoodies", name: "Hoodies", slug: "hoodies", parentId: "cat-clothing", order: 3 },
  { id: "cat-aprons", name: "Aprons", slug: "aprons", parentId: "cat-clothing", order: 4 },
  { id: "cat-chefs-whites", name: "Chefs Whites", slug: "chefs-whites", parentId: "cat-clothing", order: 5 },
  { id: "cat-jogging-bottoms", name: "Jogging Bottoms", slug: "jogging-bottoms", parentId: "cat-clothing", order: 6 },
  { id: "cat-knitwear", name: "Knitwear", slug: "knitwear", parentId: "cat-clothing", order: 7 },
  { id: "cat-leggings", name: "Leggings", slug: "leggings", parentId: "cat-clothing", order: 8 },
  { id: "cat-overalls", name: "Overalls", slug: "overalls", parentId: "cat-clothing", order: 9 },
  { id: "cat-rugby-shirts", name: "Rugby Shirts", slug: "rugby-shirts", parentId: "cat-clothing", order: 10 },
  { id: "cat-schoolwear", name: "Schoolwear", slug: "schoolwear", parentId: "cat-clothing", order: 11 },
  { id: "cat-scrubs", name: "Scrubs", slug: "scrubs", parentId: "cat-clothing", order: 12 },
  { id: "cat-shirts", name: "Shirts", slug: "shirts", parentId: "cat-clothing", order: 13 },
  { id: "cat-shorts", name: "Shorts", slug: "shorts", parentId: "cat-clothing", order: 14 },
  { id: "cat-sportswear", name: "Sportswear", slug: "sportswear", parentId: "cat-clothing", order: 15 },
  { id: "cat-suits", name: "Suits", slug: "suits", parentId: "cat-clothing", order: 16 },
  { id: "cat-sweatshirts", name: "Sweatshirts", slug: "sweatshirts", parentId: "cat-clothing", order: 17 },
  { id: "cat-tabards", name: "Tabards", slug: "tabards", parentId: "cat-clothing", order: 18 },
  { id: "cat-tunics", name: "Tunics", slug: "tunics", parentId: "cat-clothing", order: 19 },
  { id: "cat-trousers", name: "Trousers", slug: "trousers", parentId: "cat-clothing", order: 20 },
  { id: "cat-vests", name: "Vests", slug: "vests", parentId: "cat-clothing", order: 21 },
]

export const categories: Category[] = [
  {
    id: "cat-clothing",
    name: "Clothing",
    slug: "clothing",
    description:
      "T-shirts, polos, hoodies, trousers and more — ready for your logo.",
    image: img(categoryStockImages.clothing, "Clothing"),
    order: 1,
  },
  ...clothingSubs.map((c) =>
    sub(c.id, c.parentId!, c.name, c.slug, c.order, categoryStockImages.clothing)
  ),
  {
    id: "cat-jackets-fleeces",
    name: "Jackets & Fleeces",
    slug: "jackets-fleeces",
    description: "Outer layers for teams and trades — print and embroidery ready.",
    image: img(categoryStockImages.jacketsFleeces, "Jackets & Fleeces"),
    order: 2,
  },
  sub("cat-jackets", "cat-jackets-fleeces", "Jackets", "jackets", 1, categoryStockImages.jacketsFleeces),
  sub("cat-fleeces", "cat-jackets-fleeces", "Fleeces", "fleeces", 2, categoryStockImages.jacketsFleeces),
  sub("cat-gilets", "cat-jackets-fleeces", "Gilets & Bodywarmers", "gilets-bodywarmers", 3, categoryStockImages.jacketsFleeces),
  sub("cat-softshell", "cat-jackets-fleeces", "Softshell", "softshell", 4, categoryStockImages.jacketsFleeces),
  sub("cat-waterproofs", "cat-jackets-fleeces", "Waterproofs", "waterproofs", 5, categoryStockImages.jacketsFleeces),
  {
    id: "cat-hi-vis",
    name: "Hi-Vis Workwear",
    slug: "hi-vis-workwear",
    description: "High-visibility workwear for safety on site.",
    image: img(categoryStockImages.hiVis, "Hi-Vis Workwear"),
    order: 3,
  },
  sub("cat-hi-vis-jackets", "cat-hi-vis", "Hi-Vis Jackets", "hi-vis-jackets", 1, categoryStockImages.hiVis),
  sub("cat-hi-vis-polos", "cat-hi-vis", "Hi-Vis Polo Shirts", "hi-vis-polo-shirts", 2, categoryStockImages.hiVis),
  sub("cat-hi-vis-trousers", "cat-hi-vis", "Hi-Vis Trousers", "hi-vis-trousers", 3, categoryStockImages.hiVis),
  sub("cat-hi-vis-vests", "cat-hi-vis", "Hi-Vis Vests", "hi-vis-vests", 4, categoryStockImages.hiVis),
  {
    id: "cat-ppe",
    name: "PPE",
    slug: "ppe",
    description: "Personal protective equipment for the workplace.",
    image: img(categoryStockImages.ppe, "PPE"),
    order: 4,
  },
  sub("cat-head-protection", "cat-ppe", "Head Protection", "head-protection", 1, categoryStockImages.ppe),
  sub("cat-eye-protection", "cat-ppe", "Eye Protection", "eye-protection", 2, categoryStockImages.ppe),
  sub("cat-hearing-protection", "cat-ppe", "Hearing Protection", "hearing-protection", 3, categoryStockImages.ppe),
  sub("cat-respiratory-protection", "cat-ppe", "Respiratory Protection", "respiratory-protection", 4, categoryStockImages.ppe),
  sub("cat-hand-protection", "cat-ppe", "Hand Protection", "hand-protection", 5, categoryStockImages.ppe),
  sub("cat-foot-protection", "cat-ppe", "Foot Protection", "foot-protection", 6, categoryStockImages.ppe),
  {
    id: "cat-caps-hats",
    name: "Caps & Hats",
    slug: "caps-hats",
    description: "Branded headwear for teams and promotions.",
    image: img(categoryStockImages.capsHats, "Caps & Hats"),
    order: 5,
  },
  sub("cat-beanies", "cat-caps-hats", "Beanies", "beanies", 1, categoryStockImages.capsHats),
  sub("cat-caps", "cat-caps-hats", "Caps", "caps", 2, categoryStockImages.capsHats),
  {
    id: "cat-bags",
    name: "Bags",
    slug: "bags",
    description: "Bags and holdalls — ideal for embroidery and print.",
    image: img(categoryStockImages.bags, "Bags"),
    order: 6,
  },
  sub("cat-backpacks", "cat-bags", "Backpacks", "backpacks", 1, categoryStockImages.bags),
  sub("cat-gym-bags", "cat-bags", "Gym Bags", "gym-bags", 2, categoryStockImages.bags),
  sub("cat-tote-bags", "cat-bags", "Tote Bags", "tote-bags", 3, categoryStockImages.bags),
  sub("cat-travel-holdalls", "cat-bags", "Travel & Holdalls", "travel-holdalls", 4, categoryStockImages.bags),
  sub("cat-other-bags", "cat-bags", "Other Bags", "other-bags", 5, categoryStockImages.bags),
]
