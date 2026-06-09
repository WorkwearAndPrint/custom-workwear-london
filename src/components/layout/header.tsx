"use client"

import Link from "next/link"
import { Search, Menu, ChevronDown } from "lucide-react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { SearchModal } from "@/components/search/search-modal"
import { cn } from "@/lib/utils"
import { mobileMenuSections } from "@/lib/navigation"
import { ShopCategoryNav } from "@/components/layout/shop-category-nav"
import { siteConfig } from "@/lib/config"
import { useTranslations } from "next-intl"
import { useState, useEffect } from "react"
import type { Category } from "@/types"

interface HeaderProps {
  categories?: Category[]
}

export function Header({ categories = [] }: HeaderProps) {
  const allCategories = categories
  const t = useTranslations("nav")
  const tCommon = useTranslations("common")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              className="inline-flex items-center justify-center rounded-md p-2 text-foreground/60 hover:bg-accent hover:text-foreground lg:hidden"
              aria-label={t("openMenu")}
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="left" className="!w-full !gap-0 sm:!w-80" showCloseButton={false}>
              <div className="shrink-0 px-6 pt-5 pb-2">
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  &larr; {tCommon("close")}
                </button>
              </div>

              <nav className="flex flex-1 flex-col overflow-y-auto px-6 pb-8">
                {mobileMenuSections.map((section, sectionIdx) => (
                  <div key={section.label}>
                    {sectionIdx > 0 && <div className="my-4 border-t" />}
                    <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                      {section.label}
                    </p>
                    <div className="ml-3">
                      {section.items.map((item) => {
                        const slug = item.href.replace("/", "")
                        const parentCat = allCategories.find((c) => c.slug === slug)
                        const subcats = parentCat
                          ? allCategories.filter((c) => c.parentId === parentCat.id)
                          : []
                        const hasSubcats = subcats.length > 0
                        const isExpanded = expandedCategory === item.name

                        return (
                          <div key={item.name}>
                            <div className="flex items-center">
                              <Link
                                href={item.href}
                                className="flex-1 py-2.5 text-sm font-medium text-foreground transition-colors hover:text-foreground/70"
                                onClick={() => setMobileMenuOpen(false)}
                              >
                                {item.name}
                              </Link>
                              {hasSubcats && (
                                <button
                                  onClick={() =>
                                    setExpandedCategory(isExpanded ? null : item.name)
                                  }
                                  className="p-2 text-muted-foreground hover:text-foreground"
                                  aria-label={`${isExpanded ? "Collapse" : "Expand"} ${item.name}`}
                                  aria-expanded={isExpanded}
                                >
                                  <ChevronDown
                                    className={cn(
                                      "h-4 w-4 transition-transform",
                                      isExpanded && "rotate-180"
                                    )}
                                  />
                                </button>
                              )}
                            </div>
                            {hasSubcats && isExpanded && (
                              <div className="mb-2 ml-4 flex flex-col border-l pl-4">
                                {subcats.map((sub) => (
                                  <Link
                                    key={sub.id}
                                    href={`/${sub.slug}`}
                                    className="py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                                    onClick={() => setMobileMenuOpen(false)}
                                  >
                                    {sub.name}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </nav>
            </SheetContent>
          </Sheet>

          <Link href="/" className="shrink-0 text-xl font-semibold tracking-tight">
            {siteConfig.name}
          </Link>

          <div className="hidden flex-1 justify-center lg:flex">
            <ShopCategoryNav categories={allCategories} />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden min-w-[220px] items-center gap-2 rounded-lg border bg-neutral-50 px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-foreground/20 hover:bg-neutral-100 md:flex lg:min-w-[280px]"
              aria-label={t("searchProducts")}
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-left">Search products...</span>
              <kbd className="hidden rounded border bg-white px-1.5 py-0.5 text-[10px] font-medium lg:inline">
                ⌘K
              </kbd>
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-accent md:hidden"
              aria-label={t("searchProducts")}
            >
              <Search className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
