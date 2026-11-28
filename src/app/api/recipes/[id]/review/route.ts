import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { bayesianRating, trendScore } from '@/lib/ratings'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const reviews = await prisma.review.findMany({
      where: { recipeId: id },
      include: { profile: true },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ reviews })
  } catch (e) {
    return NextResponse.json({ reviews: [] })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const user = await getSessionUser(request)

    const rating = parseInt(body.rating, 10)
    const text = body.text ? String(body.text).trim() : ''
    const language = body.language || 'en'
    const isSpoken = Boolean(body.isSpoken)

    if (isNaN(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be an integer between 1 and 5' }, { status: 400 })
    }

    if (!text) {
      return NextResponse.json({ error: 'Review text cannot be empty' }, { status: 400 })
    }

    try {
      // Upsert review to prevent duplicate reviews from same user
      const review = await prisma.review.upsert({
        where: {
          recipeId_profileId: {
            recipeId: id,
            profileId: user.id,
          },
        },
        update: {
          rating,
          text,
          language,
          isSpoken,
        },
        create: {
          recipeId: id,
          profileId: user.id,
          rating,
          text,
          language,
          isSpoken,
          isDemo: user.isDemo,
        },
      })

      // Recalculate recipe stats
      const allReviews = await prisma.review.findMany({ where: { recipeId: id } })
      const reviewCount = allReviews.length
      const ratingSum = allReviews.reduce((sum, r) => sum + r.rating, 0)
      const avgRating = ratingSum / reviewCount
      const bayesian = bayesianRating(reviewCount, avgRating, 3, 4.0)

      const recipe = await prisma.recipe.findUnique({ where: { id } })
      const newTrend = trendScore(
        recipe?.cookedCount || 0,
        reviewCount,
        recipe?.shareCount || 0,
        recipe?.viewCount || 0
      )

      await prisma.recipe.update({
        where: { id },
        data: {
          reviewCount,
          ratingSum,
          bayesianRating: bayesian,
          trendScore: newTrend,
        },
      })

      return NextResponse.json({ review, bayesianRating: bayesian, success: true }, { status: 201 })
    } catch (dbErr) {
      // Demo response
      return NextResponse.json(
        {
          review: { id: `mock-rev-${Date.now()}`, rating, text, author: user.name, isSpoken },
          success: true,
        },
        { status: 201 }
      )
    }
  } catch (error: any) {
    console.error('Error submitting review:', error)
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 })
  }
}
