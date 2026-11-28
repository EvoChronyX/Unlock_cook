import { describe, it, expect } from 'vitest'
import { bayesianRating, trendScore } from '@/lib/ratings'

describe('Ratings & Ranking Calculations', () => {
  describe('bayesianRating', () => {
    it('returns 0 when there are no reviews', () => {
      expect(bayesianRating(0, 0)).toBe(0)
    })

    it('correctly weighs a single 5-star review towards community prior (4.0)', () => {
      // v=1, R=5.0, m=3, C=4.0
      // formula: (1/(1+3))*5.0 + (3/(1+3))*4.0 = (1/4)*5 + (3/4)*4 = 1.25 + 3.0 = 4.25
      const rating = bayesianRating(1, 5.0, 3, 4.0)
      expect(rating).toBe(4.25)
    })

    it('gives higher weight to actual rating as review count increases above threshold', () => {
      // v=10, R=5.0, m=3, C=4.0 -> (10/13)*5 + (3/13)*4 = 3.846 + 0.923 = 4.77
      const rating10 = bayesianRating(10, 5.0, 3, 4.0)
      expect(rating10).toBeGreaterThan(4.7)
      expect(rating10).toBeLessThan(5.0)
    })

    it('supports custom threshold parameters', () => {
      const custom = bayesianRating(5, 4.5, 5, 3.5)
      expect(custom).toBe(4.0)
    })
  })

  describe('trendScore', () => {
    it('calculates trend score based on recent velocity', () => {
      // cookedCount: 10 * 2.5 = 25
      // reviewCount: 5 * 2.0 = 10
      // shareCount: 4 * 1.5 = 6
      // viewCount: 100 * 0.1 = 10
      // Total = 51
      const score = trendScore(10, 5, 4, 100)
      expect(score).toBe(51)
    })

    it('weighs confirmed cooking completions higher than raw views', () => {
      const highCooks = trendScore(20, 0, 0, 0) // 20 * 2.5 = 50
      const highViews = trendScore(0, 0, 0, 200) // 200 * 0.1 = 20
      expect(highCooks).toBeGreaterThan(highViews)
    })
  })
})
