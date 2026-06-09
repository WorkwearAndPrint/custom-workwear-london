import Link from "next/link"
import { localSeo, primaryKeywords } from "@/lib/seo"
import { siteConfig } from "@/lib/config"

/** Visible local SEO content — natural keyword-rich copy for London workwear & print */
export function LocalSeoBlock({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <section
        aria-label="Workwear and branded clothing services in London"
        className="border-t bg-neutral-50 py-10"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-muted-foreground">
            <strong className="text-foreground">
              Custom workwear &amp; branded clothing in {localSeo.city}
            </strong>
            {" — "}
            logo printing, embroidery, hi-vis branding &amp; uniform quotes for{" "}
            {localSeo.serviceAreas.slice(0, 5).join(", ")} &amp; across Greater London.{" "}
            <Link href="/shop" className="underline hover:text-foreground">
              Browse catalogue
            </Link>
            {" · "}
            <Link href="/contact" className="underline hover:text-foreground">
              Get a quote
            </Link>
          </p>
        </div>
      </section>
    )
  }

  return (
    <section
      aria-label="Custom workwear and branded clothing services in London"
      className="border-t bg-neutral-50"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight">
          Custom workwear &amp; branded clothing in London
        </h2>
        <div className="mt-6 grid gap-8 text-sm leading-relaxed text-muted-foreground lg:grid-cols-2">
          <div className="space-y-4">
            <p>
              <strong className="text-foreground">{siteConfig.name}</strong> is
              your specialist for{" "}
              <strong className="text-foreground">custom workwear</strong>,{" "}
              <strong className="text-foreground">branded clothing</strong>,{" "}
              <strong className="text-foreground">logo printing</strong> and{" "}
              <strong className="text-foreground">embroidery</strong> in{" "}
              {localSeo.city}. Whether you need branded t-shirts, polo shirts,
              hoodies, hi-vis jackets, caps or corporate uniforms, configure
              your order online and send a free quote request — we serve
              businesses across {localSeo.serviceAreas.join(", ")}.
            </p>
            <p>
              Searching for <em>custom workwear London</em>,{" "}
              <em>branded clothing London</em>, <em>embroidery London</em> or{" "}
              <em>logo printing London</em>? Our catalogue covers clothing,
              jackets &amp; fleeces, hi-vis workwear, PPE, caps &amp; hats and
              bags — all available with screen print, transfer print or
              embroidery on chest, back, sleeve and more.
            </p>
          </div>
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              Services we offer
            </h3>
            <ul className="list-inside list-disc space-y-1">
              <li>Custom t-shirt &amp; polo shirt printing — London &amp; Greater London</li>
              <li>Embroidered workwear &amp; corporate uniforms</li>
              <li>Hi-vis &amp; safety workwear with your logo</li>
              <li>Team kits, event merchandise &amp; promotional clothing</li>
              <li>No-obligation online quotes — fast response within 24 hours</li>
            </ul>
            <h3 className="text-base font-semibold text-foreground">
              Areas we cover
            </h3>
            <p>
              We supply and brand workwear for companies across{" "}
              {localSeo.serviceAreas.join(", ")} and the wider Greater London
              area. Contact us for bulk orders, trade quotes and repeat uniform
              programmes.
            </p>
          </div>
        </div>
        <nav
          aria-label="Popular workwear and print searches"
          className="mt-8 flex flex-wrap gap-2"
        >
          {primaryKeywords.slice(0, 10).map((kw) => (
            <Link
              key={kw}
              href="/shop"
              className="rounded-full border border-border bg-white px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              {kw}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}

/** Supplementary crawlable copy — visually hidden, accessible to screen readers & bots */
export function SeoKeywordsAssistive() {
  return (
    <div className="sr-only" aria-hidden={false}>
      <p>
        London workwear printing, custom workwear London, branded clothing London,
        embroidery London, logo printing London, branded workwear Westminster,
        custom t-shirts Camden, polo printing Islington, hi-vis workwear Hackney,
        corporate clothing Southwark, uniform embroidery Lambeth, workwear printing
        Greenwich, screen printing Wandsworth, company uniforms Greater London,
        custom hoodies London, promotional clothing London, PPE branding London,
        workwear quote online UK.
      </p>
    </div>
  )
}
