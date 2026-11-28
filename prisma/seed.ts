import { PrismaClient } from '@prisma/client'
import { SEED_RECIPES } from '../src/lib/constants'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding Suvai database...')

  // 1. Create 3 authentic cook profiles
  const meenakshi = await prisma.profile.upsert({
    where: { id: 'demo-profile-meenakshi' },
    update: {},
    create: {
      id: 'demo-profile-meenakshi',
      name: 'Meenakshi Ammal',
      bio: 'Preserving authentic Madurai chettinad and village heritage recipes passed down over four generations.',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      language: 'ta',
      location: 'Madurai, Tamil Nadu',
      badge: 'Village Elder Cook',
      isDemo: true,
    },
  })

  const priya = await prisma.profile.upsert({
    where: { id: 'demo-profile-priya' },
    update: {},
    create: {
      id: 'demo-profile-priya',
      name: 'Priya Sharma',
      bio: 'Home cook and working mother specializing in simple, nourishing South Indian comfort food.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      language: 'en',
      location: 'Bengaluru, Karnataka',
      badge: 'Comfort Food Specialist',
      isDemo: true,
    },
  })

  const rajesh = await prisma.profile.upsert({
    where: { id: 'demo-profile-rajesh' },
    update: {},
    create: {
      id: 'demo-profile-rajesh',
      name: 'Rajesh Kumar',
      bio: 'Third generation Punjabi dhaba cook passionate about traditional tawa roasting and hand-ground spices.',
      avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
      language: 'hi',
      location: 'Amritsar, Punjab',
      badge: 'Dhaba Master',
      isDemo: true,
    },
  })

  // Reviewer profile
  const reviewer = await prisma.profile.upsert({
    where: { id: 'demo-reviewer-kavitha' },
    update: {},
    create: {
      id: 'demo-reviewer-kavitha',
      name: 'Kavitha R.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      language: 'ta',
      isDemo: true,
    },
  })

  console.log('Profiles seeded. Seeding 6 complete recipes...')

  for (const recipe of SEED_RECIPES) {
    let profileId = meenakshi.id
    if (recipe.language === 'en') profileId = priya.id
    if (recipe.language === 'hi') profileId = rajesh.id

    // Create recipe
    const created = await prisma.recipe.upsert({
      where: { id: recipe.id },
      update: {
        title: recipe.title,
        titleTa: recipe.language === 'ta' ? recipe.titleOriginal : undefined,
        titleHi: recipe.language === 'hi' ? recipe.titleOriginal : undefined,
        description: recipe.description,
        language: recipe.language,
        category: recipe.category,
        imageUrl: recipe.image,
        prepTime: recipe.prepTime,
        cookTime: recipe.cookTime,
        servings: recipe.servings,
        ratingSum: recipe.rating * recipe.reviewCount,
        reviewCount: recipe.reviewCount,
        cookedCount: recipe.cookedCount,
        viewCount: recipe.viewCount,
        shareCount: recipe.shareCount,
        bayesianRating: recipe.bayesianRating,
        trendScore: recipe.trendScore,
        isDemo: true,
        isPublished: true,
      },
      create: {
        id: recipe.id,
        title: recipe.title,
        titleTa: recipe.language === 'ta' ? recipe.titleOriginal : undefined,
        titleHi: recipe.language === 'hi' ? recipe.titleOriginal : undefined,
        description: recipe.description,
        language: recipe.language,
        category: recipe.category,
        imageUrl: recipe.image,
        prepTime: recipe.prepTime,
        cookTime: recipe.cookTime,
        servings: recipe.servings,
        ratingSum: recipe.rating * recipe.reviewCount,
        reviewCount: recipe.reviewCount,
        cookedCount: recipe.cookedCount,
        viewCount: recipe.viewCount,
        shareCount: recipe.shareCount,
        bayesianRating: recipe.bayesianRating,
        trendScore: recipe.trendScore,
        isDemo: true,
        isPublished: true,
        profileId,
      },
    })

    // Seed Ingredients
    for (let idx = 0; idx < recipe.ingredients.length; idx++) {
      const ing = recipe.ingredients[idx]
      await prisma.ingredient.create({
        data: {
          name: ing.name,
          quantity: ing.quantity,
          unit: ing.unit || '',
          note: ing.note,
          orderIdx: idx,
          recipeId: created.id,
        },
      })
    }

    // Seed Steps
    for (const st of recipe.steps) {
      await prisma.recipeStep.create({
        data: {
          stepNumber: st.stepNumber,
          instruction: st.instruction,
          duration: st.duration,
          tip: st.tip,
          recipeId: created.id,
        },
      })
    }

    // Seed Tips
    for (const t of recipe.tips) {
      await prisma.recipeTip.create({
        data: {
          tip: t,
          recipeId: created.id,
        },
      })
    }

    // Seed sample review
    if (recipe.reviews.length > 0) {
      await prisma.review.upsert({
        where: {
          recipeId_profileId: {
            recipeId: created.id,
            profileId: reviewer.id,
          },
        },
        update: {},
        create: {
          rating: recipe.reviews[0].rating,
          text: recipe.reviews[0].text,
          language: recipe.language,
          isDemo: true,
          isSpoken: recipe.reviews[0].isSpoken,
          recipeId: created.id,
          profileId: reviewer.id,
        },
      })
    }
  }

  console.log('Seeding completed successfully!')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
