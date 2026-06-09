"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRecentlyViewedStore } from "@/store/recently-viewed"
import { RecentlyViewed } from "@/components/products/recently-viewed"
import { StarRating } from "@/components/products/star-rating"
import { QuoteConfigurator } from "@/components/quote/quote-configurator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { ProductGallery } from "@/components/products/product-gallery"
import { ProductGrid } from "@/components/products/product-grid"
import { breadcrumbJsonLd, productJsonLd } from "@/lib/structured-data"
import {
  getProductColors,
  getProductImagesForColor,
} from "@/lib/product-colors"
import type { Product, Brand, Category } from "@/types"

interface ProductDetailViewProps {
  product: Product
  relatedProducts: Product[]
  brand: Brand | null
  categoryAncestors?: Category[]
}

export function ProductDetailView({
  product,
  relatedProducts,
  brand,
  categoryAncestors = [],
}: ProductDetailViewProps) {
  const colors = getProductColors(product)
  const [selectedColor, setSelectedColor] = useState(colors[0] ?? "Black")

  const galleryImages = useMemo(
    () => getProductImagesForColor(product, selectedColor, product.name),
    [product, selectedColor]
  )

  const addRecentlyViewed = useRecentlyViewedStore((s) => s.addItem)

  useEffect(() => {
    addRecentlyViewed({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.variants[0]?.price ?? 0,
      imageUrl: galleryImages[0]?.url ?? product.images[0]?.url ?? "",
      imageAlt: galleryImages[0]?.alt ?? product.images[0]?.alt ?? product.name,
    })
  }, [
    product.id,
    product.slug,
    product.name,
    product.variants,
    product.images,
    galleryImages,
    addRecentlyViewed,
  ])

  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Catalogue", href: "/shop" },
    ...categoryAncestors.map((c) => ({ name: c.name, href: `/${c.slug}` })),
    { name: product.name, href: `/${product.slug}` },
  ])

  const defaultVariant = product.variants[0]
  const jsonLd = productJsonLd({
    name: product.name,
    description: product.description,
    slug: product.slug,
    images: product.images,
    price: defaultVariant?.price ?? 0,
    currency: defaultVariant?.currency ?? "GBP",
    rating: product.rating,
    reviewCount: product.reviewCount,
    brandName: brand?.name,
  })

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumbLd]) }}
      />

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/shop" />}>Catalogue</BreadcrumbLink>
          </BreadcrumbItem>
          {categoryAncestors.map((cat, idx) => {
            const isLast = idx === categoryAncestors.length - 1
            return (
              <div key={cat.id} className="contents">
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage>{cat.name}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink render={<Link href={`/${cat.slug}`} />}>
                      {cat.name}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </div>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-2 lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery
            images={galleryImages}
            productName={product.name}
            colors={colors}
            selectedColor={selectedColor}
            onColorSelect={setSelectedColor}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-10 lg:gap-12">
          <div>
            <StarRating rating={product.rating} reviewCount={product.reviewCount} />
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              {product.name}
            </h1>
            {brand && (
              <Link
                href={`/${brand.slug}`}
                className="mt-1 text-sm text-muted-foreground hover:text-foreground hover:underline"
              >
                {brand.name}
              </Link>
            )}
            <p className="mt-4 text-muted-foreground">{product.description}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Configure your product below and send a no-obligation quote request.
              We&apos;ll follow up by email — payment is arranged after confirmation.
            </p>
          </div>

          <section className="border-t pt-10">
            <h2 className="text-xl font-bold tracking-tight">
              Configure & request quote
            </h2>
            <div className="mt-6">
              <QuoteConfigurator
                product={product}
                color={selectedColor}
                onColorChange={setSelectedColor}
              />
            </div>
          </section>

          {product.body && (
            <section className="border-t pt-10">
              <div
                className="blog-body"
                dangerouslySetInnerHTML={{ __html: product.body }}
              />
            </section>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold tracking-tight">You may also like</h2>
          <div className="mt-6">
            <ProductGrid products={relatedProducts} />
          </div>
        </section>
      )}

      <RecentlyViewed excludeProductId={product.id} />
    </div>
  )
}
