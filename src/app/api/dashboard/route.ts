import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { SEED_RECIPES } from '@/lib/constants'

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser(request)

    try {
      const myRecipes = await prisma.recipe.findMany({
        where: { profileId: user.id },
        include: {
          reviews: { take: 5, orderBy: { createdAt: 'desc' } },
        },
        orderBy: { createdAt: 'desc' },
      })

      if (myRecipes && myRecipes.length > 0) {
        const totalViews = myRecipes.reduce((sum, r) => sum + r.viewCount, 0)
        const totalCooked = myRecipes.reduce((sum, r) => sum + r.cookedCount, 0)
        const totalShares = myRecipes.reduce((sum, r) => sum + r.shareCount, 0)
        const totalReviews = myRecipes.reduce((sum, r) => sum + r.reviewCount, 0)
        const ratingSum = myRecipes.reduce((sum, r) => sum + r.ratingSum, 0)
        const avgRating = totalReviews > 0 ? (ratingSum / totalReviews).toFixed(1) : '5.0'

        return NextResponse.json({
          metrics: {
            totalRecipes: myRecipes.length,
            totalViews,
            totalCooked,
            totalShares,
            totalReviews,
            avgRating,
          },
          recipes: myRecipes,
          user,
        })
      }
    } catch (dbErr) {
      // In-memory demo fallback
    }

    // Demo cook metrics based on Meenakshi's profile
    const demoRecipe = SEED_RECIPES[0]
    return NextResponse.json({
      metrics: {
        totalRecipes: 1,
        totalViews: demoRecipe.viewCount,
        totalCooked: demoRecipe.cookedCount,
        totalShares: demoRecipe.shareCount,
        totalReviews: demoRecipe.reviewCount,
        avgRating: demoRecipe.rating.toFixed(1),
      },
      recipes: [demoRecipe],
      user,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch dashboard metrics' }, { status: 500 })
  }
}
