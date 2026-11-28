/**
 * Bayesian weighted rating calculation.
 * Formula: WR = (v / (v + m)) * R + (m / (v + m)) * C
 * where:
 * - v = number of reviews for the recipe
 * - m = minimum review threshold (configured as 3 for Suvai MVP)
 * - R = average rating of the recipe (ratingSum / reviewCount)
 * - C = prior mean rating across the community (default 4.0)
 */
export function bayesianRating(
  reviewCount: number,
  avgRating: number,
  minThreshold: number = 3,
  communityMean: number = 4.0
): number {
  if (reviewCount <= 0) return 0
  const v = reviewCount
  const m = minThreshold
  const R = avgRating
  const C = communityMean

  const weighted = (v / (v + m)) * R + (m / (v + m)) * C
  return Math.round(weighted * 100) / 100
}

/**
 * Trend Score calculation based on recent community activity velocity,
 * not lifetime views alone.
 * Formula: (cookedCount * 2.5) + (reviewCount * 2.0) + (shareCount * 1.5) + (viewCount * 0.1)
 */
export function trendScore(
  cookedCount: number,
  reviewCount: number,
  shareCount: number,
  viewCount: number
): number {
  const score =
    cookedCount * 2.5 +
    reviewCount * 2.0 +
    shareCount * 1.5 +
    viewCount * 0.1
  return Math.round(score * 10) / 10
}
