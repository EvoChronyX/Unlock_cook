'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { SUPPORTED_LANGUAGES, type LanguageCode } from '@/lib/constants'

interface LanguageFilterProps {
  selected?: LanguageCode
  onChange?: (code: LanguageCode) => void
  className?: string
}

export function LanguageFilter({
  selected = 'all',
  onChange,
  className,
}: LanguageFilterProps) {
  const [active, setActive] = useState<LanguageCode>(selected)

  const handleSelect = (code: LanguageCode) => {
    setActive(code)
    onChange?.(code)
  }

  return (
    <div
      className={cn('flex gap-2 overflow-x-auto pb-2 scrollbar-none', className)}
      role="tablist"
      aria-label="Filter recipes by language"
    >
      {SUPPORTED_LANGUAGES.map(({ code, nativeLabel }) => (
        <button
          key={code}
          role="tab"
          aria-selected={active === code}
          onClick={() => handleSelect(code as LanguageCode)}
          className={cn(
            'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron',
            active === code
              ? 'bg-saffron text-white shadow-sm'
              : 'bg-sand text-brown hover:bg-saffron/10 hover:text-saffron'
          )}
        >
          {nativeLabel}
        </button>
      ))}
    </div>
  )
}
