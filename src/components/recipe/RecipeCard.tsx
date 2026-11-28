'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Clock, Flame, Star, ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RecipeData } from '@/lib/constants'

interface RecipeCardProps {
  recipe: RecipeData
  variant?: 'compact' | 'full'
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <div className="group flex flex-col rounded-2xl bg-white border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all">
      <div className="relative h-44 w-full bg-gray-100 overflow-hidden">
        <Image
          src={recipe.image}
          alt={recipe.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 100vw, 400px"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15" />

        {/* Category Badge only (Language & Spoken badges removed per MVP spec) */}
        <div className="absolute top-2.5 left-2.5">
          <Badge className="bg-[#00A896] text-white hover:bg-[#008A7B] text-xs font-semibold px-2.5 py-0.5 shadow-sm">
            {recipe.category}
          </Badge>
        </div>

        {/* Title overlay */}
        <div className="absolute bottom-2.5 left-3 right-3 text-white">
          <h3 className="font-bold text-base leading-snug line-clamp-1 drop-shadow-sm">
            {recipe.title}
          </h3>
          {recipe.titleOriginal && recipe.language !== 'en' && (
            <p className="text-xs text-white/90 font-medium line-clamp-1">
              {recipe.titleOriginal}
            </p>
          )}
        </div>
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          {/* Cook info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative w-6 h-6 rounded-full overflow-hidden border border-gray-200">
                <Image
                  src={recipe.cook.avatar}
                  alt={recipe.cook.name}
                  fill
                  className="object-cover"
                />
              </div>
              <span className="text-xs font-medium text-[#2D2A26]">{recipe.cook.name}</span>
            </div>
            <span className="text-[11px] text-gray-500">{recipe.cook.location.split(',')[0]}</span>
          </div>

          <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
            {recipe.description}
          </p>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-gray-100">
          {/* Metric stats */}
          <div className="flex items-center justify-between text-xs text-gray-600">
            <div className="flex items-center gap-1 text-[#005B9A] font-bold">
              <Star className="w-3.5 h-3.5 fill-[#FFA400] text-[#FFA400]" />
              <span>{recipe.rating.toFixed(1)}</span>
              <span className="text-gray-400 font-normal">({recipe.reviewCount})</span>
            </div>

            <div className="flex items-center gap-3 text-gray-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#00A896]" />
                {recipe.cookTime}m
              </span>
              <span className="flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#FFA400]" />
                {recipe.cookedCount} cooked
              </span>
            </div>
          </div>

          {/* Try it CTA button */}
          <Link href={`/recipe/${recipe.id}`} className="block">
            <Button className="w-full h-10 bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold rounded-xl text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]">
              <span>Try it</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
