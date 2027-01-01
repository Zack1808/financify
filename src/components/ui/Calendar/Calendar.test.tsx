import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import type { IsoDate } from '@/lib/dates'

import { axe } from '@/test/axe'
import { render, screen, within } from '@/test/render'

import { Calendar, type CalendarProps } from './Calendar'

const TODAY = '2026-01-14'

const Controlled = ({
  initial = null,
  onPick,
  ...props
}: { initial?: IsoDate | null; onPick?: (date: IsoDate) => void } & Partial<CalendarProps>) => {
  const [value, setValue] = useState<IsoDate | null>(initial)
  return (
    <Calendar
      value={value}
      onSelect={(date) => {
        setValue(date)
        onPick?.(date)
      }}
      locale="en-GB"
      today={TODAY}
      {...props}
    />
  )
}

const grid = () => screen.getByRole('grid')
const focusedDay = () => document.activeElement

describe('Calendar', () => {
  it('shows the month as a grid labelled by a live month name, weeks starting on the locale day', () => {
    render(<Controlled />)
    expect(grid()).toHaveAccessibleName('January 2026')
    const headers = within(grid()).getAllByRole('columnheader')
    expect(headers[0]).toHaveTextContent('Mon')
    expect(headers[0]).toHaveAttribute('abbr', 'Monday')
    expect(screen.getByRole('button', { name: /^Wednesday,? 14 January 2026$/ })).toHaveAttribute(
      'aria-current',
      'date',
    )
  })

  it('starts the week on Sunday in the US, or where told', () => {
    const { unmount } = render(<Controlled locale="en-US" />)
    expect(within(grid()).getAllByRole('columnheader')[0]).toHaveTextContent('Sun')
    unmount()
    render(<Controlled weekStartsOn={6} />)
    expect(within(grid()).getAllByRole('columnheader')[0]).toHaveTextContent('Sat')
  })

  it('has one Tab stop, on the chosen day or else today', () => {
    const { unmount } = render(<Controlled />)
    const tabbable = grid().querySelectorAll('button[tabindex="0"]')
    expect(tabbable).toHaveLength(1)
    expect(tabbable[0]).toHaveAttribute('data-date', TODAY)
    unmount()

    render(<Controlled initial="2026-03-08" />)
    expect(grid().querySelector('button[tabindex="0"]')).toHaveAttribute('data-date', '2026-03-08')
    expect(
      screen.getByRole('button', { name: /^Sunday,? 8 March 2026$/ }).closest('td'),
    ).toHaveAttribute('aria-selected', 'true')
  })

  it('moves by day, week, week edge, month and year with the keys', async () => {
    const { user } = render(<Controlled focusOnMount />)
    expect(focusedDay()).toHaveAttribute('data-date', TODAY)

    const steps: [string, IsoDate][] = [
      ['{ArrowRight}', '2026-01-15'],
      ['{ArrowLeft}', '2026-01-14'],
      ['{ArrowDown}', '2026-01-21'],
      ['{ArrowUp}', '2026-01-14'],
      ['{Home}', '2026-01-12'],
      ['{End}', '2026-01-18'],
      ['{PageDown}', '2026-02-18'],
      ['{PageUp}', '2026-01-18'],
      ['{Shift>}{PageDown}{/Shift}', '2027-01-18'],
      ['{Shift>}{PageUp}{/Shift}', '2026-01-18'],
    ]
    for (const [keys, expected] of steps) {
      await user.keyboard(keys)
      expect(focusedDay()).toHaveAttribute('data-date', expected)
    }
  })

  it('changes the month when moving past its edge, and the label follows', async () => {
    const { user } = render(<Controlled initial="2026-01-01" focusOnMount />)
    await user.keyboard('{ArrowLeft}')
    expect(focusedDay()).toHaveAttribute('data-date', '2025-12-31')
    expect(grid()).toHaveAccessibleName('December 2025')
    expect(document.getElementById(grid().getAttribute('aria-labelledby') ?? '')).toHaveAttribute(
      'aria-live',
      'polite',
    )
  })

  it('chooses a day with Enter, Space or a click', async () => {
    const onPick = vi.fn()
    const { user } = render(<Controlled focusOnMount onPick={onPick} />)
    await user.keyboard('{ArrowRight}{Enter}')
    expect(onPick).toHaveBeenLastCalledWith('2026-01-15')
    await user.keyboard('{ArrowRight} ')
    expect(onPick).toHaveBeenLastCalledWith('2026-01-16')
    await user.click(screen.getByRole('button', { name: /^Tuesday,? 20 January 2026$/ }))
    expect(onPick).toHaveBeenLastCalledWith('2026-01-20')
  })

  it('pages months with the buttons without moving focus into the grid', async () => {
    const { user } = render(<Controlled />)
    await user.click(screen.getByRole('button', { name: 'Next month' }))
    expect(grid()).toHaveAccessibleName('February 2026')
    expect(screen.getByRole('button', { name: 'Next month' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Previous month' }))
    await user.click(screen.getByRole('button', { name: 'Previous month' }))
    expect(grid()).toHaveAccessibleName('December 2025')
  })

  it('keeps focus and choice inside min and max', async () => {
    const onPick = vi.fn()
    const { user } = render(
      <Controlled focusOnMount min="2026-01-10" max="2026-01-20" onPick={onPick} />,
    )
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled()

    await user.keyboard('{PageDown}')
    expect(focusedDay()).toHaveAttribute('data-date', '2026-01-20')
    await user.keyboard('{Shift>}{PageUp}{/Shift}')
    expect(focusedDay()).toHaveAttribute('data-date', '2026-01-10')

    const early = screen.getByRole('button', { name: /^Friday,? 9 January 2026$/ })
    expect(early).toHaveAttribute('aria-disabled', 'true')
    await user.click(early)
    expect(onPick).not.toHaveBeenCalled()
  })

  it('opens on a clamped month when the value lies outside min and max', () => {
    render(<Controlled initial="2025-06-01" min="2026-01-01" />)
    expect(grid()).toHaveAccessibleName('January 2026')
  })

  it('marks dates from isDateDisabled as not available', async () => {
    const onPick = vi.fn()
    const { user } = render(
      <Controlled isDateDisabled={(date) => date.endsWith('-13')} onPick={onPick} />,
    )
    await user.click(screen.getByRole('button', { name: /^Tuesday,? 13 January 2026$/ }))
    expect(onPick).not.toHaveBeenCalled()
  })

  it('shows the month of a new value set from outside', () => {
    const { rerender } = render(
      <Calendar value="2026-01-05" onSelect={vi.fn()} locale="en-GB" today={TODAY} />,
    )
    rerender(<Calendar value="2026-05-05" onSelect={vi.fn()} locale="en-GB" today={TODAY} />)
    expect(grid()).toHaveAccessibleName('May 2026')
    rerender(<Calendar value={null} onSelect={vi.fn()} locale="en-GB" today={TODAY} />)
    expect(grid()).toHaveAccessibleName('May 2026')
  })

  it('uses translated button labels and month names', () => {
    render(
      <Controlled
        locale="hr"
        previousMonthLabel="Prethodni mjesec"
        nextMonthLabel="Sljedeći mjesec"
      />,
    )
    expect(screen.getByRole('button', { name: 'Sljedeći mjesec' })).toBeInTheDocument()
    expect(grid()).toHaveAccessibleName(/2026/)
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Controlled initial="2026-01-20" min="2026-01-03" />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('lists the months from the month button and jumps to the chosen one', async () => {
    const { user } = render(<Controlled initial="2026-01-31" />)
    await user.click(screen.getByRole('button', { name: 'January, choose month' }))

    const months = screen.getByRole('group', { name: '2026' })
    expect(within(months).getAllByRole('button')).toHaveLength(12)
    expect(within(months).getByRole('button', { name: 'January' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(months).getByRole('button', { name: 'January' })).toHaveFocus()

    await user.click(within(months).getByRole('button', { name: 'February' }))
    expect(grid()).toHaveAccessibleName('February 2026')
    expect(focusedDay()).toHaveAttribute('data-date', '2026-02-28')
  })

  it('moves through the months with the arrow keys and goes back with Escape', async () => {
    const { user } = render(<Controlled initial="2026-05-10" />)
    await user.click(screen.getByRole('button', { name: 'May, choose month' }))
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: 'June' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: 'September' })).toHaveFocus()
    await user.keyboard('{ArrowUp}{ArrowLeft}')
    expect(screen.getByRole('button', { name: 'May' })).toHaveFocus()
    await user.keyboard('{Home}')
    expect(screen.getByRole('button', { name: 'May' })).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(focusedDay()).toHaveAttribute('data-date', '2026-05-10')
  })

  it('pages years in the month list', async () => {
    const { user } = render(<Controlled initial="2026-05-10" />)
    await user.click(screen.getByRole('button', { name: 'May, choose month' }))
    await user.click(screen.getByRole('button', { name: 'Next year' }))
    expect(screen.getByRole('group', { name: '2027' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Previous year' }))
    await user.click(screen.getByRole('button', { name: 'Previous year' }))
    expect(screen.getByRole('group', { name: '2025' })).toBeInTheDocument()
  })

  it('lists twelve years from the year button; a year then lists its months', async () => {
    const { user } = render(<Controlled initial="2026-05-10" />)
    await user.click(screen.getByRole('button', { name: '2026, choose year' }))

    const years = screen.getByRole('group', { name: '2016–2027' })
    expect(within(years).getAllByRole('button')).toHaveLength(12)
    expect(within(years).getByRole('button', { name: '2026' })).toHaveFocus()

    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(screen.getByRole('group', { name: '2028–2039' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '2028' })).toHaveFocus()
    await user.keyboard('{ArrowUp}{Enter}')

    expect(screen.getByRole('group', { name: '2025' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'May' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'March' }))
    expect(grid()).toHaveAccessibleName('March 2025')
  })

  it('pages twelve years at a time and reaches the years list from the month list', async () => {
    const { user } = render(<Controlled initial="2026-05-10" />)
    await user.click(screen.getByRole('button', { name: 'May, choose month' }))
    await user.click(screen.getByRole('button', { name: '2026, choose year' }))
    await user.click(screen.getByRole('button', { name: 'Later years' }))
    expect(screen.getByRole('group', { name: '2028–2039' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Earlier years' }))
    await user.click(screen.getByRole('button', { name: 'Earlier years' }))
    expect(screen.getByRole('group', { name: '2004–2015' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(grid()).toHaveAccessibleName('May 2014')
  })

  it('disables months and years outside min and max', async () => {
    const { user } = render(<Controlled initial="2026-05-10" min="2026-03-15" max="2027-02-01" />)
    await user.click(screen.getByRole('button', { name: 'May, choose month' }))
    expect(screen.getByRole('button', { name: 'February' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'March' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Previous year' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next year' })).toBeEnabled()

    await user.click(screen.getByRole('button', { name: 'Next year' }))
    expect(screen.getByRole('button', { name: 'March' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next year' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: '2027, choose year' }))
    expect(screen.getByRole('button', { name: '2025' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '2026' })).toBeEnabled()
    expect(screen.getByRole('button', { name: '2027' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Earlier years' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Later years' })).toBeDisabled()
  })

  it('translates the month and year buttons', () => {
    render(
      <Controlled locale="hr" chooseMonthLabel="odaberi mjesec" chooseYearLabel="odaberi godinu" />,
    )
    expect(screen.getByRole('button', { name: /odaberi mjesec$/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '2026, odaberi godinu' })).toBeInTheDocument()
  })

  it('has no accessibility violations in the month and year lists', async () => {
    const { user, container } = render(<Controlled initial="2026-05-10" />)
    await user.click(screen.getByRole('button', { name: 'May, choose month' }))
    expect(await axe(container)).toHaveNoViolations()
    await user.click(screen.getByRole('button', { name: '2026, choose year' }))
    expect(await axe(container)).toHaveNoViolations()
  })
})
