'use client'

import { useEffect, useMemo, useState } from 'react'
import type { RecipeData } from '@/lib/constants'

interface RecipeFilters {
  language?: string
  category?: string
  sort?: 'recent' | 'top_rated' | 'most_cooked' | 'trending'
  search?: string
  limit?: number
}

interface RecipeListResponse {
  recipes: RecipeData[]
  total: number
}

export function useRecipes(filters: RecipeFilters = {}) {
  const searchParams = useMemo(() => {
    const params = new URLSearchParams()
    if (filters.language) params.set('lang', filters.language)
    if (filters.category) params.set('cat', filters.category)
    if (filters.sort) params.set('sort', filters.sort)
    if (filters.search) params.set('search', filters.search)
    if (filters.limit) params.set('limit', String(filters.limit))
    return params.toString()
  }, [filters.language, filters.category, filters.sort, filters.search, filters.limit])
  const [recipes, setRecipes] = useState<RecipeData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setError(null)
    fetch(`/api/recipes${searchParams ? `?${searchParams}` : ''}`, { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json() as RecipeListResponse | { error?: string }
        if (!response.ok) throw new Error('error' in body ? body.error || 'Recipes are unavailable.' : 'Recipes are unavailable.')
        setRecipes((body as RecipeListResponse).recipes)
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof Error && requestError.name === 'AbortError') return
        setError(requestError instanceof Error ? requestError.message : 'Recipes are unavailable.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [searchParams])

  return { recipes, isLoading, error }
}

export function useRecipe(id: string) {
  const [recipe, setRecipe] = useState<RecipeData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setError(null)
    fetch(`/api/recipes/${id}`, { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json() as { recipe?: RecipeData; error?: string }
        if (!response.ok) throw new Error(body.error || 'Recipe is unavailable.')
        setRecipe(body.recipe ?? null)
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof Error && requestError.name === 'AbortError') return
        setError(requestError instanceof Error ? requestError.message : 'Recipe is unavailable.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [id])

  return { recipe, isLoading, error }
}
