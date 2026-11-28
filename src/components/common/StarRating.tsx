import { Star, StarHalf } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StarRatingProps {
  rating: number
  maxStars?: number
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  count?: number
  className?: string
}

export function StarRating({
  rating,
  maxStars = 5,
  size = 'sm',
  showValue = false,
  count,
  className,
}: StarRatingProps) {
  const clampedRating = Math.max(0, Math.min(rating, maxStars))
  const fullStars = Math.floor(clampedRating)
  const hasHalf = clampedRating - fullStars >= 0.5
  const emptyStars = maxStars - fullStars - (hasHalf ? 1 : 0)

  const sizeClasses = {
    sm: 'h-3.5 w-3.5',
    md: 'h-4.5 w-4.5',
    lg: 'h-6 w-6',
  }

  const iconClass = sizeClasses[size]

  return (
    <div
      className={cn('flex items-center gap-1', className)}
      aria-label={`Rating: ${clampedRating.toFixed(1)} out of ${maxStars}`}
      title={`${clampedRating.toFixed(1)} / ${maxStars}`}
    >
      <div className="flex items-center">
        {/* Full stars */}
        {Array.from({ length: fullStars }).map((_, i) => (
          <Star
            key={`full-${i}`}
            className={cn(iconClass, 'fill-saffron text-saffron')}
            aria-hidden="true"
          />
        ))}
        {/* Half star */}
        {hasHalf && (
          <StarHalf
            className={cn(iconClass, 'fill-saffron text-saffron')}
            aria-hidden="true"
          />
        )}
        {/* Empty stars */}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <Star
            key={`empty-${i}`}
            className={cn(iconClass, 'fill-sand text-sand stroke-brown/20')}
            aria-hidden="true"
          />
        ))}
      </div>

      {showValue && (
        <span className="text-xs font-medium text-brown/70">
          {clampedRating.toFixed(1)}
          {count !== undefined && (
            <span className="text-brown/40"> ({count.toLocaleString()})</span>
          )}
        </span>
      )}
    </div>
  )
}
