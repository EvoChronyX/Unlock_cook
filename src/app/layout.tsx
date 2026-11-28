import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import { AuthProvider } from '@/context/AuthContext'

export const metadata: Metadata = {
  title: {
    default: 'Suvai – Voice-First Indian Recipes',
    template: '%s | Suvai',
  },
  description:
    'Discover, share, and cook authentic Indian recipes by voice. Suvai supports Tamil, Hindi, and English without silent translations.',
  keywords: ['Indian recipes', 'cooking', 'voice', 'Tamil', 'Hindi', 'vegetarian'],
  authors: [{ name: 'Suvai Team' }],
  creator: 'Suvai',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    title: 'Suvai – Voice-First Indian Recipes',
    description: 'Discover, share, and cook authentic Indian recipes by voice.',
    siteName: 'Suvai',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Suvai – Voice-First Indian Recipes',
    description: 'Discover, share, and cook authentic Indian recipes by voice.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-[#F7F7F7] text-[#2D2A26] min-h-screen font-sans antialiased">
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  )
}
