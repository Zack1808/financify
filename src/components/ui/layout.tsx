import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react'

import { cn } from '@/lib/cn'

type Gap = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12

const gaps: Record<Gap, string> = {
  0: 'gap-0',
  1: 'gap-1',
  2: 'gap-2',
  3: 'gap-3',
  4: 'gap-4',
  6: 'gap-6',
  8: 'gap-8',
  12: 'gap-12',
}

type ContainerSize = 'narrow' | 'default' | 'wide'

const containerSize: Record<ContainerSize, string> = {
  narrow: 'max-w-xl',
  default: 'max-w-5xl',
  wide: 'max-w-7xl',
}

export interface ContainerProps extends ComponentPropsWithRef<'div'> {
  size?: ContainerSize
  as?: ElementType
}

export const Container = ({
  size = 'default',
  as: Element = 'div',
  className,
  ...props
}: ContainerProps) => (
  <Element
    {...props}
    className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', containerSize[size], className)}
  />
)

const aligns = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
} as const

const justifies = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
}

export interface StackProps extends ComponentPropsWithRef<'div'> {
  direction?: 'column' | 'row'
  gap?: Gap
  align?: keyof typeof aligns
  justify?: keyof typeof justifies
  wrap?: boolean
  as?: ElementType
}

export const Stack = ({
  direction = 'column',
  gap = 4,
  align,
  justify,
  wrap = false,
  as: Element = 'div',
  className,
  ...props
}: StackProps) => (
  <Element
    {...props}
    className={cn(
      'flex',
      direction === 'column' ? 'flex-col' : 'flex-row',
      gaps[gap],
      align && aligns[align],
      justify && justifies[justify],
      wrap && 'flex-wrap',
      className,
    )}
  />
)

type Columns = 1 | 2 | 3 | 4

const baseColumns: Record<Columns, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
}

const smColumns: Record<Columns, string> = {
  1: 'sm:grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-4',
}

const mdColumns: Record<Columns, string> = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
}

const lgColumns: Record<Columns, string> = {
  1: 'lg:grid-cols-1',
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
}

export interface GridProps extends ComponentPropsWithRef<'div'> {
  columns?: { base?: Columns; sm?: Columns; md?: Columns; lg?: Columns }
  gap?: Gap
  as?: ElementType
}

export const Grid = ({
  columns = { base: 1, md: 2, lg: 3 },
  gap = 4,
  as: Element = 'div',
  className,
  ...props
}: GridProps) => (
  <Element
    {...props}
    className={cn(
      'grid',
      baseColumns[columns.base ?? 1],
      columns.sm && smColumns[columns.sm],
      columns.md && mdColumns[columns.md],
      columns.lg && lgColumns[columns.lg],
      gaps[gap],
      className,
    )}
  />
)

export interface PageHeaderProps {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
}

export const PageHeader = ({ title, description, actions, className }: PageHeaderProps) => (
  <header
    className={cn(
      'flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between',
      className,
    )}
  >
    <div className="flex min-w-0 flex-col gap-1">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
      {description && <p className="text-base text-ink-muted">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </header>
)
