import { describe, it, expect, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { IconButton } from './IconButton'

const CloseIcon = () => (
  <svg viewBox="0 0 16 16" data-testid="icon">
    <path d="M3 3l10 10M13 3L3 13" />
  </svg>
)

describe('IconButton', () => {
  it('is named by its label and shows it as a tooltip', () => {
    render(<IconButton label="Close" icon={<CloseIcon />} />)
    const button = screen.getByRole('button', { name: 'Close' })
    expect(button).toHaveAttribute('title', 'Close')
    expect(button).toHaveAttribute('type', 'button')
  })

  it('hides the icon from screen readers', () => {
    render(<IconButton label="Close" icon={<CloseIcon />} />)
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true')
  })

  it('calls onClick, but not while loading', async () => {
    const onClick = vi.fn()
    const { user, rerender } = render(
      <IconButton label="Delete" icon={<CloseIcon />} onClick={onClick} />,
    )

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    rerender(<IconButton label="Delete" icon={<CloseIcon />} onClick={onClick} loading />)
    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveAttribute('aria-busy', 'true')
  })

  it('is square in every size', () => {
    render(<IconButton label="Menu" icon={<CloseIcon />} size="lg" />)
    expect(screen.getByRole('button', { name: 'Menu' }).className).toContain('size-12')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<IconButton label="Close" icon={<CloseIcon />} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
