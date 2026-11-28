'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Mic, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'

export function BottomNav() {
  const pathname = usePathname()
  const { isCook } = useAuth()

  // Normal user: 2 options (Home, Profile)
  // Cook user: 3 options (Home, Upload dish big voice icon, Profile)
  const navItems = isCook
    ? [
        { href: '/', label: 'Home', icon: Home, isUpload: false },
        { href: '/share', label: 'Upload Dish', icon: Mic, isUpload: true },
        { href: '/kitchen', label: 'Profile', icon: User, isUpload: false },
      ]
    : [
        { href: '/', label: 'Home', icon: Home, isUpload: false },
        { href: '/kitchen', label: 'Profile', icon: User, isUpload: false },
      ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/95 backdrop-blur-sm safe-bottom">
      <div className="mx-auto flex max-w-lg items-center justify-around px-4 py-2">
        {navItems.map(({ href, label, icon: Icon, isUpload }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-1 transition-all',
                isUpload && 'relative -top-4'
              )}
            >
              {isUpload ? (
                <span
                  className={cn(
                    'flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all border-4 border-[#F7F7F7]',
                    isActive
                      ? 'bg-[#E08F00] scale-105'
                      : 'bg-[#FFA400] hover:bg-[#E08F00] active:scale-95'
                  )}
                >
                  <Icon className="h-7 w-7 text-white" strokeWidth={2.5} />
                </span>
              ) : (
                <span
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl transition-all',
                    isActive
                      ? 'bg-[#FFA400]/15 text-[#FFA400]'
                      : 'text-gray-500 hover:text-[#005B9A]'
                  )}
                >
                  <Icon
                    className={cn('h-5 w-5', isActive && 'text-[#FFA400]')}
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                </span>
              )}
              <span
                className={cn(
                  'text-[11px] font-semibold leading-none',
                  isUpload && 'mt-1 text-[#FFA400] font-bold',
                  !isUpload && (isActive ? 'text-[#FFA400]' : 'text-gray-500')
                )}
              >
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
