export interface NavItem {
  name: string
  href: string
}

export interface NavSection {
  label: string
  items: NavItem[]
}

export const shopLinks: NavItem[] = [
  { name: "Clothing", href: "/clothing" },
  { name: "Jackets & Fleeces", href: "/jackets-fleeces" },
  { name: "Hi-Vis Workwear", href: "/hi-vis-workwear" },
  { name: "PPE", href: "/ppe" },
  { name: "Caps & Hats", href: "/caps-hats" },
  { name: "Bags", href: "/bags" },
]

export const infoLinks: NavItem[] = [
  { name: "All Products", href: "/shop" },
  { name: "All Brands", href: "/brands" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
  { name: "FAQ", href: "/faq" },
]

export const mobileMenuSections: NavSection[] = [
  { label: "Shop", items: shopLinks },
  { label: "Info", items: infoLinks },
]
