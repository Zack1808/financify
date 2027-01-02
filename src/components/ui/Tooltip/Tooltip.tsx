import {
  autoUpdate,
  flip,
  offset,
  shift,
  useFloating,
  type Placement,
} from '@floating-ui/react-dom'
import { useEffect, useId, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/lib/cn'

export const TOOLTIP_SHOWN_DELAY_MS = 300
export const TOOLTIP_HIDE_DELAY_MS = 100

export interface TooltipTriggerProps {
  ref: (node: HTMLElement | null) => void
  'aria-describedby': string
  onPointerEnter: () => void
  onPointerLeave: () => void
  onFocus: () => void
  onBlur: () => void
}

export interface TooltipProps {
  content: ReactNode
  children: (triggerProps: TooltipTriggerProps) => ReactNode
  placement?: Placement
  className?: string
}

export const Tooltip = ({ content, children, placement = 'top', className }: TooltipProps) => {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [pending, setPending] = useState<{ open: boolean; delay: number } | null>(null)
  const { refs, floatingStyles } = useFloating({
    open,
    placement,
    strategy: 'fixed',
    elements: { reference: anchor },
    whileElementsMounted: autoUpdate,
    middleware: [offset(6), flip({ padding: 8 }), shift({ padding: 8 })],
  })

  const schedule = (next: boolean, delay: number) => {
    setPending({ open: next, delay })
  }

  const showNow = () => {
    setPending(null)
    setOpen(true)
  }

  const hideNow = () => {
    setPending(null)
    setOpen(false)
  }

  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(() => {
      setOpen(pending.open)
      setPending(null)
    }, pending.delay)
    return () => {
      window.clearTimeout(timer)
    }
  }, [pending])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      setOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <>
      {children({
        ref: setAnchor,
        'aria-describedby': id,
        onPointerEnter: () => {
          schedule(true, TOOLTIP_SHOWN_DELAY_MS)
        },
        onPointerLeave: () => {
          schedule(false, TOOLTIP_HIDE_DELAY_MS)
        },
        onFocus: showNow,
        onBlur: hideNow,
      })}
      {createPortal(
        <div
          ref={(node) => {
            refs.setFloating(node)
          }}
          id={id}
          role="tooltip"
          hidden={!open}
          style={floatingStyles}
          onPointerEnter={showNow}
          onPointerLeave={() => {
            schedule(false, TOOLTIP_HIDE_DELAY_MS)
          }}
          className={cn(
            'z-60 max-w-xs rounded-xs bg-ink px-2.5 py-1.5 text-xs leading-snug text-canvas shadow-overlay',
            className,
          )}
        >
          {content}
        </div>,
        document.body,
      )}
    </>
  )
}
