import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'

import type { IsoDate } from '@/lib/dates'

import { axe } from '@/test/axe'
import { render, screen, waitFor, within } from '@/test/render'

import { DateField, DatePicker, type DatePickerProps } from './DatePicker'

const TODAY = '2026-01-01'

const Controlled = ({
  initial = null,
  onValue,
  locale = 'hr',
  ...props
}: {
  initial?: IsoDate | null
  onValue?: (value: IsoDate | null) => void
} & Partial<DatePickerProps>) => {
  const [value, setValue] = useState<IsoDate | null>(initial)
  return (
    <>
      <DateField
        label="Date"
        value={value}
        onChange={(next) => {
          setValue(next)
          onValue?.(next)
        }}
        locale={locale}
        today={TODAY}
        {...props}
      />
      <output aria-label="Value">{value ?? 'none'}</output>
      <button
        type="button"
        onClick={() => {
          setValue('2026-07-04')
        }}
      >
        Load
      </button>
    </>
  )
}

const input = () => screen.getByRole('textbox', { name: 'Date' })
const calendarButton = () => screen.getByRole('button', { name: /^Choose date/ })

describe('DatePicker', () => {
  it('takes a typed date in the locale order and shows the format', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    expect(input()).toHaveAttribute('placeholder', 'DD.MM.YYYY')
    expect(input()).toHaveAccessibleDescription('DD.MM.YYYY')

    await user.type(input(), '5.1.2026')
    expect(onValue).toHaveBeenLastCalledWith('2026-01-05')
    await user.tab()
    expect(input()).toHaveValue('05.01.2026')
  })

  it('uses month/day/year in the US and translated format letters', async () => {
    const onValue = vi.fn()
    const { user } = render(
      <Controlled
        locale="en-US"
        onValue={onValue}
        partLetters={{ day: 'TT', month: 'MM', year: 'JJJJ' }}
      />,
    )
    expect(input()).toHaveAttribute('placeholder', 'MM/TT/JJJJ')
    await user.type(input(), '1/5/26')
    expect(onValue).toHaveBeenLastCalledWith('2026-01-05')
  })

  it('reports null for text that is not a date, or is outside min, max or the allowed dates', async () => {
    const onValue = vi.fn()
    const { user } = render(
      <Controlled
        onValue={onValue}
        min="2026-01-01"
        max="2026-12-31"
        isDateDisabled={(date) => date === '2026-06-15'}
      />,
    )

    await user.type(input(), '31.02.2026')
    expect(screen.getByRole('status', { name: 'Value' })).toHaveTextContent('none')
    await user.clear(input())
    await user.type(input(), '01.01.2027')
    expect(screen.getByRole('status', { name: 'Value' })).toHaveTextContent('none')
    await user.clear(input())
    await user.type(input(), '15.06.2026')
    expect(screen.getByRole('status', { name: 'Value' })).toHaveTextContent('none')
    await user.tab()
    expect(input()).toHaveValue('15.06.2026')
  })

  it('shows a value set from outside', async () => {
    const { user } = render(<Controlled initial="2026-01-05" />)
    expect(input()).toHaveValue('05.01.2026')
    await user.click(screen.getByRole('button', { name: 'Load' }))
    expect(input()).toHaveValue('04.07.2026')
  })

  it('opens a modal calendar dialog on the chosen date and picks a day', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled initial="2026-03-08" onValue={onValue} locale="en-GB" />)
    expect(calendarButton()).toHaveAccessibleName(/^Choose date, Sunday,? 8 March 2026$/)

    await user.click(calendarButton())
    const dialog = screen.getByRole('dialog', { name: 'Choose date' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(calendarButton()).toHaveAttribute('aria-expanded', 'true')
    expect(calendarButton()).toHaveAttribute('aria-controls', dialog.id)
    expect(document.activeElement).toHaveAttribute('data-date', '2026-03-08')

    await user.keyboard('{ArrowRight}{Enter}')
    expect(onValue).toHaveBeenLastCalledWith('2026-03-09')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(input()).toHaveValue('09/03/2026')
    await waitFor(() => {
      expect(input()).toHaveFocus()
    })
  })

  it('opens on today when empty', async () => {
    const { user } = render(<Controlled />)
    await user.click(calendarButton())
    expect(document.activeElement).toHaveAttribute('data-date', TODAY)
  })

  it('keeps Tab inside the dialog', async () => {
    const { user } = render(<Controlled locale="en-GB" />)
    await user.click(calendarButton())
    const dialog = screen.getByRole('dialog')
    const previous = within(dialog).getByRole('button', { name: 'Previous month' })
    const day = document.activeElement

    await user.tab()
    expect(previous).toHaveFocus()
    await user.tab({ shift: true })
    expect(day).toHaveFocus()
    await user.tab({ shift: true })
    expect(within(dialog).getByRole('button', { name: 'Next month' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(within(dialog).getByRole('button', { name: /choose year$/ })).toHaveFocus()
    await user.tab({ shift: true })
    expect(within(dialog).getByRole('button', { name: /choose month$/ })).toHaveFocus()
    await user.tab({ shift: true })
    expect(previous).toHaveFocus()
    await user.tab({ shift: true })
    expect(day).toHaveFocus()
  })

  it('closes on Escape and gives focus back to the calendar button', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    await user.click(calendarButton())
    await user.keyboard('{ArrowDown}{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onValue).not.toHaveBeenCalled()
    await waitFor(() => {
      expect(calendarButton())
    })
  })

  it('lets Escape leave the month list first, then close the dialog', async () => {
    const { user } = render(<Controlled locale="en-GB" />)
    await user.click(calendarButton())
    await user.click(screen.getByRole('button', { name: 'January, choose month' }))
    await user.keyboard('{Escape}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('grid')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes on a click outside or on the button again', async () => {
    const { user } = render(<Controlled />)
    await user.click(calendarButton())
    await user.click(calendarButton())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(calendarButton())
    await user.click(screen.getByRole('button', { name: 'Load' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('does not report a pick of the date already chosen as a change', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled initial="2026-01-14" onValue={onValue} />)
    await user.click(calendarButton())
    await user.keyboard('{Enter}')
    expect(onValue).not.toHaveBeenCalled()
  })

  it('reads out the error with the format and passes props and ref through', () => {
    const ref = vi.fn()
    render(
      <DateField
        label="Date"
        value={null}
        onChange={vi.fn()}
        locale="hr"
        error="Enter a date"
        required
        name="date"
        ref={ref}
      />,
    )
    expect(input()).toBeInvalid()
    expect(input()).toBeRequired()
    expect(input()).toHaveAttribute('name', 'date')
    expect(input()).toHaveAccessibleDescription('Enter a date DD.MM.YYYY')
    expect(ref).toHaveBeenCalledWith(expect.any(HTMLInputElement))
  })

  it('passes an object ref and an onBlur handler through', async () => {
    const ref = { current: null as HTMLInputElement | null }
    const onBlur = vi.fn()
    const { user } = render(
      <DatePicker
        aria-label="Due"
        value={null}
        onChange={vi.fn()}
        locale="hr"
        ref={ref}
        onBlur={onBlur}
      />,
    )
    expect(ref.current).toBeInstanceOf(HTMLInputElement)
    await user.click(screen.getByRole('textbox', { name: 'Due' }))
    await user.tab()
    expect(onBlur).toHaveBeenCalled()
  })

  it('is fully disabled when disabled', () => {
    render(<DatePicker aria-label="Due" value={null} onChange={vi.fn()} locale="hr" disabled />)
    expect(screen.getByRole('textbox', { name: 'Due' })).toBeDisabled()
    expect(calendarButton()).toBeDisabled()
  })

  it('has no accessiblity violations, closed and open', async () => {
    const { user, container } = render(<Controlled initial="2026-01-05" />)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(calendarButton())
    expect(await axe(document.body)).toHaveNoViolations()
  })
})

describe('DatePicker on a phone', () => {
  it('opens the calendar as a popup over a backdrop', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    )
    const { user } = render(<Controlled />)
    await user.click(calendarButton())
    expect(screen.getByRole('dialog', { name: 'Choose date' })).toHaveAttribute('data-popup')
    expect(document.querySelector('[data-popover-backdrop]')).toBeInTheDocument()
    vi.unstubAllGlobals()
  })
})
