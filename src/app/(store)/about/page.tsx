import type { Metadata } from "next"
import Link from "next/link"
import { siteConfig } from "@/lib/config"
import { buildPageMetadata } from "@/lib/seo"
import { localSeo } from "@/lib/seo"

export const metadata: Metadata = buildPageMetadata({
  title: `About Us — Custom Workwear & Branded Clothing Farnborough`,
  description: `Learn about ${siteConfig.name} — Farnborough's trusted supplier for custom workwear, branded clothing, logo printing and embroidery across Hampshire, Surrey and Berkshire.`,
  path: "/about",
  keywords: ["about workwear Farnborough", "branded clothing company Hampshire"],
})

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight">
        About {siteConfig.name}
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Your Farnborough partner for custom workwear, branded clothing, logo printing
        and embroidery.
      </p>

      <div className="mt-8 space-y-6 text-muted-foreground">
        <p>
          Based in <strong className="text-foreground">{localSeo.city}</strong>
          , {localSeo.county}, {siteConfig.name} helps businesses, trades, schools
          and events teams look professional with{" "}
          <strong className="text-foreground">branded workwear</strong> and{" "}
          <strong className="text-foreground">corporate clothing</strong>. From
          embroidered polo shirts and printed t-shirts to hi-vis jackets, caps
          and uniforms — we make ordering simple with an online catalogue and
          no-obligation quote requests.
        </p>
        <p>
          We serve customers across {localSeo.serviceAreas.join(", ")} and the
          wider South East. Whether you need a one-off batch for a charity run or
          ongoing uniform supply for your workforce, our team reviews your
          artwork, confirms pricing and arranges payment by bank transfer once
          you are happy to proceed.
        </p>

        <h2 className="!mt-12 text-xl font-semibold text-foreground">
          What we do
        </h2>
        <ul className="list-inside list-disc space-y-2">
          <li>Screen print &amp; transfer print on workwear</li>
          <li>Embroidery — chest, back, sleeve &amp; cap</li>
          <li>Hi-vis &amp; PPE branding for construction &amp; trades</li>
          <li>Corporate clothing &amp; team uniforms</li>
          <li>Free online quotes — typical response within 24 hours</li>
        </ul>

        <h2 className="!mt-12 text-xl font-semibold text-foreground">
          Why choose us in Farnborough?
        </h2>
        <p>
          Local businesses search for <em>custom workwear Farnborough</em>,{" "}
          <em>branded clothing Hampshire</em> and <em>embroidery Farnborough</em>{" "}
          — we are built for exactly that. Configure products on our website,
          upload your logo, and we handle the rest with clear communication and
          fair pricing.
        </p>

        <p>
          <Link href="/shop" className="font-medium text-foreground underline">
            Browse our workwear catalogue
          </Link>
          {" "}or{" "}
          <Link href="/contact" className="font-medium text-foreground underline">
            contact us
          </Link>{" "}
          for help choosing the right garments for your team.
        </p>
      </div>
    </div>
  )
}
