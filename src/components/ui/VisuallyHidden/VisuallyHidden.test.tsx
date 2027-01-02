import { describe, it, expect } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { VisuallyHidden } from './VisuallyHidden'

describe('VisuallyHidden', () => {
  it('hides content on screen but keeps it in the acessible name', () => {
    render(
      <a href="/help">
        Help <VisuallyHidden>(opens in a new tab)</VisuallyHidden>
      </a>,
    )

    const link = screen.getByRole('link', { name: 'Help (opens in a new tab)' })
    expect(link.querySelector('span')).toHaveClass('sr-only')
  })

  it('appears on focus when focusable, for skip links', async () => {
    const { user, container } = render(
      <VisuallyHidden as="a" href="#main" focusable>
        Skip to content
      </VisuallyHidden>,
    )

    await user.tab()
    const link = screen.getByRole('link', { name: 'Skip to content' })
    expect(link).toHaveFocus()
    expect(link).toHaveClass('focus:not-sr-only')
    expect(await axe(container)).toHaveNoViolations()
  })
})
