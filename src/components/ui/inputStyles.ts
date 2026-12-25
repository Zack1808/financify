import { cn } from '@/lib/cn'

export const inputStyles = (className?: string): string =>
  cn(
    'block w-full rounded-xs border border-control bg-surface px-3 text-base text-ink transition-colors duration-150',
    'placeholder:text-ink-muted focus-visible:focus-ring focus-visible:border-primary',
    'disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-muted',
    'aria-invalid:border-danger aria-invalid:focus-visible:border-danger',
    'read-only:bg-surface-sunken',
    className,
  )
