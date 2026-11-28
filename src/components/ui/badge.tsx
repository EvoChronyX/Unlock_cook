import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-saffron focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'bg-saffron/10 text-saffron border border-saffron/20',
        secondary:
          'bg-teal/10 text-teal border border-teal/20',
        outline:
          'border border-sand text-brown bg-transparent',
        language:
          'bg-saffron text-white border-transparent font-bold tracking-wide',
        sand:
          'bg-sand text-brown border-transparent',
        destructive:
          'bg-red-100 text-red-700 border border-red-200',
        success:
          'bg-green-100 text-green-700 border border-green-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
