import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen, waitFor } from '@/test/render'

import { Combobox, ComboboxField } from './Combobox'
import type { SelectOption } from '../Listbox/listboxUtils'

const currencies: SelectOption[] = [
  { value: 'CHF', label: 'CHF', description: 'Swiss franc' },
  { value: 'EUR', label: 'EUR', description: 'Euro' },
  { value: 'GBP', label: 'GBP', description: 'Pound sterling' },
  { value: 'HRK', label: 'HRK', description: 'Croatian kuna', disabled: true },
  { value: 'USD', label: 'USD', description: 'US dollar' },
]

const categories: SelectOption[] = [
  { value: 'food', label: 'Ćevapi and grill' },
  { value: 'rent', label: 'Rent' },
]

const Controlled = ({
  initial = null,
  onValue,
  options = currencies,
}: {
  initial?: string | null
  onValue?: (value: string) => void
  options?: SelectOption[]
}) => {
  const [value, setValue] = useState<string | null>(initial)
  return (
    <>
      <ComboboxField
        label="Currency"
        help="Type a code or a name"
        options={options}
        value={value}
        onChange={(next) => {
          setValue(next)
          onValue?.(next)
        }}
        locale="hr"
      />
      <button type="button">After</button>
    </>
  )
}

const input = () => screen.getByRole('combobox', { name: 'Currency' })
const activeOption = () => {
  const id = input().getAttribute('aria-activedescendant')
  return id ? document.getElementById(id) : null
}
const politeRegion = () => screen.getByTestId('announcer-polite')

describe('Combobox', () => {
  it('is a labelled text combobox with list autocomplete', () => {
    render(<Controlled />)
    expect(input()).toHaveAttribute('aria-autocomplete', 'list')
    expect(input()).toHaveAttribute('aria-expanded', 'false')
    expect(input()).toHaveAccessibleDescription('Type a code or a name')
  })

  it('filters by label or description while typing and reads out the count', async () => {
    const { user } = render(<Controlled />)
    await user.type(input(), 'franc')

    const listbox = screen.getByRole('listbox', { name: 'Currency' })
    expect(listbox.querySelectorAll('[role="option"]')).toHaveLength(1)
    expect(activeOption()).toHaveTextContent('CHF')
    await waitFor(() => {
      expect(politeRegion()).toHaveTextContent('1 result')
    })

    await user.clear(input())
    await user.type(input(), 'u')
    await waitFor(() => {
      expect(politeRegion()).toHaveTextContent('4 results')
    })
  })

  it('ignores accents and case', async () => {
    const { user } = render(<Controlled options={categories} />)
    await user.type(input(), 'CEVAPI')
    expect(screen.getByRole('option', { name: 'Ćevapi and grill' })).toBeInTheDocument()
  })

  it('shows and reads out "No matches" when nothing is found', async () => {
    const { user } = render(<Controlled />)
    await user.type(input(), 'yen')
    expect(screen.getByRole('listbox')).toHaveTextContent('No matches')
    expect(input()).not.toHaveAttribute('aria-activedescendant')
    await waitFor(() => {
      expect(politeRegion()).toHaveTextContent('No matches')
    })
    await user.keyboard('{Enter}')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('chooses with the arrow keys and Enter, skipping disabled options', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    input().focus()
    await user.keyboard('{ArrowDown}')
    expect(activeOption()).toHaveTextContent('CHF')
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(activeOption()).toHaveTextContent('USD')
    await user.keyboard('{ArrowUp}{Enter}')

    expect(onValue).toHaveBeenCalledWith('GBP')
    expect(input()).toHaveValue('GBP')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('opens with Up, and jumps with the page keys', async () => {
    const { user } = render(<Controlled initial="EUR" />)
    input().focus()
    await user.keyboard('{PageDown}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await user.keyboard('{ArrowUp}')
    expect(activeOption()).toHaveTextContent('EUR')
    await user.keyboard('{PageDown}')
    expect(activeOption()).toHaveTextContent('USD')
    await user.keyboard('{PageUp}')
    expect(activeOption()).toHaveTextContent('CHF')
  })

  it('lets Enter submit the form while the list is closed', async () => {
    const onSubmit = vi.fn((event: Event) => {
      event.preventDefault()
    })
    const { user } = render(
      <form
        onSubmit={(event) => {
          onSubmit(event.nativeEvent)
        }}
      >
        <Controlled initial="EUR" />
      </form>,
    )

    input().focus()
    await user.keyboard('{Enter}')
    expect(onSubmit).toHaveBeenCalled()
  })

  it('chooses with a click', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    await user.click(input())
    await user.click(screen.getByRole('option', { name: /USD/ }))
    expect(onValue).toHaveBeenCalledWith('USD')
    expect(input()).toHaveFocus()
  })

  it('puts back the choosen label on Escape and when leaving the field', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled initial="EUR" onValue={onValue} />)
    await user.click(input())
    await user.type(input(), 'pou')
    await user.keyboard('{Escape}')
    expect(input()).toHaveValue('EUR')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(input()).toHaveValue('EUR')

    await user.type(input(), 'xyz')
    await user.tab()
    expect(input()).toHaveValue('EUR')
    expect(onValue).not.toHaveBeenCalled()
  })

  it('opens and closes with the toggle button, keeping focus in the input', async () => {
    const { user } = render(<Controlled />)
    const toggle = screen.getByRole('button', { name: 'Show options' })
    expect(toggle).toHaveAttribute('tabindex', '-1')

    await user.click(toggle)
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(input()).toHaveFocus()
    expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await user.click(toggle)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('reads out the error and marks the input invalid', () => {
    render(
      <ComboboxField
        label="Currency"
        options={currencies}
        value={null}
        onChange={vi.fn()}
        error="Choose a currency"
        required
      />,
    )
    expect(input()).toBeInvalid()
    expect(input()).toBeRequired()
    expect(input()).toHaveAccessibleDescription('Choose a currency')
  })

  it('lets its own key handler and blur handler run', async () => {
    const onKeyDown = vi.fn((event: { key: string; preventDefault: () => void }) => {
      if (event.key === 'ArrowDown') event.preventDefault()
    })
    const onBlur = vi.fn()
    const { user } = render(
      <>
        <Combobox
          aria-label="Code"
          options={currencies}
          value={null}
          onChange={vi.fn()}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
          resultsText={(count) => `${String(count)} Treffer`}
        />
        <button type="button">Next</button>
      </>,
    )

    const code = screen.getByRole('combobox', { name: 'Code' })
    code.focus()
    await user.keyboard('{ArrowDown}')
    expect(code).toHaveAttribute('aria-expanded', 'false')
    await user.tab()
    expect(onBlur).toHaveBeenCalled()
  })

  it('is fully disabled when disabled', () => {
    render(
      <Combobox aria-label="Code" options={currencies} value={null} onChange={vi.fn()} disabled />,
    )
    expect(screen.getByRole('combobox', { name: 'Code' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Show options' })).toBeDisabled()
  })

  it('has no accessibility violations, closed and open', async () => {
    const { user, container } = render(<Controlled initial="EUR" />)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(input())
    expect(await axe(document.body)).toHaveNoViolations()
  })
})
