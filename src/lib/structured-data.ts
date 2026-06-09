import { siteConfig } from "./config"
import { localSeo, primaryKeywords } from "./seo"

interface BreadcrumbItem {
  name: string
  href: string
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteConfig.url}${item.href}`,
    })),
  }
}

export function localBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteConfig.url}/#localbusiness`,
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    email: localSeo.email,
    telephone: localSeo.phone,
    image: `${siteConfig.url}/images/og-default.jpg`,
    priceRange: "££",
    currenciesAccepted: "GBP",
    paymentAccepted: "Bank transfer",
    address: {
      "@type": "PostalAddress",
      streetAddress: localSeo.streetAddress,
      addressLocality: localSeo.city,
      addressRegion: localSeo.county,
      postalCode: localSeo.postalCode,
      addressCountry: localSeo.countryCode,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: localSeo.latitude,
      longitude: localSeo.longitude,
    },
    areaServed: localSeo.serviceAreas.map((area) => ({
      "@type": "Place",
      name: area,
    })),
    knowsAbout: primaryKeywords.slice(0, 12),
    sameAs: Object.values(siteConfig.social).filter(Boolean),
  }
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteConfig.url}/#organization`,
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/images/og-default.jpg`,
    email: localSeo.email,
    telephone: localSeo.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: localSeo.city,
      addressRegion: localSeo.county,
      postalCode: localSeo.postalCode,
      addressCountry: localSeo.countryCode,
    },
  }
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.url}/#website`,
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: siteConfig.locale,
    publisher: { "@id": `${siteConfig.url}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.url}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }
}

export function serviceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Custom workwear, branded clothing, printing and embroidery",
    provider: { "@id": `${siteConfig.url}/#localbusiness` },
    areaServed: localSeo.serviceAreas.map((area) => ({
      "@type": "AdministrativeArea",
      name: area,
    })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Workwear, branded clothing & print services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Custom logo printing on workwear",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Embroidery on uniforms and corporate clothing",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Hi-vis and PPE branding",
          },
        },
      ],
    },
  }
}

export function faqPageJsonLd(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }
}

export function productJsonLd(product: {
  name: string
  description: string
  slug: string
  images: Array<{ url: string }>
  price: number
  currency: string
  rating: number
  reviewCount: number
  brandName?: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => i.url),
    url: `${siteConfig.url}/${product.slug}`,
    brand: product.brandName
      ? { "@type": "Brand", name: product.brandName }
      : { "@type": "Brand", name: siteConfig.name },
    offers: {
      "@type": "Offer",
      price: (product.price / 100).toFixed(2),
      priceCurrency: product.currency,
      availability: "https://schema.org/InStock",
      url: `${siteConfig.url}/${product.slug}`,
      seller: { "@id": `${siteConfig.url}/#localbusiness` },
      areaServed: localSeo.city,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  }
}
