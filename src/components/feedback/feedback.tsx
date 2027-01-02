import { Component, type ErrorInfo, type ReactNode } from 'react'

import { cn } from '@/lib/cn'
import { Button } from '../ui/Button/Button'

type SpinnerSize = 'sm' | 'md' | 'lg'

const spinnerSizes: Record<SpinnerSize, string> = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-10',
}

export interface SpinnerProps {
  label?: string
  size?: SpinnerSize
  className?: string
}

export const Spinner = ({ label = 'Loading', size = 'md', className }: SpinnerProps) => (
  <span role="status" className={cn('inline-flex items-center text-primary', className)}>
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={cn('animate-spin motion-reduce:animate-none', spinnerSizes[size])}
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <path
        d="M22 12A10 10 0 0 0 12 2"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
    <span className="sr-only">{label}</span>
  </span>
)

export interface SkeletonProps {
  className?: string
}

export const Skeleton = ({ className }: SkeletonProps) => (
  <div
    aria-hidden="true"
    className={cn(
      'animate-pulse rounded-xs bg-surface-sunken motion-reduce:animate-none',
      className,
    )}
  />
)

export const SkeletonText = ({ lines = 3, className }: { lines?: number; className?: string }) => (
  <div aria-hidden="true" className={cn('flex flex-col gap-2', className)}>
    {Array.from({ length: lines }, (_, index) => (
      <Skeleton
        key={index}
        className={cn('h-4', index === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full')}
      />
    ))}
  </div>
)

export interface EmptyStateProps {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  headingLevel?: 2 | 3 | 4
  className?: string
}

export const EmptyState = ({
  title,
  description,
  icon,
  action,
  headingLevel = 2,
  className,
}: EmptyStateProps) => {
  const Heading = `h${String(headingLevel)}` as 'h2' | 'h3' | 'h4'
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-xs border-dashed border-line-strong px-6 py-10 text-center',
        className,
      )}
    >
      {icon && (
        <div aria-hidden="true" className="text-ink-muted">
          {icon}
        </div>
      )}
      <Heading className="text-lg font-semibold text-ink">{title}</Heading>
      {description && <p className="max-w-md text-sm text-ink-muted">{description}</p>}
      {action && <p className="mt-2">{action}</p>}
    </div>
  )
}

export interface ErrorFallbackProps {
  error: Error
  reset: () => void
  title?: string
  description?: string
  retryLabel?: string
  detailsLabel?: string
}

export const ErrorFallback = ({
  error,
  reset,
  title = 'Something went wrong',
  description = 'An unexpected error stopped this part of the page. Trying again usually fixes it; nothing you saved was lost.',
  retryLabel = 'Try again',
  detailsLabel = 'Technical details',
}: ErrorFallbackProps) => (
  <div role="alert" className="flex flex-col gap-3 rounded-xs border border-line bg-surface p-6">
    <h2 className="text-lg font-semibold text-ink">{title}</h2>
    <p className="text-sm text-ink-muted">{description}</p>
    <div>
      <Button onClick={reset}>{retryLabel}</Button>
    </div>
    <details className="text-sm text-ink-muted">
      <summary className="cursor-pointer">{detailsLabel}</summary>
      <pre className="mt-2 overflow-x-auto rounded-xs bg-surface-sunken p-3 font-mono text-xs whitespace-pre-wrap">
        {error.message}
      </pre>
    </details>
  </div>
)

export interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: (props: { error: Error; reset: () => void }) => ReactNode
  onError?: (error: Error, info: ErrorInfo) => void
  resetKeys?: readonly unknown[]
}

interface ErrorBoundaryState {
  error: Error | null
  resetKeys: readonly unknown[]
}

const changed = (a: readonly unknown[], b: readonly unknown[]) =>
  a.length !== b.length || a.some((value, index) => !Object.is(value, b[index]))

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null, resetKeys: this.props.resetKeys ?? [] }

  static getDerivedStateFromError(error: unknown): Partial<ErrorBoundaryState> {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  static getDerivedStateFromProps(
    props: ErrorBoundaryProps,
    state: ErrorBoundaryState,
  ): Partial<ErrorBoundaryState> | null {
    const keys = props.resetKeys ?? []
    if (changed(keys, state.resetKeys)) {
      return { resetKeys: keys, error: null }
    }
    return null
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info)
  }

  reset = () => {
    this.setState({ error: null })
  }

  override render() {
    const { error } = this.state
    if (error) {
      const { fallback } = this.props
      return fallback ? (
        fallback({ error, reset: this.reset })
      ) : (
        <ErrorFallback error={error} reset={this.reset} />
      )
    }
    return this.props.children
  }
}
