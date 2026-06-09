import Link from "next/link"
import { Separator } from "@/components/ui/separator"
import { siteConfig } from "@/lib/config"
import { localSeo } from "@/lib/seo"
import { LocalSeoBlock } from "@/components/seo/local-seo-block"

const footerLinks = {
  shop: [
    { name: "All Workwear", href: "/shop" },
    { name: "Clothing", href: "/clothing" },
    { name: "Hi-Vis Workwear", href: "/hi-vis-workwear" },
    { name: "Custom T-Shirts", href: "/t-shirts" },
    { name: "Polo Shirts", href: "/polo-shirts" },
  ],
  services: [
    { name: "Logo Printing", href: "/shop" },
    { name: "Embroidery", href: "/shop" },
    { name: "Hi-Vis Branding", href: "/hi-vis-workwear" },
    { name: "Request a Quote", href: "/shop" },
  ],
  company: [
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "FAQ", href: "/faq" },
  ],
  legal: [
    { name: "Shipping Policy", href: "/policies/shipping" },
    { name: "Returns & Refunds", href: "/policies/returns" },
    { name: "Privacy Policy", href: "/policies/privacy" },
    { name: "Terms of Service", href: "/policies/terms" },
  ],
}

export function Footer() {
  const { address, email, phone } = siteConfig.contact

  return (
    <footer className="border-t bg-white">
      <LocalSeoBlock compact />
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-6">
          <div className="col-span-2">
            <Link href="/" className="text-xl font-semibold tracking-tight">
              {siteConfig.name}
            </Link>
            <p className="mt-4 text-sm text-muted-foreground">
              {siteConfig.tagline}
            </p>
            <address className="mt-4 not-italic text-sm text-muted-foreground">
              <strong className="block text-foreground">
                {localSeo.city}, {localSeo.county}
              </strong>
              {address.street}
              <br />
              {address.city}, {address.state} {address.zip}
              <br />
              <a
                href={`mailto:${email}`}
                className="mt-2 inline-block hover:text-foreground hover:underline"
              >
                {email}
              </a>
              {phone && (
                <>
                  <br />
                  <a
                    href={`tel:${localSeo.phone}`}
                    className="hover:text-foreground hover:underline"
                  >
                    {phone}
                  </a>
                </>
              )}
            </address>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Shop</h3>
            <ul className="mt-4 space-y-2">
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Services</h3>
            <ul className="mt-4 space-y-2">
              {footerLinks.services.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Company</h3>
            <ul className="mt-4 space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Legal</h3>
            <ul className="mt-4 space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <p className="text-xs text-muted-foreground">
          &copy; {siteConfig.copyrightYear} {siteConfig.name}. Custom workwear,
          print &amp; embroidery in {localSeo.city}, {localSeo.county}. Serving{" "}
          {localSeo.serviceAreas.slice(0, 6).join(", ")} &amp; surrounding areas.
        </p>
      </div>
    </footer>
  )
}
