import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { productRepository, categoryRepository, brandRepository } from "@/lib/repositories"
import { ProductDetailView } from "./product-detail-view"
import { CategoryView } from "./category-view"
import { BrandView } from "./brand-view"
import { getProductFromPrice } from "@/lib/quote-pricing"
import { formatPrice } from "@/lib/utils"
import { siteConfig } from "@/lib/config"
import {
  buildPageMetadata,
  categoryMetaDescription,
  categoryMetaTitle,
  productMetaDescription,
  productMetaTitle,
} from "@/lib/seo"
import data from "@/data/products.json"
import { categories as allCategories } from "@/data/categories"
import { allCatalogProducts } from "@/data/catalog"

interface SlugPageProps {
  params: Promise<{ slug: string }>
}

// Only render slugs returned by generateStaticParams — any other slug
// automatically gets a proper 404 response. Rebuild/redeploy to pick
// up new products, categories, or brands.
export const dynamicParams = false

export async function generateStaticParams() {
  const productSlugs = allCatalogProducts
    .filter((p) => p.status === "active")
    .map((p) => ({ slug: p.slug }))
  const categorySlugs = allCategories.map((c) => ({ slug: c.slug }))
  const brandSlugs = (data as { brands?: { slug: string }[] }).brands?.map(
    (b) => ({ slug: b.slug })
  ) ?? []

  return [...productSlugs, ...categorySlugs, ...brandSlugs]
}

export async function generateMetadata({
  params,
}: SlugPageProps): Promise<Metadata> {
  const { slug } = await params

  const product = await productRepository.getBySlug(slug)
  if (product) {
    const variant = product.variants[0]
    const fromPrice = getProductFromPrice(product)
    const price = variant ? formatPrice(fromPrice, variant.currency) : ""
    return {
      ...buildPageMetadata({
        title: productMetaTitle(product.name),
        description: productMetaDescription(product.name),
        path: `/${product.slug}`,
        keywords: [
          `${product.name} Farnborough`,
          `custom ${product.name.toLowerCase()} printing`,
        ],
        ogImage: product.images[0]?.url,
      }),
      other: {
        "product:price:amount": variant
          ? String(fromPrice / 100)
          : "",
        "product:price:currency": variant?.currency ?? "GBP",
      },
    }
  }

  const category = await categoryRepository.getBySlug(slug)
  if (category) {
    return buildPageMetadata({
      title: categoryMetaTitle(category.name),
      description: categoryMetaDescription(category.name),
      path: `/${category.slug}`,
      keywords: [
        `${category.name} Farnborough`,
        `branded ${category.name.toLowerCase()} Hampshire`,
        "custom workwear",
      ],
    })
  }

  const brand = await brandRepository.getBySlug(slug)
  if (brand) {
    return {
      title: brand.name,
      description: brand.description,
      alternates: { canonical: `/${brand.slug}` },
      openGraph: {
        title: brand.name,
        description: brand.description,
        type: "website",
        url: `${siteConfig.url}/${brand.slug}`,
      },
    }
  }

  return { title: "Not Found" }
}

export default async function SlugPage({ params }: SlugPageProps) {
  const { slug } = await params

  // Check product first
  const product = await productRepository.getBySlug(slug)
  if (product) {
    // Pick the most specific category (prefer one with a parentId, i.e. a subcategory)
    const productCategories = await Promise.all(
      product.categoryIds.map((id) => categoryRepository.getById(id))
    )
    const validCategories = productCategories.filter(
      (c): c is NonNullable<typeof c> => c !== null
    )
    const primaryCategory =
      validCategories.find((c) => c.parentId) ?? validCategories[0] ?? null

    const [relatedProducts, brand, categoryAncestors] = await Promise.all([
      primaryCategory
        ? productRepository
            .getByCategory(primaryCategory.slug, { page: 1, limit: 5 })
            .then((r) => r.items.filter((p) => p.id !== product.id).slice(0, 4))
        : Promise.resolve([]),
      brandRepository.getById(product.brandId),
      primaryCategory
        ? categoryRepository.getAncestors(primaryCategory.id)
        : Promise.resolve([]),
    ])

    return (
      <ProductDetailView
        product={product}
        relatedProducts={relatedProducts}
        brand={brand}
        categoryAncestors={categoryAncestors}
      />
    )
  }

  // Check category
  const category = await categoryRepository.getBySlug(slug)
  if (category) {
    const [{ items: products, pagination }, subcategories, ancestors] =
      await Promise.all([
        productRepository.getByCategory(slug, { page: 1, limit: 40 }),
        categoryRepository.getChildren(category.id),
        categoryRepository.getAncestors(category.id),
      ])
    return (
      <CategoryView
        category={category}
        products={products}
        pagination={pagination}
        subcategories={subcategories}
        ancestors={ancestors}
      />
    )
  }

  // Check brand
  const brand = await brandRepository.getBySlug(slug)
  if (brand) {
    const { items: products, pagination } = await productRepository.list(
      { tags: [] },
      undefined,
      { page: 1, limit: 40 }
    )
    const brandProducts = products.filter((p) => p.brandId === brand.id)
    return (
      <BrandView
        brand={brand}
        products={brandProducts}
        pagination={{ ...pagination, total: brandProducts.length, totalPages: 1, hasNext: false }}
      />
    )
  }

  notFound()
}
