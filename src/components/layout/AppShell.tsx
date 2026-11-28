import { Header } from './Header'
import { BottomNav } from './BottomNav'
import { cn } from '@/lib/utils'

interface AppShellProps {
  children: React.ReactNode
  headerTitle?: string
  headerActions?: React.ReactNode
  className?: string
  /**
   * When true, hides the bottom navigation bar.
   * Useful for full-screen modals or detail pages.
   */
  hideNav?: boolean
}

export function AppShell({
  children,
  headerTitle,
  headerActions,
  className,
  hideNav = false,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-cream">
      <Header title={headerTitle} actions={headerActions} />

      <main
        className={cn(
          'mx-auto max-w-lg px-4',
          // Add bottom padding to clear the fixed bottom nav
          hideNav ? 'pb-6' : 'pb-24',
          className
        )}
      >
        {children}
      </main>

      {!hideNav && <BottomNav />}
    </div>
  )
}
