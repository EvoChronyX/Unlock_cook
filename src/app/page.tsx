'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { AppShell } from '@/components/layout/AppShell'
import {
  RECIPE_CATEGORIES,
  RecipeCategory,
  SUPPORTED_LANGUAGES,
  LanguageCode,
} from '@/lib/constants'
import { useRecipes } from '@/hooks/use-recipes'
import { RecipeCard } from '@/components/recipe/RecipeCard'
import { Search, Trophy, Star, Flame, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

export default function HomePage() {
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('all')
  const [selectedCategory, setSelectedCategory] = useState<RecipeCategory>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [showTopNotchTable, setShowTopNotchTable] = useState(true)
  const { recipes: allRecipes, isLoading, error } = useRecipes({ limit: 100 })

  // Filter recipes based on language, category, and search query
  const filteredRecipes = useMemo(() => {
    return allRecipes.filter((r) => {
      const matchLang = selectedLanguage === 'all' || r.language === selectedLanguage
      const matchCat = selectedCategory === 'All' || r.category === selectedCategory
      const matchQuery =
        !searchQuery.trim() ||
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.titleOriginal && r.titleOriginal.toLowerCase().includes(searchQuery.toLowerCase())) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(searchQuery.toLowerCase()))
      return matchLang && matchCat && matchQuery
    })
  }, [allRecipes, selectedLanguage, selectedCategory, searchQuery])

  // Top-Notch Table: Highest rated dishes ordered by rating & bayesian score (Top 3 + Top 10)
  const topRatedAll = useMemo(() => {
    return [...allRecipes]
      .sort((a, b) => b.rating - a.rating || b.bayesianRating - a.bayesianRating)
      .slice(0, 10)
  }, [allRecipes])

  const top3Dishes = topRatedAll.slice(0, 3)

  return (
    <AppShell>
      <div className="space-y-6 pt-3 pb-8">
        {error && (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}
        {/* Search Bar */}
        <section className="relative">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search dishes, spices, ingredients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 h-11 bg-white border-gray-200 rounded-2xl text-sm placeholder:text-gray-400 shadow-sm focus-visible:ring-[#FFA400]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 text-xs text-gray-400 hover:text-gray-700 font-bold"
              >
                ✕
              </button>
            )}
          </div>
        </section>

        {/* Language & Category Filters */}
        <section className="space-y-2.5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const active = selectedLanguage === lang.code
              return (
                <button
                  key={lang.code}
                  onClick={() => setSelectedLanguage(lang.code as LanguageCode)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
                    active
                      ? 'bg-[#00A896] text-white'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {lang.nativeLabel}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {RECIPE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'bg-[#FFA400] text-white shadow-sm font-bold'
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </section>

        {/* TOP-NOTCH TABLE: Top 3 Podium + Top 10 Ranked Highest-Rated Dishes */}
        <section className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          <div
            onClick={() => setShowTopNotchTable(!showTopNotchTable)}
            className="p-4 bg-gradient-to-r from-[#005B9A] to-[#00A896] text-white flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-[#FFA400]" />
              </div>
              <div>
                <h2 className="text-base font-extrabold tracking-tight">
                  Top-Notch Table
                </h2>
                <p className="text-[11px] text-white/85">
                  Highest rated dishes • Top 3 &amp; Top 10 Leaderboard
                </p>
              </div>
            </div>
            <button
              type="button"
              className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition-colors"
              aria-label="Toggle Top-Notch Table"
            >
              {showTopNotchTable ? (
                <ChevronUp className="w-4 h-4 text-white" />
              ) : (
                <ChevronDown className="w-4 h-4 text-white" />
              )}
            </button>
          </div>

          {showTopNotchTable && (
            <div className="p-4 space-y-5 animate-fade-in">
              {/* First 3: Podium Spotlight */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#005B9A]">
                    🏆 Top 3 Highest Rated
                  </span>
                  <Badge className="bg-[#FFA400]/15 text-[#B87500] border border-[#FFA400]/30 text-[10px]">
                    Community Favorites
                  </Badge>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {top3Dishes.map((dish, idx) => {
                    const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'
                    return (
                      <div
                        key={`top3-${dish.id}`}
                        className={`p-3 rounded-2xl border flex items-center gap-3 transition-all ${
                          idx === 0
                            ? 'bg-[#FFA400]/10 border-[#FFA400]/40'
                            : 'bg-[#F7F7F7] border-gray-200'
                        }`}
                      >
                        <div className="text-xl w-8 text-center shrink-0">{medal}</div>
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-gray-200">
                          <Image
                            src={dish.image}
                            alt={dish.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-xs sm:text-sm text-[#2D2A26] truncate">
                            {dish.title}
                          </h3>
                          <div className="flex items-center gap-2 text-[11px] text-gray-600 mt-0.5">
                            <span className="flex items-center gap-0.5 font-bold text-[#005B9A]">
                              <Star className="w-3 h-3 fill-[#FFA400] text-[#FFA400]" />
                              {dish.rating.toFixed(2)}
                            </span>
                            <span>•</span>
                            <span className="truncate">{dish.cook.name}</span>
                          </div>
                        </div>
                        <Link href={`/recipe/${dish.id}`}>
                          <Button
                            size="sm"
                            className="h-8 px-3 bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold text-xs rounded-xl shrink-0"
                          >
                            Try it
                          </Button>
                        </Link>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Below that: Top 10 Ranked Dishes Table */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#005B9A]">
                    📊 Top 10 Dishes Ranking
                  </span>
                  <span className="text-[11px] text-gray-500">Ordered by rating</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 text-[10px] font-bold uppercase text-gray-500">
                        <th className="py-2 pr-2">#</th>
                        <th className="py-2 pr-2">Dish</th>
                        <th className="py-2 pr-2 text-center">Rating</th>
                        <th className="py-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-xs">
                      {topRatedAll.map((dish, idx) => (
                        <tr key={`rank10-${dish.id}`} className="hover:bg-[#F7F7F7]/80">
                          <td className="py-2.5 pr-2 font-extrabold text-[#005B9A] w-7">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 pr-2">
                            <p className="font-semibold text-[#2D2A26] line-clamp-1">
                              {dish.title}
                            </p>
                            <p className="text-[10px] text-gray-500">
                              {dish.cook.name} • {dish.category}
                            </p>
                          </td>
                          <td className="py-2.5 pr-2 text-center whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 font-bold text-[#2D2A26] bg-[#FFA400]/15 px-2 py-0.5 rounded-full text-[11px]">
                              <Star className="w-3 h-3 fill-[#FFA400] text-[#FFA400]" />
                              {dish.rating.toFixed(1)}
                            </span>
                          </td>
                          <td className="py-2.5 text-right">
                            <Link href={`/recipe/${dish.id}`}>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2.5 text-[11px] font-bold border-[#FFA400] text-[#FFA400] hover:bg-[#FFA400] hover:text-white rounded-lg"
                              >
                                Try it
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* All Dishes Grid */}
        <section className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#005B9A] flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#FFA400] fill-[#FFA400]" />
              <span>Explore All Dishes ({filteredRecipes.length})</span>
            </h2>
          </div>

          {isLoading ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-gray-500">Loading recipes...</p>
          ) : filteredRecipes.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-gray-200 p-6 space-y-3">
              <div className="text-4xl">🔍</div>
              <p className="text-sm font-semibold text-[#2D2A26]">
                {allRecipes.length ? 'No dishes found matching your filter' : 'No recipes have been published yet'}
              </p>
              {!allRecipes.length && (
                <p className="text-xs text-gray-500">Become a Chef and share the first recipe with the community.</p>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedLanguage('all')
                  setSelectedCategory('All')
                  setSearchQuery('')
                }}
                className="rounded-xl border-gray-300 text-xs"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  )
}
