import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { siteConfig } from "@/lib/config"
import {
  brandHeadline,
  buildPageMetadata,
  defaultDescription,
  defaultTitle,
  localSeo,
} from "@/lib/seo"
import { LocalSeoBlock } from "@/components/seo/local-seo-block"
import { ProductGrid } from "@/components/products/product-grid"
import { NewsletterForm } from "@/components/layout/newsletter-form"
import { PLACEHOLDER_IMAGE } from "@/lib/constants"
import { categoryStockImages } from "@/data/categories"
import { productRepository, categoryRepository } from "@/lib/repositories"

export const metadata: Metadata = buildPageMetadata({
  title: defaultTitle,
  description: defaultDescription,
  path: "/",
})

export default async function HomePage() {
  const topCategories = await categoryRepository.getTopLevel()
  const featuredProducts = await productRepository.getFeatured(4)

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative flex min-h-[560px] items-center justify-center overflow-hidden sm:min-h-[650px]">
        <Image
          src={categoryStockImages.hero}
          alt="Custom printed workwear"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center text-white">
          <Badge variant="secondary" className="mb-4">
            {siteConfig.announcement}
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {brandHeadline}
          </h1>
          <p className="mt-6 text-lg text-white/90">
            {siteConfig.name} — custom workwear, branded clothing, logo printing
            &amp; embroidery in {localSeo.city}. Choose a product, configure print
            or embroidery, and send a free quote request.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button size="lg" asChild>
              <Link href="/shop">
                Browse catalogue
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/40 bg-white/10 text-white hover:bg-white/20"
              asChild
            >
              <Link href="/contact">Contact</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Top-level categories */}
      <section className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Shop by category</h2>
          <Link
            href="/shop"
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            View all
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {topCategories.map((category) => (
            <Link key={category.id} href={`/${category.slug}`} className="group">
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-neutral-100">
                <Image
                  src={category.image?.url ?? PLACEHOLDER_IMAGE}
                  alt={category.image?.alt ?? category.name}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 16vw"
                />
              </div>
              <div className="mt-3 text-center">
                <h3 className="text-sm font-medium group-hover:underline">
                  {category.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Featured products</h2>
          <Link
            href="/shop"
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            View all
          </Link>
        </div>
        <div className="mt-8">
          <ProductGrid products={featuredProducts} />
        </div>
      </section>

      {/* How it works */}
      <section className="border-t bg-neutral-50">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
            How it works
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Step 1
              </p>
              <h3 className="mt-2 text-lg font-semibold">Configure</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Pick colour, sizes, print or embroidery positions, and upload your logo.
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Step 2
              </p>
              <h3 className="mt-2 text-lg font-semibold">Send quote</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Submit your request with a calculated price — no payment on the website.
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Step 3
              </p>
              <h3 className="mt-2 text-lg font-semibold">We confirm</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                We review your artwork by email, confirm the final price, and arrange payment.
              </p>
            </div>
          </div>
        </div>
      </section>

      <LocalSeoBlock />

      {/* Newsletter CTA */}
      <section className="bg-neutral-900 text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center px-4 py-16 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Join our newsletter
          </h2>
          <p className="mt-4 text-neutral-400">
            Get updates on new arrivals and exclusive offers.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </div>
  )
}
