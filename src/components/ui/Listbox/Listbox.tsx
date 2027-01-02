import type { ComponentPropsWithoutRef } from 'react'

import { cn } from '@/lib/cn'

import { optionIndexFromEvent, type SelectOption } from './listboxUtils'

const CheckIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4 shrink-0"
  >
    <path d="m3.5 8.5 3 3 6-7" />
  </svg>
)

export const ChevronIcon = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn('size-4 shrink-0 text-ink-muted', className)}
  >
    <path d="m4 6 4 4 4-4" />
  </svg>
)

interface ListboxProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'onSelect' | 'children' | 'role'
> {
  id: string
  options: readonly SelectOption[]
  optionId: (index: number) => string
  selectedIndex: number
  activeIndex: number
  onSelect: (index: number) => void
  onActivate: (index: number) => void
  emptyText?: string
}

export const Listbox = ({
  id,
  options,
  optionId,
  selectedIndex,
  activeIndex,
  onSelect,
  onActivate,
  emptyText,
  className,
  ...props
}: ListboxProps) => (
  // eslint-disable-next-line jsx-a11y-x/click-events-have-key-events
  <div
    {...props}
    id={id}
    role="listbox"
    tabIndex={-1}
    className={cn('py-1', className)}
    onMouseDown={(event) => {
      event.preventDefault()
    }}
    onMouseMove={(event) => {
      const index = optionIndexFromEvent(event.target)
      if (index >= 0 && index !== activeIndex && options[index]?.disabled !== true) {
        onActivate(index)
      }
    }}
    onClick={(event) => {
      const index = optionIndexFromEvent(event.target)
      if (index >= 0 && options[index]?.disabled !== true) onSelect(index)
    }}
  >
    {options.length === 0 && emptyText && (
      <div className="px-3 py-2 text-sm text-ink-muted">{emptyText}</div>
    )}
    {options.map((option, index) => (
      <div
        key={option.value}
        id={optionId(index)}
        role="option"
        aria-selected={index === selectedIndex}
        aria-disabled={option.disabled === true ? true : undefined}
        data-index={index}
        data-active={index === activeIndex ? true : undefined}
        className={cn(
          'flex min-h-10 cursor-pointer items-center gap-2 px-3 py-2 text-sm text-ink',
          'data-active:bg-surface-sunken aria-selected:font-medium',
          'aria-disabled:cursor-not-allowed aria-disabled:text-ink-muted',
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate">{option.label}</span>
          {option.description && (
            <span className="truncate text-xs font-normal text-ink-muted">
              {option.description}
            </span>
          )}
        </span>
        <span className={cn('text-primary', index !== selectedIndex && 'invisible')}>
          <CheckIcon />
        </span>
      </div>
    ))}
  </div>
)
