import {
  useEffect,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type RefObject,
} from 'react'

import { cn } from '@/lib/cn'

import { IconButton } from '../IconButton/IconButton'

export type DialogSize = 'sm' | 'md' | 'lg'
export type DialogPlacement = 'center' | 'right' | 'left' | 'bottom'

export interface DialogProps extends Omit<
  ComponentPropsWithoutRef<'dialog'>,
  'open' | 'title' | 'children'
> {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  size?: DialogSize
  placement?: DialogPlacement
  closeLabel?: string
  closeOnBackdropClick?: boolean
  initialFocusRef?: RefObject<HTMLElement | null>
  panelClassName?: string
}

const sizes: Record<DialogSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
}

const slideIn =
  'motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-standard'

const placements: Record<DialogPlacement, string> = {
  center:
    'rounded-xs sm:w-full max-sm:mb-0 max-sm:max-h-[90dvh] max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0',
  right: cn(
    slideIn,
    'mr-0 h-dvh max-h-dvh w-full rounded-none border-y-0 border-r-0 sm:max-w-md starting:open:translate-x-full',
  ),
  left: cn(
    slideIn,
    'ml-0 h-dvh max-h-dvh w-full rounded-none border-y-0 border-l-0 sm:max-w-md starting:open:-translate-x-full',
  ),
  bottom: cn(
    slideIn,
    'mb-0 max-h-[90dvh] w-full max-w-none rounded-t-xs border-x-0 border-b-0 sm:max-w-2xl sm:border-x starting:open:translate-y-full',
  ),
}

export const CloseIcon = () => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    className="size-4"
  >
    <path d="M4 4l8 8M12 4l-8 8" />
  </svg>
)

export const dialogBaseStyles =
  'fixed m-auto max-h-[85dvh] w-[calc(100%-2rem)] overflow-hidden border border-line bg-surface p-0 text-ink shadow-overlay backdrop:bg-backdrop open:flex open:flex-col'

export const Dialog = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = 'md',
  placement = 'center',
  closeLabel = 'Close',
  closeOnBackdropClick = true,
  initialFocusRef,
  className,
  panelClassName,
  ...props
}: DialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const openRef = useRef(open)
  const onOpenChangeRef = useRef(onOpenChange)
  const closeOnBackdropRef = useRef(closeOnBackdropClick)
  useEffect(() => {
    openRef.current = open
    onOpenChangeRef.current = onOpenChange
    closeOnBackdropRef.current = closeOnBackdropClick
  })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return

    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = 'hidden'
    if (!dialog.open) dialog.showModal()
    initialFocusRef?.current?.focus()

    const handleClick = (event: MouseEvent) => {
      if (event.target === dialog && closeOnBackdropRef.current) onOpenChangeRef.current(false)
    }
    dialog.addEventListener('click', handleClick)

    return () => {
      dialog.removeEventListener('click', handleClick)
      document.documentElement.style.overflow = overflow
      if (dialog.open) dialog.close()
      if (previous?.isConnected) previous.focus()
    }
  }, [open, initialFocusRef])

  return (
    <dialog
      {...props}
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault()
        onOpenChangeRef.current(false)
      }}
      onClose={() => {
        if (openRef.current) onOpenChangeRef.current(false)
      }}
      data-placement={placement}
      className={cn(
        dialogBaseStyles,
        placements[placement],
        placement === 'center' && sizes[size],
        className,
      )}
    >
      {open && (
        <div className={cn('flex min-h-0 flex-1 flex-col', panelClassName)}>
          {placement === 'bottom' && (
            <span
              aria-hidden="true"
              className="mx-auto mt-2 h-1 w-10 rounded-full bg-line-strong"
            />
          )}
          <header className="flex items-start justify-between gap-4 border-b border-line py-3 pr-3 pl-6">
            <h2 id={titleId} className="py-1.5 text-lg font-semibold text-ink">
              {title}
            </h2>
            <IconButton
              variant="ghost"
              size="sm"
              label={closeLabel}
              icon={<CloseIcon />}
              onClick={() => {
                onOpenChange(false)
              }}
            />
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            {description && (
              <p id={descriptionId} className="mb-4 text-sm text-ink-muted last:mb-0">
                {description}
              </p>
            )}
            {children}
          </div>
          {footer && (
            <footer className="flex flex-wrap justify-end gap-3 border-t border-line px-6 py-4 max-sm:flex-col-reverse max-sm:*:w-full">
              {footer}
            </footer>
          )}
        </div>
      )}
    </dialog>
  )
}
