import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen, waitFor } from '@/test/render'

import { Popover, type PopoverProps } from './Popover'

const Harness = ({
  onClose,
  ...props
}: { onClose?: () => void } & Partial<Omit<PopoverProps, 'open' | 'onOpenChange' | 'anchor'>>) => {
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  return (
    <>
      <button
        type="button"
        ref={setAnchor}
        aria-expanded={open}
        aria-controls="filters"
        onClick={() => {
          setOpen(!open)
        }}
      >
        Filters
      </button>
      <Popover
        id="filters"
        role="dialog"
        aria-label="Filters"
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) onClose?.()
        }}
        anchor={anchor}
        {...props}
      >
        <button type="button">Inside</button>
      </Popover>
      <button type="button">Outside</button>
    </>
  )
}

describe('Popover', () => {
  it('renders nothing while closed and its content in a portal when open', async () => {
    const { user, container } = render(<Harness />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const dialog = screen.getByRole('dialog', { name: 'Filters' })
    expect(container).not.toContainElement(dialog)
    expect(dialog.style.position).toBe('fixed')
  })

  it('stays open when clicking inside or on the anchor toggles it', async () => {
    const { user } = render(<Harness />)
    const trigger = screen.getByRole('button', { name: 'Filters' })
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Inside' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.click(trigger)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes on a click outside', async () => {
    const onClose = vi.fn()
    const { user } = render(<Harness onClose={onClose} />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    await user.click(screen.getByRole('button', { name: 'Outside' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes on Escape and gives focus back to the anchor', async () => {
    const { user } = render(<Harness />)
    const trigger = screen.getByRole('button', { name: 'Filters' })
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Inside' }))

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('can leave focus where it is on Escape', async () => {
    const { user } = render(<Harness returnFocus={false} />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    await user.click(screen.getByRole('button', { name: 'Inside' }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Filters' })).not.toHaveFocus()
  })

  it('leaves Escape alone when a control inside already handled it', async () => {
    const { user } = render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const inside = screen.getByRole('button', { name: 'Inside' })
    inside.addEventListener('keydown', (event) => {
      event.preventDefault()
    })
    await user.click(inside)
    await user.keyboard('{Escape}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('closes when focus moves to something outside', async () => {
    const { user } = render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    screen.getByRole('button', { name: 'Outside' }).focus()
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('can be as wide as its anchor', async () => {
    const { user } = render(<Harness matchWidth placement="top" />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    await waitFor(() => {
      expect(screen.getByRole('dialog').style.minWidth).toBe('0px')
    })
  })

  it('has no accessibility violations when open', async () => {
    const { user } = render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    expect(await axe(document.body)).toHaveNoViolations()
  })
})

describe('Popover on a phone', () => {
  const mockScreen = (small: boolean) => {
    const listeners = new Set<() => void>()
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: small,
        media: query,
        addEventListener: (_: string, listener: () => void) => listeners.add(listener),
        removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
      })),
    )
    return listeners
  }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows a centred popup over a backdrop and locks page scrolling', async () => {
    const listeners = mockScreen(true)
    const { user } = render(<Harness popupOnSmallScreens />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))

    const dialog = screen.getByRole('dialog', { name: 'Filters' })
    expect(dialog).toHaveAttribute('data-popup')
    expect(dialog.style.position).toBe('')
    expect(document.querySelector('[data-popover-backdrop]')).toBeInTheDocument()
    expect(document.body.style.overflow).toBe('hidden')
    expect(listeners.size).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Inside' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('closes on a tap on the backdrop and gives scrolling back', async () => {
    mockScreen(true)
    const { user } = render(<Harness popupOnSmallScreens />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const backdrop = document.querySelector<HTMLElement>('[data-popover-backdrop]')
    if (!backdrop) throw new Error('no backdrop')
    await user.pointer({ keys: '[MouseLeft]', target: backdrop })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('')
  })

  it('stays next to the anchor on larger screens, or when not asked for', async () => {
    mockScreen(false)
    const { user, unmount } = render(<Harness popupOnSmallScreens />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    expect(screen.getByRole('dialog')).not.toHaveAttribute('data-popup')
    unmount()

    mockScreen(true)
    const second = render(<Harness />)
    await second.user.click(screen.getByRole('button', { name: 'Filters' }))
    expect(screen.getByRole('dialog')).not.toHaveAttribute('data-popup')
    expect(document.querySelector('[data-popover-backdrop]')).not.toBeInTheDocument()
  })
})
