// ============================================================================
// Store Configuration — Single source of truth for all store-wide settings.
// Edit this file to customize the store name, contact info, social links, etc.
// ============================================================================

export const siteConfig = {
  // Branding
  name: "Custom Workwear Farnborough",
  tagline: "Custom workwear, branded clothing, print & embroidery in Farnborough.",
  description:
    "Farnborough custom workwear & branded clothing specialists. Logo printing, embroidery & corporate uniforms for Hampshire, Surrey & Berkshire. Free online quotes.",

  // Announcement bar (set to "" to hide)
  announcement:
    "Custom workwear & branded clothing in Farnborough — request a quote online, reply within 24 hours",

  // URLs
  url: process.env.NEXT_PUBLIC_BASE_URL ?? "https://customworkwearfarnborough.com",

  // Contact — Farnborough NAP (update with your real address)
  contact: {
    email: "info@customworkwearfarnborough.com",
    phone: "01252 000 000",
    address: {
      street: "Farnborough Business Park",
      suite: "",
      city: "Farnborough",
      state: "Hampshire",
      zip: "GU14 6XX",
    },
  },

  // Social links (set to "" to hide)
  social: {
    twitter: "https://x.com/epicdesignlabs",
    instagram: "https://instagram.com/epicdesignlabs",
    facebook: "https://facebook.com/epicdesignlabs",
    youtube: "",
    tiktok: "",
  },

  // Shipping
  freeShippingThreshold: 7500, // in pence (£75.00)
  taxRate: 0.2, // 20% VAT

  // Currency & locale
  currency: "GBP",
  locale: "en-GB",

  // Legal
  copyrightYear: new Date().getFullYear(),
} as const

export type SiteConfig = typeof siteConfig
