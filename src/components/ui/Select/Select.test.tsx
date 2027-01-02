import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen, within } from '@/test/render'

import type { SelectOption } from '../Listbox/listboxUtils'

import { Select, SelectField } from './Select'

type Account = 'cash' | 'checking' | 'credit' | 'savings' | 'shares'

const accounts: SelectOption<Account>[] = [
  { value: 'cash', label: 'Cash' },
  { value: 'checking', label: 'Checking', description: 'Main bank account' },
  { value: 'credit', label: 'Credit card', disabled: true },
  { value: 'savings', label: 'Savings' },
  { value: 'shares', label: 'Shares' },
]

const Controlled = ({
  initial = null,
  onValue,
}: {
  initial?: Account | null
  onValue?: (value: Account) => void
}) => {
  const [value, setValue] = useState<Account | null>(initial)
  return (
    <>
      <SelectField
        label="Account"
        help="Where the money goes"
        options={accounts}
        value={value}
        onChange={(next) => {
          setValue(next)
          onValue?.(next)
        }}
        name="account"
      />
      <button type="button">After</button>
    </>
  )
}

const combobox = () => screen.getByRole('combobox', { name: 'Account' })
const activeOption = () => {
  const id = combobox().getAttribute('aria-activedescendant')
  return id ? document.getElementById(id) : null
}

describe('Select', () => {
  it('is a labelled combobox that shows the placeholder until something is chosen', () => {
    render(<Controlled />)
    expect(combobox()).toHaveAttribute('aria-haspopup', 'listbox')
    expect(combobox()).toHaveAttribute('aria-expanded', 'false')
    expect(combobox()).toHaveTextContent('Select…')
    expect(combobox()).toHaveAccessibleDescription('Where the money goes')
  })

  it('opens on click, chooses with a click and closes', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    await user.click(combobox())

    const listbox = screen.getByRole('listbox', { name: 'Account' })
    expect(combobox()).toHaveAttribute('aria-expanded', 'true')
    expect(combobox()).toHaveAttribute('aria-controls', listbox.id)
    await user.click(within(listbox).getByRole('option', { name: /Savings/ }))

    expect(onValue).toHaveBeenCalledWith('savings')
    expect(combobox()).toHaveTextContent('Savings')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(combobox()).toHaveFocus()
  })

  it('ignores clicks on disabled options', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    await user.click(combobox())
    const credit = screen.getByRole('option', { name: 'Credit card' })
    expect(credit).toHaveAttribute('aria-disabled', 'true')
    await user.click(credit)
    expect(onValue).not.toHaveBeenCalled()
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('moves with the arrow keys, skips disabled options and chooses with Enter', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    combobox().focus()

    await user.keyboard('{ArrowDown}')
    expect(activeOption()).toHaveTextContent('Cash')
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(activeOption()).toHaveTextContent('Savings')
    await user.keyboard('{ArrowUp}')
    expect(activeOption()).toHaveTextContent('Checking')
    await user.keyboard('{Enter}')

    expect(onValue).toHaveBeenCalledWith('checking')
    expect(combobox()).toHaveAttribute('aria-expanded', 'false')
    expect(combobox()).not.toHaveAttribute('aria-activedescendant')
  })

  it('opens on the chosen option, and Home, End and the page keys jump', async () => {
    const { user } = render(<Controlled initial="savings" />)
    combobox().focus()
    await user.keyboard(' ')
    expect(activeOption()).toHaveTextContent('Savings')
    expect(activeOption()).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{Home}')
    expect(activeOption()).toHaveTextContent('Cash')
    await user.keyboard('{End}')
    expect(activeOption()).toHaveTextContent('Shares')
    await user.keyboard('{PageUp}')
    expect(activeOption()).toHaveTextContent('Cash')
    await user.keyboard('{PageDown}')
    expect(activeOption()).toHaveTextContent('Shares')
  })

  it('opens at the first or last option with Home and End', async () => {
    const { user } = render(<Controlled />)
    combobox().focus()
    await user.keyboard('{End}')
    expect(activeOption()).toHaveTextContent('Shares')
    await user.keyboard('{Escape}')
    await user.keyboard('{Home}')
    expect(activeOption()).toHaveTextContent('Cash')
  })

  it('closes on Escape without choosing and keeps focus', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    combobox().focus()
    await user.keyboard('{ArrowDown}{ArrowDown}{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(onValue).not.toHaveBeenCalled()
    expect(combobox()).toHaveFocus()
  })

  it('chooses with Alt+Up and with Tab, then lets focus move on', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    combobox().focus()
    await user.keyboard('{ArrowDown}{ArrowDown}{Alt>}{ArrowUp}{/Alt}')
    expect(onValue).toHaveBeenLastCalledWith('checking')

    await user.keyboard('{ArrowDown}{End}')
    await user.tab()
    expect(onValue).toHaveBeenLastCalledWith('shares')
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
  })

  it('jumps to options by typing, while closed and while open', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    combobox().focus()

    await user.keyboard('s')
    expect(activeOption()).toHaveTextContent('Savings')
    await user.keyboard('s')
    expect(activeOption()).toHaveTextContent('Shares')
    await user.keyboard('{Enter}')
    expect(onValue).toHaveBeenLastCalledWith('shares')
  })

  it('matches several typed letters as one word', async () => {
    const { user } = render(<Controlled />)
    combobox().focus()
    await user.keyboard('{ArrowDown}che')
    expect(activeOption()).toHaveTextContent('Checking')
  })

  it('opens without moving when typing matches nothing', async () => {
    const { user } = render(<Controlled initial="cash" />)
    combobox().focus()
    await user.keyboard('x')
    expect(activeOption()).toHaveTextContent('Cash')
  })

  it('follows the mouse and toggles on repeated clicks', async () => {
    const { user } = render(<Controlled />)
    await user.click(combobox())
    await user.hover(screen.getByRole('option', { name: 'Shares' }))
    expect(activeOption()).toHaveTextContent('Shares')
    await user.hover(screen.getByRole('option', { name: 'Credit card' }))
    expect(activeOption()).toHaveTextContent('Shares')

    await user.click(combobox())
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('closes when clicking outside', async () => {
    const { user } = render(<Controlled />)
    await user.click(combobox())
    await user.click(screen.getByRole('button', { name: 'After' }))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('sends its value with a native form through a hidden input', async () => {
    const { user, container } = render(<Controlled />)
    const hidden = container.querySelector('input[name="account"]')
    expect(hidden).toHaveValue('')
    await user.click(combobox())
    await user.click(screen.getByRole('option', { name: 'Cash' }))
    expect(hidden).toHaveValue('cash')
  })

  it('marks required and invalid states and reads out the error', () => {
    render(
      <SelectField
        label="Account"
        options={accounts}
        value={null}
        onChange={vi.fn()}
        required
        error="Choose an account"
      />,
    )
    expect(combobox()).toHaveAttribute('aria-required', 'true')
    expect(combobox()).toHaveAttribute('aria-invalid', 'true')
    expect(combobox()).toHaveAccessibleDescription('Choose an account')
  })

  it('lets its own key and click handlers cancel the default behaviour', async () => {
    const { user } = render(
      <Select
        aria-label="Sort"
        options={accounts}
        value={null}
        onChange={vi.fn()}
        onKeyDown={(event) => {
          event.preventDefault()
        }}
        onClick={(event) => {
          event.preventDefault()
        }}
      />,
    )
    const sort = screen.getByRole('combobox', { name: 'Sort' })
    await user.click(sort)
    await user.keyboard('{ArrowDown}')
    expect(sort).toHaveAttribute('aria-expanded', 'false')
  })

  it('passes the ref through', () => {
    const ref = vi.fn()
    render(
      <Select aria-label="Sort" options={accounts} value={null} onChange={vi.fn()} ref={ref} />,
    )
    expect(ref).toHaveBeenCalledWith(expect.any(HTMLButtonElement))
  })

  it('cannot be opened when disabled', async () => {
    const { user } = render(
      <Select aria-label="Sort" options={accounts} value={null} onChange={vi.fn()} disabled />,
    )
    await user.click(screen.getByRole('combobox', { name: 'Sort' }))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('has no accessibility violations, closed and open', async () => {
    const { user, container } = render(<Controlled initial="cash" />)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(combobox())
    expect(await axe(document.body)).toHaveNoViolations()
  })
})

describe('Select styles', () => {
  it('keeps the input background, since CSS treats a button as read-only', () => {
    render(<Select aria-label="Sort" options={accounts} value={null} onChange={vi.fn()} />)
    expect(screen.getByRole('combobox', { name: 'Sort' })).toHaveClass('read-only:bg-surface')
  })
})

describe('Select on a phone', () => {
  it('opens its list as a popup over a backdrop, still driven from the button', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    )
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    await user.click(combobox())
    expect(screen.getByRole('listbox').parentElement).toHaveAttribute('data-popup')
    expect(document.querySelector('[data-popover-backdrop]')).toBeInTheDocument()

    await user.keyboard('{ArrowDown}{Enter}')
    expect(onValue).toHaveBeenCalledWith('checking')
    vi.unstubAllGlobals()
  })
})
