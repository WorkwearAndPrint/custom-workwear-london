"use client"

import Link from "next/link"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import type { Category } from "@/types"

interface ShopCategoryNavProps {
  categories: Category[]
}

export function ShopCategoryNav({ categories }: ShopCategoryNavProps) {
  const topLevel = categories
    .filter((c) => !c.parentId)
    .sort((a, b) => a.order - b.order)

  return (
    <NavigationMenu align="start" className="max-w-none flex-1 justify-start">
      <NavigationMenuList className="justify-start gap-0">
        {topLevel.map((parent) => {
          const subcats = categories
            .filter((c) => c.parentId === parent.id)
            .sort((a, b) => a.order - b.order)
          const cols = subcats.length > 8 ? "md:grid-cols-3" : "md:grid-cols-2"

          return (
            <NavigationMenuItem key={parent.id}>
              <NavigationMenuTrigger className="bg-transparent">
                {parent.name}
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul
                  className={`grid w-[280px] gap-1 p-3 sm:w-[360px] ${cols} lg:w-[480px]`}
                >
                  <li className="col-span-full border-b pb-2 mb-1">
                    <NavigationMenuLink
                      render={
                        <Link
                          href={`/${parent.slug}`}
                          className="text-sm font-semibold hover:underline"
                        />
                      }
                    >
                      View all {parent.name}
                    </NavigationMenuLink>
                  </li>
                  {subcats.map((sub) => (
                    <li key={sub.id}>
                      <NavigationMenuLink
                        render={
                          <Link
                            href={`/${sub.slug}`}
                            className="block rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          />
                        }
                      >
                        {sub.name}
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          )
        })}
        <NavigationMenuItem>
          <NavigationMenuLink
            render={
              <Link
                href="/shop"
                className="inline-flex h-9 items-center rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-muted"
              />
            }
          >
            All products
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
