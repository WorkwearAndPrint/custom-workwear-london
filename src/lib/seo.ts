import type { Metadata } from "next"
import { siteConfig } from "@/lib/config"

/** Primary H1 / brand positioning for London */
export const brandHeadline = "Custom Workwear & Branded Clothing London"

/** Local SEO — London, UK */
export const localSeo = {
  city: "London",
  county: "Greater London",
  region: "London",
  regionCode: "GB-ENG",
  country: "United Kingdom",
  countryCode: "GB",
  postalCode: "EC1",
  streetAddress: "London",
  latitude: 51.5074,
  longitude: -0.1278,
  phone: "+44 20 7946 0000",
  phoneDisplay: "020 7946 0000",
  email: "info@customworkwearlondon.co.uk",
  serviceAreas: [
    "London",
    "Central London",
    "City of London",
    "Westminster",
    "Camden",
    "Islington",
    "Hackney",
    "Tower Hamlets",
    "Southwark",
    "Lambeth",
    "Greenwich",
    "Wandsworth",
    "Hammersmith & Fulham",
    "Kensington & Chelsea",
    "Croydon",
    "Ealing",
    "Brent",
    "Greater London",
  ],
} as const

export const primaryKeywords = [
  "custom workwear london",
  "branded workwear london",
  "branded clothing london",
  "custom print london",
  "embroidery london",
  "logo printing london",
  "corporate clothing london",
  "uniform printing london",
  "hi-vis workwear london",
  "workwear printing london",
  "custom t-shirts london",
  "polo shirt printing london",
  "company workwear london",
  "screen printing london",
  "quote workwear printing",
] as const

export const defaultTitle =
  "Custom Workwear & Branded Clothing London | Print & Embroidery"

export const defaultDescription =
  "Custom Workwear London — branded clothing, logo printing & embroidery for Greater London businesses. T-shirts, polos, hoodies, hi-vis & PPE. Free online quotes."

interface PageMetadataOptions {
  title: string
  description: string
  path: string
  keywords?: string[]
  ogImage?: string
  noIndex?: boolean
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords = [],
  ogImage,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const url = `${siteConfig.url}${path}`
  const allKeywords = [...new Set([...primaryKeywords, ...keywords])]

  return {
    title,
    description,
    keywords: allKeywords,
    alternates: { canonical: path },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true } },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale.replace("-", "_"),
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage, alt: title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    other: {
      "geo.region": localSeo.regionCode,
      "geo.placename": localSeo.city,
      "geo.position": `${localSeo.latitude};${localSeo.longitude}`,
      ICBM: `${localSeo.latitude}, ${localSeo.longitude}`,
    },
  }
}

export function productMetaTitle(name: string): string {
  return `${name} — Custom Print & Embroidery London | ${siteConfig.name}`
}

export function productMetaDescription(name: string): string {
  return `Order ${name} with custom logo print or embroidery in London. Configure online and request a free quote from Custom Workwear London.`
}

export function categoryMetaTitle(name: string): string {
  return `${name} London | Custom Workwear & Branded Clothing`
}

export function categoryMetaDescription(name: string): string {
  return `Browse ${name.toLowerCase()} for custom print and embroidery in London. Custom Workwear London supplies Greater London businesses — request a no-obligation quote online.`
}
