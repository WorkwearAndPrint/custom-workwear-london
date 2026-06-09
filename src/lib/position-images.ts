import positionImages from "@/data/c2o-position-images.json"

const images = positionImages as Record<string, string>

export function getPositionImageUrl(positionId: string): string | undefined {
  return images[positionId]
}
