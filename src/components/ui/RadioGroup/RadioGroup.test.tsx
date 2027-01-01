import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { RadioGroup, type RadioOption } from './RadioGroup'

type Kind = 'expense' | 'income' | 'transfer'

const options: RadioOption<Kind>[] = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'transfer', label: 'Transfer', help: 'Between two of your accounts' },
]

const Controlled = ({ onValue }: { onValue?: (value: Kind) => void }) => {
  const [value, setValue] = useState<Kind | null>(null)
  return (
    <>
      <button type="button">Before</button>
      <RadioGroup
        label="Type"
        options={options}
        value={value}
        onChange={(next) => {
          setValue(next)
          onValue?.(next)
        }}
      />
    </>
  )
}

describe('RadioGroup', () => {
  it('is a group named by its legend, with one radio per option', () => {
    render(<Controlled />)

    const group = screen.getByRole('group', { name: 'Type' })
    expect(group.tagName).toBe('FIELDSET')
    expect(screen.getAllByRole('radio')).toHaveLength(3)
    expect(screen.getByRole('radio', { name: 'Transfer' })).toHaveAccessibleDescription(
      'Between two of your accounts',
    )
  })

  it('chooses an option on click', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)

    await user.click(screen.getByText('Income'))
    expect(screen.getByRole('radio', { name: 'Income' })).toBeChecked()
    expect(onValue).toHaveBeenCalledWith('income')
  })

  it('moves and chooses with the arrow keys once focused', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)

    await user.click(screen.getByText('Expense'))

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'Income' })).toHaveFocus()
    expect(screen.getByRole('radio', { name: 'Income' })).toBeChecked()

    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('radio', { name: 'Expense' })).toBeChecked()
    expect(onValue).toHaveBeenLastCalledWith('expense')
  })

  it('reads out the hint and the error with the group, and marks the radios', () => {
    render(
      <RadioGroup
        label="Type"
        options={options}
        value={null}
        onChange={vi.fn()}
        help="Pick one"
        error="Choose a type"
        required
      />,
    )

    expect(screen.getByRole('group', { name: 'Type' })).toHaveAccessibleDescription(
      'Pick one Choose a type',
    )
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toHaveAttribute('data-invalid', 'true')
      expect(radio).toBeRequired()
    }
  })

  it('shares one name, given or generated', () => {
    const { unmount } = render(
      <RadioGroup label="Type" options={options} value={null} onChange={vi.fn()} name="kind" />,
    )
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toHaveAttribute('name', 'kind')
    }
    unmount()

    render(<RadioGroup label="Type" options={options} value={null} onChange={vi.fn()} />)
    const names = new Set(screen.getAllByRole('radio').map((radio) => radio.getAttribute('name')))
    expect(names.size).toBe(1)
  })

  it('disables one option or the whole group', () => {
    const { rerender } = render(
      <RadioGroup
        label="Type"
        options={[...options.slice(0, 2), { value: 'transfer', label: 'Transfer', disabled: true }]}
        value={null}
        onChange={vi.fn()}
      />,
    )

    expect(screen.getByRole('radio', { name: 'Transfer' })).toBeDisabled()
    expect(screen.getByRole('radio', { name: 'Income' })).toBeEnabled()

    rerender(<RadioGroup label="Type" options={options} value={null} onChange={vi.fn()} disabled />)

    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toBeDisabled()
    }
  })

  it('reports leaving the group, for form libraries', async () => {
    const onBlur = vi.fn()
    const { user } = render(
      <>
        <RadioGroup
          label="Type"
          options={options}
          value="expense"
          onChange={vi.fn()}
          onBlur={onBlur}
          orientation="horizontal"
        />
        <button type="button">After</button>
      </>,
    )
    await user.click(screen.getByRole('radio', { name: 'Expense' }))
    await user.tab()
    expect(onBlur).toHaveBeenCalled()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <RadioGroup label="Type" options={options} value="income" onChange={vi.fn()} error="Oops" />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
