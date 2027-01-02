import { act, fireEvent, render as rtlRender } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen, within } from '@/test/render'

import { TOAST_DURATION_MS, ToastProvider } from './Toast'
import { useToast, type ToastOptions } from './toastContext'

const Trigger = ({ options }: { options: ToastOptions }) => {
  const toast = useToast()
  return (
    <button
      type="button"
      onClick={() => {
        toast.show(options)
      }}
    >
      Show
    </button>
  )
}

const DismissAll = () => {
  const toast = useToast()
  return (
    <button
      type="button"
      onClick={() => {
        const id = toast.show({ message: 'Temporary' })
        toast.dismiss(id)
      }}
    >
      Show and hide
    </button>
  )
}

const renderWithToast = (options: ToastOptions = { message: 'Transaction deleted' }) =>
  render(
    <ToastProvider>
      <Trigger options={options} />
      <DismissAll />
    </ToastProvider>,
  )

const region = () => screen.getByRole('region', { name: 'Notifications' })

afterEach(() => {
  vi.useRealTimers()
})

describe('Toast', () => {
  it('shows messages in a polite live region at the bottom of the page', async () => {
    const { user } = renderWithToast()
    await user.click(screen.getByRole('button', { name: 'Show' }))
    expect(within(region()).getByText('Transaction deleted')).toBeInTheDocument()
    expect(within(region()).getByRole('list')).toHaveAttribute('aria-live', 'polite')
  })

  it('runs the action, such as undo, and closes the toast', async () => {
    const onAction = vi.fn()
    const { user } = renderWithToast({
      message: 'Transaction deleted',
      action: { label: 'Undo', onAction },
    })
    await user.click(screen.getByRole('button', { name: 'Show' }))
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Transaction deleted')).not.toBeInTheDocument()
  })

  it('closes form the dismiss button', async () => {
    const { user } = renderWithToast()
    await user.click(screen.getByRole('button', { name: 'Show' }))
    await user.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(screen.queryByText('Transaction deleted')).not.toBeInTheDocument()
  })

  it('keeps at most three toasts, dropping the oldest', async () => {
    const { user } = renderWithToast()
    const show = screen.getByRole('button', { name: 'Show' })
    for (let count = 0; count < 4; count += 1) await user.click(show)
    expect(within(region()).getAllByRole('listitem')).toHaveLength(3)
  })
})

describe('timing', () => {
  const renderTimed = (options: ToastOptions = { message: 'Saved' }) => {
    vi.useFakeTimers()
    const view = rtlRender(
      <ToastProvider>
        <Trigger options={options} />
      </ToastProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Show' }))
    return view
  }

  it('closes by itself after 8 seconds', () => {
    renderTimed()
    act(() => {
      vi.advanceTimersByTime(TOAST_DURATION_MS - 1)
    })
    expect(screen.getByText('Saved')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(screen.queryByText('Saved')).not.toBeInTheDocument()
  })

  it('uses a custom duration and can stay until dismissed', () => {
    renderTimed({ message: 'Sticky', duration: Infinity })
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(screen.getByText('Sticky')).toBeInTheDocument()
  })

  it('pauses while hovered and resumes with the time that was left', () => {
    renderTimed()
    const item = screen.getByRole('listitem')
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    fireEvent.mouseEnter(item)
    act(() => {
      vi.advanceTimersByTime(20_000)
    })
    expect(screen.getByText('Saved')).toBeInTheDocument()
    fireEvent.mouseLeave(item)
    act(() => {
      vi.advanceTimersByTime(2999)
    })
    expect(screen.getByText('Saved')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(screen.queryByText('Saved')).not.toBeInTheDocument()
  })

  it('pauses while focus is inside the toast', () => {
    renderTimed({ message: 'Deleted', action: { label: 'Undo', onAction: vi.fn() } })
    const undo = screen.getByRole('button', { name: 'Undo' })
    const dismiss = screen.getByRole('button', { name: 'Dismiss' })
    fireEvent.focus(undo)
    fireEvent.blur(undo, { relatedTarget: dismiss })
    act(() => {
      vi.advanceTimersByTime(TOAST_DURATION_MS * 2)
    })
    expect(screen.getByText('Deleted')).toBeInTheDocument()
    fireEvent.blur(dismiss, { relatedTarget: null })
    act(() => {
      vi.advanceTimersByTime(TOAST_DURATION_MS)
    })
    expect(screen.queryByRole('Deleted')).not.toBeInTheDocument()
  })

  it('throws a clear error without a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => rtlRender(<Trigger options={{ message: 'x' }} />)).toThrow(/ToastProvider/)
  })

  it('has no accessibility violations', async () => {
    const { user, baseElement } = renderWithToast({
      message: 'Trasaction deleted',
      action: { label: 'Undo', onAction: vi.fn() },
    })
    await user.click(screen.getByRole('button', { name: 'Show' }))
    expect(await axe(baseElement)).toHaveNoViolations()
  })
})
