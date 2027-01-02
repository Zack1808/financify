import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface TabItem {
  id: string
  label: ReactNode
  panel: ReactNode
  disabled?: boolean
}

export interface TabsProps {
  items: TabItem[]
  label: string
  value?: string
  defaultValue?: string
  onChange?: (id: string) => void
  activation?: 'automatic' | 'manual'
  fullWidth?: boolean
  className?: string
  panelClassName?: string
}

const nextEnabled = (items: TabItem[], from: number, step: 1 | -1): number => {
  for (let offset = 1; offset <= items.length; offset += 1) {
    const index = (from + step * offset + items.length * offset) % items.length
    if (!items[index]?.disabled) return index
  }
  return from
}

const firstEnabled = (items: TabItem[]) => items.findIndex((item) => !item.disabled)

const lastEnabled = (items: TabItem[]) => items.findLastIndex((item) => !item.disabled)

export const Tabs = ({
  items,
  label,
  value,
  defaultValue,
  onChange,
  activation = 'automatic',
  fullWidth = false,
  className,
  panelClassName,
}: TabsProps) => {
  const baseId = useId()
  const [innerValue, setInnerValue] = useState(defaultValue ?? items[firstEnabled(items)]?.id)
  const selectedId = value ?? innerValue
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const select = (id: string) => {
    if (value === undefined) setInnerValue(id)
    if (id !== selectedId) onChange?.(id)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let target: number
    if (event.key === 'ArrowRight') target = nextEnabled(items, index, 1)
    else if (event.key === 'ArrowLeft') target = nextEnabled(items, index, -1)
    else if (event.key === 'Home') target = firstEnabled(items)
    else if (event.key === 'End') target = lastEnabled(items)
    else return

    event.preventDefault()
    const item = items[target]
    if (!item) return
    tabRefs.current[target]?.focus()
    if (activation === 'automatic') select(item.id)
  }

  const tabId = (id: string) => `${baseId}-tab-${id}`
  const panelId = (id: string) => `${baseId}-panel-${id}`

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        className={cn(
          'flex overflow-x-auto border-b border-line scrollbar-none',
          !fullWidth && 'gap-5',
        )}
      >
        {items.map((item, index) => {
          const selected = item.id === selectedId
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              type="button"
              role="tab"
              id={tabId(item.id)}
              aria-selected={selected}
              aria-controls={panelId(item.id)}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => {
                select(item.id)
              }}
              onKeyDown={(event) => {
                handleKeyDown(event, index)
              }}
              className={cn(
                'inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center text-sm whitespace-nowrap text-ink-muted',
                'hover:text-ink focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50',
                'aria-selected:font-semibold aria-selected:text-ink aria-selected:shadow-[inset_0_-2px_var(--fy-primary)]',
                fullWidth && 'flex-1 px-2',
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={panelId(item.id)}
          aria-labelledby={tabId(item.id)}
          // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
          tabIndex={0}
          hidden={item.id !== selectedId}
          className={cn('pt-4 focus-visible:focus-ring', panelClassName)}
        >
          {item.panel}
        </div>
      ))}
    </div>
  )
}
