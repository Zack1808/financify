import type { ComponentPropsWithRef, ElementType } from 'react'

import { cn } from '@/lib/cn'

export interface VisuallyHiddenProps extends ComponentPropsWithRef<'span'> {
  focusable?: boolean
  as?: ElementType
  href?: string
}

export const VisuallyHidden = ({
  focusable = false,
  as: Element = 'span',
  className,
  ...props
}: VisuallyHiddenProps) => (
  <Element
    {...props}
    className={cn(
      'sr-only',
      focusable &&
        'focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xs focus:bg-surface focus:px-4 focus:py-2 focus:text-ink focus:shadow-overlay',
      className,
    )}
  />
)
