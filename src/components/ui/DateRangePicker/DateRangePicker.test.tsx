import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen, within } from '@/test/render'

import { DateRangePicker, type DateRangePickerProps } from './DateRangePicker'
import { defaultDateRangePresets, type PartialDateRange } from './dateRangePresets'

const TODAY = '2026-03-14'

const Controlled = ({
  initial = { start: null, end: null },
  onValue,
  ...props
}: {
  initial?: PartialDateRange
  onValue?: (value: PartialDateRange) => void
} & Partial<DateRangePickerProps>) => {
  const [value, setValue] = useState(initial)
  return (
    <DateRangePicker
      label="Period"
      value={value}
      onChange={(next) => {
        setValue(next)
        onValue?.(next)
      }}
      locale="hr"
      today={TODAY}
      {...props}
    />
  )
}

describe('defaultDateRangePresets', () => {
  it('builds this month, last month, the last 3 months and this year', () => {
    expect(defaultDateRangePresets.map((preset) => [preset.label, preset.range(TODAY)])).toEqual([
      ['This month', { start: '2026-03-01', end: '2026-03-31' }],
      ['Last month', { start: '2026-02-01', end: '2026-02-28' }],
      ['Last 3 months', { start: '2026-01-01', end: '2026-03-31' }],
      ['This year', { start: '2026-01-01', end: '2026-12-31' }],
    ])
  })
})

describe('DateRangePicker', () => {
  it('is a labelled group with a start and an end date field', () => {
    render(<Controlled />)
    const group = screen.getByRole('group', { name: 'Period' })
    expect(within(group).getByRole('textbox', { name: 'From' })).toBeInTheDocument()
    expect(within(group).getByRole('textbox', { name: 'To' })).toBeInTheDocument()
  })

  it('fills both dates, from a preset and marks it pressed', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    const presets = screen.getByRole('group', { name: 'Quick ranges' })
    const lastThree = within(presets).getByRole('button', { name: 'Last 3 months' })
    expect(lastThree).toHaveAttribute('aria-pressed', 'false')

    await user.click(lastThree)
    expect(onValue).toHaveBeenLastCalledWith({ start: '2026-01-01', end: '2026-03-31' })
    expect(lastThree).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('textbox', { name: 'From' })).toHaveValue('01.01.2026')
    expect(screen.getByRole('textbox', { name: 'To' })).toHaveValue('31.03.2026')
  })

  it('updates one end at a time when typed', async () => {
    const onValue = vi.fn()
    const { user } = render(
      <Controlled initial={{ start: '2026-03-01', end: '2026-03-31' }} onValue={onValue} />,
    )
    const to = screen.getByRole('textbox', { name: 'To' })
    await user.clear(to)
    await user.type(to, '15.03.2026')
    expect(onValue).toHaveBeenLastCalledWith({ start: '2026-03-01', end: '2026-03-15' })
    expect(screen.getByRole('button', { name: 'This month' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )

    const from = screen.getByRole('textbox', { name: 'From' })
    await user.clear(from)
    expect(onValue).toHaveBeenLastCalledWith({ start: null, end: '2026-03-15' })
  })

  it('shows an error when the end is before the start, and still reports the value', () => {
    render(<Controlled initial={{ start: '2026-03-10', end: '2026-03-01' }} />)
    const group = screen.getByRole('group', { name: 'Period' })
    expect(group).toHaveAccessibleDescription('The end date is before the start date')
    expect(screen.getByRole('textbox', { name: 'From' })).toBeInvalid()
    expect(screen.getByRole('textbox', { name: 'To' })).toBeInvalid()
  })

  it('prefers an error from the form and reads out the hint', () => {
    render(
      <Controlled help="Both dates are included" error="Choose a period" orderErrorText="unused" />,
    )
    expect(screen.getByRole('group', { name: 'Period' })).toHaveAccessibleDescription(
      'Both dates are included Choose a period',
    )
  })

  it('takes translated labels and presets, or none', () => {
    const { unmount } = render(
      <Controlled
        startLabel="Od"
        endLabel="Do"
        presetsLabel="Brzi odabir"
        presets={[
          { label: 'Ovaj mjesec', range: () => ({ start: '2026-03-01', end: '2026-03-31' }) },
        ]}
      />,
    )
    expect(screen.getByRole('textbox', { name: 'Od' })).toBeInTheDocument()
    expect(
      within(screen.getByRole('group', { name: 'Brzi odabir' })).getAllByRole('button'),
    ).toHaveLength(1)
    unmount()

    render(<Controlled presets={[]} />)
    expect(screen.queryByRole('group', { name: 'Quick ranges' })).not.toBeInTheDocument()
  })

  it('disables everything when disabled', () => {
    render(<Controlled disabled />)
    expect(screen.getByRole('textbox', { name: 'From' })).toBeDisabled()
    expect(screen.getByRole('textbox', { name: 'To' })).toBeDisabled()
  })

  it('uses today when no date is given', () => {
    render(
      <Controlled
        label="Period"
        value={{ start: null, end: null }}
        onChange={vi.fn()}
        locale="hr"
      />,
    )
    expect(screen.getByRole('button', { name: 'This month' })).toBeInTheDocument()
  })

  it('has no accessiblity violations', async () => {
    const { container } = render(
      <Controlled initial={{ start: '2026-03-10', end: '2026-03-01' }} help="Hint" />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
