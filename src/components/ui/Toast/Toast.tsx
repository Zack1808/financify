import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/lib/cn'

import { CloseIcon } from '../Dialog/Dialog'
import { ToastContext, type ToastApi, type ToastOptions } from './toastContext'

export const TOAST_DURATION_MS = 8000
const MAX_TOASTS = 3

interface ToastEntry extends ToastOptions {
  id: string
}

interface ToastItemProps {
  toast: ToastEntry
  onDismiss: (id: string) => void
  dismissLabel: string
}

const ToastItem = ({ toast, onDismiss, dismissLabel }: ToastItemProps) => {
  const [paused, setPaused] = useState(false)
  const remaining = useRef(toast.duration ?? TOAST_DURATION_MS)

  useEffect(() => {
    if (paused || remaining.current === Infinity) return
    const started = Date.now()
    const timer = window.setTimeout(() => {
      onDismiss(toast.id)
    }, remaining.current)
    return () => {
      window.clearTimeout(timer)
      remaining.current -= Date.now() - started
    }
  }, [paused, toast.id, onDismiss])

  return (
    // eslint-disable-next-line jsx-a11y-x/no-noninteractive-element-interactions
    <li
      onMouseEnter={() => {
        setPaused(true)
      }}
      onMouseLeave={() => {
        setPaused(false)
      }}
      onFocus={() => {
        setPaused(true)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false)
      }}
      className={cn(
        'pointer-events-auto flex w-full items-center gap-3 rounded-xs bg-ink py-2 pr-2 pl-4 text-sm text-canvas shadow-overlay',
        'motion-safe:transition motion-safe:duration-200 motion-safe:ease-standard starting:translate-y-2 starting:opacity-0',
      )}
    >
      <span className="min-w-0 flex-1 py-1.5">{toast.message}</span>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action?.onAction()
            onDismiss(toast.id)
          }}
          className="h-8 shrink-0 cursor-pointer rounded-xs px-2 font-semibold text-accent-inverse underline-offset-2 hover:underline focus-visible:focus-ring"
        >
          {toast.action.label}
        </button>
      )}
      <button
        type="button"
        aria-label={dismissLabel}
        title={dismissLabel}
        onClick={() => {
          onDismiss(toast.id)
        }}
        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xs opacity-80 hover:opacity-100 focus-visible:focus-ring"
      >
        <CloseIcon />
      </button>
    </li>
  )
}

export interface ToastProviderProps {
  children: ReactNode
  label?: string
  dismissLabel?: string
}

export const ToastProvider = ({
  children,
  label = 'Notifications',
  dismissLabel = 'Dismiss',
}: ToastProviderProps) => {
  const [toasts, setToasts] = useState<ToastEntry[]>([])
  const nextId = useRef(0)

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback((options: ToastOptions) => {
    nextId.current += 1
    const id = `toast-${String(nextId.current)}`
    setToasts((current) => [...current, { ...options, id }].slice(-MAX_TOASTS))
    return id
  }, [])

  const api = useMemo<ToastApi>(() => ({ show, dismiss }), [show, dismiss])

  return (
    <ToastContext value={api}>
      {children}
      {createPortal(
        <section
          aria-label={label}
          className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--fy-toast-offset,0px)+1.5rem)] z-60 flex justify-center px-4"
        >
          <ol
            aria-live="polite"
            aria-atomic="false"
            className="flex w-full max-w-md flex-col gap-2"
          >
            {toasts.map((toast) => (
              <ToastItem
                key={toast.id}
                toast={toast}
                onDismiss={dismiss}
                dismissLabel={dismissLabel}
              />
            ))}
          </ol>
        </section>,
        document.body,
      )}
    </ToastContext>
  )
}
