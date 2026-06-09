"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import type { ProductImage } from "@/types"
import { PLACEHOLDER_IMAGE } from "@/lib/constants"
import { getColorSwatchStyle } from "@/lib/color-palette"
import { cn } from "@/lib/utils"

interface ProductGalleryProps {
  images: ProductImage[]
  productName?: string
  colors?: string[]
  selectedColor?: string
  onColorSelect?: (color: string) => void
}

export function ProductGallery({
  images,
  productName = "Product",
  colors = [],
  selectedColor,
  onColorSelect,
}: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const currentImage = images[selectedIndex] ?? images[0]

  useEffect(() => {
    setSelectedIndex(0)
  }, [images, selectedColor])

  const showColorThumbnails = colors.length > 1 && onColorSelect

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-neutral-100">
        <Image
          src={currentImage?.url ?? PLACEHOLDER_IMAGE}
          alt={currentImage?.alt ?? productName}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
        />
      </div>

      {showColorThumbnails ? (
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => {
            const isSelected = selectedColor === color
            const swatch = getColorSwatchStyle(color)
            return (
              <button
                key={color}
                type="button"
                onClick={() => onColorSelect(color)}
                className={cn(
                  "relative h-16 w-16 overflow-hidden rounded-md border-2 bg-neutral-100 transition-colors",
                  isSelected
                    ? "border-foreground ring-2 ring-foreground ring-offset-2"
                    : "border-transparent hover:border-neutral-300"
                )}
                aria-label={`View ${color}`}
                aria-pressed={isSelected}
                title={color}
              >
                <span
                  className="absolute inset-0"
                  style={
                    swatch.type === "split"
                      ? {
                          background: `linear-gradient(90deg, ${swatch.left} 50%, ${swatch.right} 50%)`,
                        }
                      : { backgroundColor: swatch.color }
                  }
                />
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0 bg-black/50 px-0.5 py-0.5 text-[9px] font-medium text-white",
                    color === "White" && "bg-black/30 text-neutral-900"
                  )}
                >
                  {color}
                </span>
              </button>
            )
          })}
        </div>
      ) : (
        images.length > 1 && (
          <div className="flex gap-2">
            {images.map((image, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "relative h-16 w-16 overflow-hidden rounded-md border-2 bg-neutral-100 transition-colors",
                  selectedIndex === index
                    ? "border-foreground"
                    : "border-transparent hover:border-neutral-300"
                )}
                aria-label={`View image ${index + 1}`}
              >
                <Image
                  src={image.url ?? PLACEHOLDER_IMAGE}
                  alt={image.alt ?? `${productName} thumbnail ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </button>
            ))}
          </div>
        )
      )}
    </div>
  )
}
