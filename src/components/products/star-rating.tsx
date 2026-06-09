import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface StarRatingProps {
  rating: number
  reviewCount?: number
  size?: "sm" | "default"
}

export function StarRating({ rating, reviewCount, size = "default" }: StarRatingProps) {
  if (rating <= 0 || reviewCount === 0) {
    return null
  }

  const starSize = size === "sm" ? "h-3 w-3" : "h-4 w-4"
  const textSize = size === "sm" ? "text-xs" : "text-sm"
  // Match Trustpilot / C2O mini widget — rounds to nearest whole star
  const filledStars = Math.min(5, Math.max(0, Math.round(rating)))

  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              starSize,
              star <= filledStars
                ? "fill-rating text-rating"
                : "fill-none text-neutral-300"
            )}
          />
        ))}
      </div>
      {reviewCount !== undefined && reviewCount > 0 && (
        <span className={cn("text-muted-foreground", textSize)}>
          ({reviewCount.toLocaleString("en-GB")})
        </span>
      )}
    </div>
  )
}
