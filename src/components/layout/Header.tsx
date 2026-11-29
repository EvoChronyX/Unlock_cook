'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { User, ChefHat, LogIn, LogOut, CheckCircle2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { useAuth } from '@/context/AuthContext'

interface HeaderProps {
  title?: string
  showBack?: boolean
  actions?: React.ReactNode
}

export function Header({ title, showBack: _showBack, actions }: HeaderProps) {
  const router = useRouter()
  const { user, isLoggedIn, isCook, becomeChef, logout } = useAuth()
  const [userDialogOpen, setUserDialogOpen] = useState(false)
  const [confirmChefOpen, setConfirmChefOpen] = useState(false)
  const [actionError, setActionError] = useState('')
  const [isUpdatingRole, setIsUpdatingRole] = useState(false)

  const handleConfirmChef = async () => {
    setActionError('')
    setIsUpdatingRole(true)
    try {
      await becomeChef()
      setConfirmChefOpen(false)
      setUserDialogOpen(false)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not enable Chef Mode.')
    } finally {
      setIsUpdatingRole(false)
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          {/* Wordmark / Title */}
          <div className="flex items-center gap-2">
            {title ? (
              <h1 className="text-lg font-bold text-[#2D2A26]">{title}</h1>
            ) : (
              <Link href="/" className="flex items-center gap-1.5">
                <span className="text-2xl font-black text-[#FFA400] tracking-tight">
                  சுவை
                </span>
                <span className="text-2xl font-black text-[#005B9A] tracking-tight">
                  Suvai
                </span>
              </Link>
            )}
          </div>

          {/* Right actions: Login OR Become Chef + User Icon */}
          <div className="flex items-center gap-2">
            {actions ?? (
              <>
                {!isLoggedIn ? (
                  <Link href="/login">
                    <Button
                      size="sm"
                      className="h-9 rounded-full bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold text-xs px-3.5 shadow-sm flex items-center gap-1.5"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      <span>Login / Sign Up</span>
                    </Button>
                  </Link>
                ) : !isCook ? (
                  <Button
                    size="sm"
                    onClick={() => setConfirmChefOpen(true)}
                    className="h-9 rounded-full bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold text-xs px-3.5 shadow-sm flex items-center gap-1.5 animate-fade-in"
                  >
                    <ChefHat className="h-3.5 w-3.5" />
                    <span>Become Chef</span>
                  </Button>
                ) : (
                  <Badge className="bg-[#00A896] text-white hover:bg-[#008A7B] text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <ChefHat className="h-3.5 w-3.5" />
                    <span>Chef</span>
                  </Badge>
                )}

                <Button
                  variant="ghost"
                  aria-label={isLoggedIn ? `User account for ${user?.name}` : 'User account'}
                  onClick={() => {
                    if (!isLoggedIn) {
                      router.push('/login')
                    } else {
                      setUserDialogOpen(true)
                    }
                  }}
                  className="h-9 rounded-full border border-gray-200 bg-[#F7F7F7] px-2.5 text-[#005B9A] hover:bg-gray-200 flex items-center gap-1.5"
                >
                  <User className="h-4 w-4" />
                  {isLoggedIn && (
                    <span className="max-w-[112px] truncate text-xs font-semibold">
                      {user?.name}
                    </span>
                  )}
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* User Account Dialog */}
      <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
        <DialogContent className="max-w-sm rounded-3xl bg-white border-gray-200">
          <DialogHeader>
            <DialogTitle className="text-[#2D2A26] flex items-center gap-2">
              <User className="w-5 h-5 text-[#005B9A]" />
              <span>{user?.name || 'User Account'}</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-500">
              {user?.email}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="p-3 rounded-2xl bg-[#F7F7F7] border border-gray-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-600">Account Role</span>
              {isCook ? (
                <Badge className="bg-[#00A896] text-white text-xs">
                  Chef Mode Unlocked (is_cook = true)
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs border-[#005B9A] text-[#005B9A]">
                  Viewer &amp; Reviewer
                </Badge>
              )}
            </div>

            {actionError && (
              <p role="alert" className="text-xs font-semibold text-red-600">
                {actionError}
              </p>
            )}

            {!isCook && (
              <Button
                onClick={() => setConfirmChefOpen(true)}
                className="w-full h-11 rounded-2xl bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md"
              >
                <ChefHat className="w-4 h-4" />
                <span>Become Chef</span>
              </Button>
            )}

            {isCook && (
              <Link href="/share" onClick={() => setUserDialogOpen(false)} className="block">
                <Button className="w-full h-11 rounded-2xl bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold text-sm">
                  Upload a Dish by Voice
                </Button>
              </Link>
            )}
          </div>

          <DialogFooter className="flex flex-row gap-2 sm:justify-between">
            <Button
              variant="outline"
              onClick={() => {
                void logout().then(() => {
                  setUserDialogOpen(false)
                  router.push('/')
                }).catch((error) => {
                  setActionError(error instanceof Error ? error.message : 'Could not sign out.')
                })
              }}
              className="w-full rounded-xl border-gray-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Become Chef Confirmation Dialog */}
      <Dialog open={confirmChefOpen} onOpenChange={setConfirmChefOpen}>
        <DialogContent className="max-w-sm rounded-3xl bg-white border-gray-200">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-[#FFA400]/15 text-[#FFA400] flex items-center justify-center mx-auto mb-2">
              <ChefHat className="w-6 h-6" />
            </div>
            <DialogTitle className="text-center text-[#2D2A26]">
              Upgrade to Chef Mode?
            </DialogTitle>
            <DialogDescription className="text-center text-xs text-gray-600 leading-relaxed">
              Your profile will be upgraded to Cook status (<code>is_cook = true</code>), unlocking the voice-first <strong>Upload Dish</strong> button in your bottom navigation bar.
            </DialogDescription>
          </DialogHeader>

          <div className="p-3 rounded-2xl bg-[#00A896]/10 border border-[#00A896]/20 text-xs text-[#006B60] flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-[#00A896]" />
            <span>Share family recipes simply by speaking in Tamil, English, or Hindi.</span>
          </div>

          {actionError && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {actionError}
            </p>
          )}

          <DialogFooter className="grid grid-cols-2 gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setConfirmChefOpen(false)}
              className="rounded-xl border-gray-300 text-gray-700 font-semibold text-xs h-10"
            >
              Cancel
            </Button>
            <Button
              disabled={isUpdatingRole}
              onClick={handleConfirmChef}
              className="rounded-xl bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold text-xs h-10 flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isUpdatingRole ? 'Updating…' : 'Yes, Become Chef'}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
