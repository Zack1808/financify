import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { Tooltip, TOOLTIP_HIDE_DELAY_MS, TOOLTIP_SHOWN_DELAY_MS } from './Tooltip'

const renderTooltip = () =>
  render(
    <>
      <Tooltip content="Safe to spend is income minus spending, bills and savings">
        {(props) => (
          <button type="button" {...props}>
            What is safe to spend?
          </button>
        )}
      </Tooltip>
      <button type="button">Elsewhere</button>
    </>,
  )

const trigger = () => screen.getByRole('button', { name: 'What is safe to spend?' })

afterEach(() => {
  vi.useRealTimers()
})

describe('Tooltip', () => {
  it('describes its trigger even while hidden', () => {
    renderTooltip()
    expect(trigger()).toHaveAccessibleDescription(/income minus spending/)
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('shows on focus and hides on blur', async () => {
    const { user } = renderTooltip()
    await user.tab()
    expect(trigger()).toHaveFocus()
    expect(screen.getByRole('tooltip')).toBeVisible()
    await user.tab()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('closes on Escape while the trigger keeps focus', async () => {
    const { user } = renderTooltip()
    await user.tab()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    expect(trigger()).toHaveFocus()
  })

  it('leaves Escape alone when something else handled it', async () => {
    const { user } = renderTooltip()
    await user.tab()
    const handled = (event: KeyboardEvent) => {
      event.preventDefault()
    }
    trigger().addEventListener('keydown', handled)
    await user.keyboard('{Escape}')
    expect(screen.getByRole('tooltip')).toBeVisible()
    trigger().removeEventListener('keydown', handled)
  })

  it('shows after a short hover and stays while the pointer moves onto it', () => {
    vi.useFakeTimers()
    renderTooltip()
    fireEvent.pointerEnter(trigger())
    act(() => {
      vi.advanceTimersByTime(TOOLTIP_SHOWN_DELAY_MS - 1)
    })
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    const tooltip = screen.getByRole('tooltip')

    fireEvent.pointerLeave(trigger())
    fireEvent.pointerEnter(tooltip)
    act(() => {
      vi.advanceTimersByTime(TOOLTIP_HIDE_DELAY_MS * 5)
    })
    expect(screen.getByRole('tooltip')).toBeVisible()

    fireEvent.pointerLeave(tooltip)
    act(() => {
      vi.advanceTimersByTime(TOOLTIP_HIDE_DELAY_MS)
    })
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('does not show when the pointer only passes over', () => {
    vi.useFakeTimers()
    renderTooltip()
    fireEvent.pointerEnter(trigger())
    fireEvent.pointerLeave(trigger())
    act(() => {
      vi.advanceTimersByTime(TOOLTIP_SHOWN_DELAY_MS * 2)
    })
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('has no accessibility violations while shown', async () => {
    const { user, baseElement } = renderTooltip()
    await user.tab()
    expect(await axe(baseElement)).toHaveNoViolations()
  })
})
