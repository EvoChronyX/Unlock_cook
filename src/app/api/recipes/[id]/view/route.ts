import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { trendScore } from '@/lib/ratings'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    try {
      const recipe = await prisma.recipe.findUnique({ where: { id } })
      if (recipe) {
        const newViewCount = recipe.viewCount + 1
        const newTrend = trendScore(
          recipe.cookedCount,
          recipe.reviewCount,
          recipe.shareCount,
          newViewCount
        )

        await prisma.recipe.update({
          where: { id },
          data: {
            viewCount: newViewCount,
            trendScore: newTrend,
          },
        })

        // Log genuine view analytics event
        await prisma.analyticsEvent.create({
          data: {
            eventType: 'view',
            recipeId: id,
          },
        })
      }
    } catch (e) {
      // In-memory or demo fallback
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to record view' }, { status: 500 })
  }
}
