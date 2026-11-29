'use client'

import { use } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { RecipeReviewForm } from '@/components/recipe/RecipeReviewForm'
import { Button } from '@/components/ui/button'
import { useRecipe } from '@/hooks/use-recipes'

export default function RecipeReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { recipe, isLoading, error } = useRecipe(id)

  if (isLoading) {
    return (
      <AppShell headerTitle="Leave a Review">
        <p className="py-12 text-center text-sm text-gray-500">Loading recipe...</p>
      </AppShell>
    )
  }

  if (!recipe) {
    return (
      <AppShell headerTitle="Leave a Review">
        <p role="alert" className="py-8 text-center text-sm text-red-600">
          {error || 'Recipe not found.'}
        </p>
        <Link href={`/recipe/${id}`}>
          <Button variant="outline" className="w-full">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Recipe
          </Button>
        </Link>
      </AppShell>
    )
  }

  return (
    <AppShell headerTitle="Leave a Review">
      <div className="space-y-4 py-4">
        <Link
          href={`/recipe/${recipe.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005B9A] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Recipe
        </Link>

        <div className="space-y-1">
          <h1 className="text-xl font-extrabold text-[#2D2A26]">{recipe.title}</h1>
          <p className="text-xs text-gray-500">Tell others what you thought of this recipe.</p>
        </div>

        <RecipeReviewForm
          recipe={recipe}
          returnTo={`/recipe/${recipe.id}/review`}
        />
      </div>
    </AppShell>
  )
}
