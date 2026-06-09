import { getColorSwatchStyle } from "@/lib/color-palette"
import { cn } from "@/lib/utils"

interface ColorSwatchProps {
  color: string
  className?: string
}

export function ColorSwatch({ color, className }: ColorSwatchProps) {
  const swatch = getColorSwatchStyle(color)
  const isWhite =
    color === "White" ||
    (swatch.type === "solid"
      ? swatch.color === "#f5f5f5"
      : swatch.left === "#f5f5f5" || swatch.right === "#f5f5f5")

  return (
    <span
      className={cn(
        "shrink-0 rounded-full border border-black/10",
        isWhite && "border-neutral-300",
        className
      )}
      style={
        swatch.type === "split"
          ? {
              background: `linear-gradient(90deg, ${swatch.left} 50%, ${swatch.right} 50%)`,
            }
          : { backgroundColor: swatch.color }
      }
      aria-hidden
    />
  )
}
