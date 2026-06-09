import type { Metadata } from "next"
import { buildPageMetadata } from "@/lib/seo"
import { siteConfig } from "@/lib/config"
import { localSeo } from "@/lib/seo"

export const metadata: Metadata = buildPageMetadata({
  title: `Contact — Custom Workwear & Branded Clothing London`,
  description: `Contact ${siteConfig.name} for custom workwear and branded clothing quotes in London. Logo printing, embroidery & uniforms — ${localSeo.email}.`,
  path: "/contact",
  keywords: ["contact workwear London", "branded clothing quote London"],
})

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
