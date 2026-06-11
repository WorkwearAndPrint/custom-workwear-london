// ============================================================================
// Redirects — Single source of truth for URL redirects.
// Consumed by next.config.ts at build/runtime.
//
// Use `permanent: true` for 301 (SEO — search engines will update their index).
// Use `permanent: false` for 302 (temporary redirects).
//
// Patterns use path-to-regexp syntax, same as Next.js rewrites.
// See: https://nextjs.org/docs/app/api-reference/config/next-config-js/redirects
// ============================================================================

export interface RedirectRule {
  source: string
  destination: string
  permanent: boolean
}

export const redirects: RedirectRule[] = [
  // Legacy URL patterns from earlier ecommerce platforms — these are common
  // paths that Shopify, WooCommerce, etc. use. Uncomment as needed when
  // migrating from another platform.

  // Shopify-style product and collection URLs
  // {
  //   source: "/products/:slug",
  //   destination: "/:slug",
  //   permanent: true,
  // },
  // {
  //   source: "/collections/:slug",
  //   destination: "/:slug",
  //   permanent: true,
  // },
  // {
  //   source: "/collections/:category/products/:product",
  //   destination: "/:product",
  //   permanent: true,
  // },

  // WooCommerce-style
  // {
  //   source: "/product/:slug",
  //   destination: "/:slug",
  //   permanent: true,
  // },
  // {
  //   source: "/product-category/:slug",
  //   destination: "/:slug",
  //   permanent: true,
  // },

  // Generic common paths
  // {
  //   source: "/store",
  //   destination: "/shop",
  //   permanent: true,
  // },
  // {
  //   source: "/catalog",
  //   destination: "/shop",
  //   permanent: true,
  // },

  {
    source: "/klasicke-tricko",
    destination: "/classic-t-shirt",
    permanent: true,
  },
  {
    source: "/polokosile",
    destination: "/polo-shirt",
    permanent: true,
  },
  {
    source: "/mikina-s-kapuci",
    destination: "/hooded-sweatshirt",
    permanent: true,
  },
  { source: "/workwear", destination: "/clothing", permanent: true },
  { source: "/polos", destination: "/polo-shirts", permanent: true },

  { source: "/cart", destination: "/shop", permanent: true },
  { source: "/wishlist", destination: "/shop", permanent: true },
  { source: "/account", destination: "/", permanent: true },
  { source: "/account/:path*", destination: "/", permanent: true },
  { source: "/auth/:path*", destination: "/", permanent: true },
  { source: "/checkout", destination: "/shop", permanent: true },
  { source: "/checkout/:path*", destination: "/shop", permanent: true },
  { source: "/admin", destination: "/", permanent: true },
  { source: "/admin/:path*", destination: "/", permanent: true },

  { source: "/workwear-farnborough", destination: "/", permanent: true },
  { source: "/custom-print-farnborough", destination: "/", permanent: true },
  { source: "/embroidery-farnborough", destination: "/", permanent: true },
  { source: "/workwear-hampshire", destination: "/shop", permanent: true },
  { source: "/custom-workwear-farnborough", destination: "/", permanent: true },
  { source: "/branded-clothing-farnborough", destination: "/", permanent: true },
  { source: "/workwear-london", destination: "/shop", permanent: true },
  { source: "/custom-workwear-london", destination: "/shop", permanent: true },
  { source: "/branded-clothing-london", destination: "/shop", permanent: true },
  { source: "/custom-workwear", destination: "/shop", permanent: true },
  { source: "/logo-printing", destination: "/shop", permanent: true },
  { source: "/branded-workwear", destination: "/shop", permanent: true },
  { source: "/workwear-print-easy", destination: "/", permanent: true },
]
