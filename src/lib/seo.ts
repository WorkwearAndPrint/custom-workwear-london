import type { Metadata } from "next"
import { siteConfig } from "@/lib/config"

/** Primary H1 / brand positioning for Farnborough */
export const brandHeadline = "Custom Workwear & Branded Clothing Farnborough"

/** Local SEO — Farnborough, Hampshire, UK */
export const localSeo = {
  city: "Farnborough",
  county: "Hampshire",
  region: "South East England",
  regionCode: "GB-ENG",
  country: "United Kingdom",
  countryCode: "GB",
  postalCode: "GU14",
  streetAddress: "Farnborough Business Park",
  latitude: 51.2942,
  longitude: -0.7556,
  phone: "+44 1252 000000",
  phoneDisplay: "01252 000 000",
  email: "info@customworkwearfarnborough.com",
  serviceAreas: [
    "Farnborough",
    "Aldershot",
    "Fleet",
    "Camberley",
    "Frimley",
    "Yateley",
    "Farnham",
    "Basingstoke",
    "Guildford",
    "Woking",
    "Hampshire",
    "Surrey",
    "Berkshire",
  ],
} as const

export const primaryKeywords = [
  "custom workwear Farnborough",
  "branded workwear Farnborough",
  "branded clothing Farnborough",
  "custom print Farnborough",
  "embroidery Farnborough",
  "logo printing Farnborough",
  "corporate clothing Farnborough",
  "uniform printing Hampshire",
  "hi-vis workwear Farnborough",
  "workwear printing Surrey",
  "custom t-shirts Farnborough",
  "polo shirt printing Farnborough",
  "company workwear Hampshire",
  "screen printing Farnborough",
  "quote workwear printing",
] as const

export const defaultTitle =
  "Custom Workwear & Branded Clothing Farnborough | Print & Embroidery Hampshire"

export const defaultDescription =
  "Custom Workwear Farnborough — branded clothing, logo printing & embroidery for Hampshire, Surrey & Berkshire. T-shirts, polos, hoodies, hi-vis & PPE. Free online quotes."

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
  return `${name} — Custom Print & Embroidery Farnborough | ${siteConfig.name}`
}

export function productMetaDescription(name: string): string {
  return `Order ${name} with custom logo print or embroidery in Farnborough, Hampshire. Configure online and request a free quote from Custom Workwear Farnborough.`
}

export function categoryMetaTitle(name: string): string {
  return `${name} Farnborough | Custom Workwear & Branded Clothing Hampshire`
}

export function categoryMetaDescription(name: string): string {
  return `Browse ${name.toLowerCase()} for custom print and embroidery in Farnborough. Custom Workwear Farnborough supplies Hampshire, Surrey & Berkshire — request a no-obligation quote online.`
}
