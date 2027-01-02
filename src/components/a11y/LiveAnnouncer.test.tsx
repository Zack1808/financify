import { render as rtlRender } from '@testing-library/react'
import { act } from 'react'
import { describe, it, expect, vi } from 'vitest'

import { render, screen } from '@/test/render'

import { useAnnounce } from './announcerContext'

import { Button } from '../ui/Button/Button'

const SaveButton = ({ message = 'Budget saved', assertive = false }) => {
  const announce = useAnnounce()
  return (
    <Button
      onClick={() => {
        announce(message, assertive ? 'assertive' : 'polite')
      }}
    >
      Save
    </Button>
  )
}

describe('LiveAnnouncerProvider and useAnnounce', () => {
  it('reads a message out politely without moving focus', async () => {
    const { user } = render(<SaveButton />)
    const button = screen.getByRole('button', { name: 'Save' })

    await user.click(button)

    expect(await screen.findByText('Budget saved')).toBe(screen.getByTestId('announcer-polite'))
    expect(screen.getByTestId('announcer-polite')).toHaveAttribute('aria-live', 'polite')
    expect(button).toHaveFocus()
  })

  it('interrupts for errors', async () => {
    const { user } = render(<SaveButton message="Could not save" assertive />)
    await user.click(screen.getByRole('button', { name: 'Save' }))

    const region = await screen.findByText('Could not save')
    expect(region).toBe(screen.getByTestId('announcer-assertive'))
    expect(region).toHaveAttribute('aria-live', 'assertive')
  })

  it('announces the same message again by clearing the region first', async () => {
    const { user } = render(<SaveButton />)
    const region = screen.getByTestId('announcer-polite')

    await user.click(screen.getByRole('button', { name: 'Save' }))
    await screen.findByText('Budget saved')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(region).toBeEmptyDOMElement()
    expect(await screen.findByText('Budget saved')).toBe(region)
  })

  it('clears the message after a while so it is not found later', () => {
    vi.useFakeTimers()
    try {
      render(<SaveButton />)
      act(() => {
        screen.getByRole('button', { name: 'Save' }).click()
        vi.advanceTimersByTime(100)
      })
      expect(screen.getByTestId('announcer-polite')).toHaveTextContent('Budget saved')

      act(() => {
        vi.advanceTimersByTime(8000)
      })
      expect(screen.getByTestId('announcer-polite')).toBeEmptyDOMElement()
    } finally {
      vi.useRealTimers()
    }
  })

  it('explains what is missing when used without the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => rtlRender(<SaveButton />)).toThrow(/LiveAnnouncerProvider/)
  })
})
