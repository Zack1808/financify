import {
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useFloating,
  type Placement,
} from '@floating-ui/react-dom'
import { useEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/lib/cn'

import { useSmallScreen } from './useSmallScreen'

export interface PopoverProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  open: boolean
  onOpenChange: (open: boolean) => void
  anchor: HTMLElement | null
  children: ReactNode
  placement?: Placement
  matchWidth?: boolean
  returnFocus?: boolean
  popupOnSmallScreens?: boolean
}

const GAP = 4
const SCREEN_PADDING = 8

export const Popover = ({
  open,
  onOpenChange,
  anchor,
  children,
  placement = 'bottom-start',
  matchWidth = false,
  returnFocus = true,
  popupOnSmallScreens = false,
  className,
  style,
  ...props
}: PopoverProps) => {
  const { refs, floatingStyles } = useFloating({
    open,
    placement,
    strategy: 'fixed',
    elements: { reference: anchor },
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(GAP),
      flip({ padding: SCREEN_PADDING }),
      shift({ padding: SCREEN_PADDING }),
      size({
        padding: SCREEN_PADDING,
        apply: ({ rects, availableHeight, elements }) => {
          elements.floating.style.maxHeight = `${String(Math.max(160, availableHeight))}px`
          if (matchWidth) elements.floating.style.minWidth = `${String(rects.reference.width)}px`
        },
      }),
    ],
  })
  const smallScreen = useSmallScreen()
  const asPopup = popupOnSmallScreens && smallScreen
  const floatingRef = useRef<HTMLDivElement | null>(null)
  const onOpenChangeRef = useRef(onOpenChange)
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange
  })

  useEffect(() => {
    if (!open) return
    const isInside = (target: EventTarget | null) =>
      target instanceof Node &&
      (floatingRef.current?.contains(target) === true || anchor?.contains(target) === true)

    const handlePointerDown = (event: PointerEvent) => {
      if (!isInside(event.target)) onOpenChangeRef.current(false)
    }
    const handleFocusIn = (event: FocusEvent) => {
      if (!isInside(event.target)) onOpenChangeRef.current(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      const hadFocus = isInside(document.activeElement)
      onOpenChangeRef.current(false)
      if (returnFocus && hadFocus) anchor?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('focusin', handleFocusIn)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, anchor, returnFocus])

  useEffect(() => {
    if (!open || !asPopup) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [open, asPopup])

  if (!open) return null

  if (asPopup) {
    return createPortal(
      <>
        <div aria-hidden="true" data-popover-backdrop className="fixed inset-0 z-50 bg-backdrop" />
        <div
          {...props}
          ref={(node) => {
            floatingRef.current = node
          }}
          style={style}
          data-popup
          className={cn(
            'fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[85dvh] max-w-sm -translate-y-1/2 overflow-auto rounded-xs border border-line-strong bg-surface text-ink shadow-overlay',
            className,
          )}
        >
          {children}
        </div>
      </>,
      document.body,
    )
  }

  return createPortal(
    <div
      {...props}
      ref={(node) => {
        floatingRef.current = node
        refs.setFloating(node)
      }}
      style={{ ...floatingStyles, ...style }}
      className={cn(
        'z-50 overflow-auto rounded-xs border border-line-strong bg-surface text-ink shadow-overlay',
        className,
      )}
    >
      {children}
    </div>,
    document.body,
  )
}
