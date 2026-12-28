import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'

import type { MinorUnits } from '@/lib/money/money'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { MoneyField, MoneyInput } from './MoneyInput'

const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ')

const Controlled = ({
  initial = null,
  onValue,
  currency = 'EUR',
  locale = 'hr',
  allowNegative,
}: {
  initial?: MinorUnits | null
  onValue?: (value: MinorUnits | null) => void
  currency?: string
  locale?: string
  allowNegative?: boolean
}) => {
  const [value, setValue] = useState<MinorUnits | null>(initial)
  return (
    <>
      <MoneyField
        label="Amount"
        value={value}
        onChange={(next) => {
          setValue(next)
          onValue?.(next)
        }}
        currency={currency}
        locale={locale}
        allowNegative={allowNegative}
      />
      <button
        type="button"
        onClick={() => {
          setValue(500)
        }}
      >
        Set five
      </button>
      <output>{value === null ? 'empty' : String(value)}</output>
    </>
  )
}

describe('MoneyInput', () => {
  it('turns what the user types in their locale into cents', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)

    await user.type(screen.getByRole('textbox', { name: 'Amount' }), '1.234,56')

    expect(screen.getByRole('status')).toHaveTextContent('123456')
    expect(onValue).toHaveBeenCalledWith(123456)
  })

  it('works in US format too', async () => {
    const { user } = render(<Controlled currency="USD" locale="en-US" />)

    await user.type(screen.getByRole('textbox', { name: 'Amount' }), '1,234.5')
    expect(screen.getByRole('status')).toHaveTextContent('12345')
  })

  it('tidies the text into the locale format when the user leaves the field', async () => {
    const { user } = render(<Controlled />)
    const input = screen.getByRole('textbox', { name: 'Amount' })

    await user.type(input, '1234,5')
    await user.tab()

    expect(plain((input as HTMLInputElement).value)).toBe('1.234,50')
  })

  it('reports null for text that is not an amount and keeps the text', async () => {
    const { user } = render(<Controlled initial={100} />)
    const input = screen.getByRole('textbox', { name: 'Amount' })

    await user.clear(input)
    await user.type(input, '12,345')
    await user.tab()

    expect(screen.getByRole('status')).toHaveTextContent('empty')
    expect(input).toHaveValue('12,345')
  })

  it('refuses negative amounts unless allowed', async () => {
    const { user, unmount } = render(<Controlled />)
    await user.type(screen.getByRole('textbox', { name: 'Amount' }), '-5')

    expect(screen.getByRole('status')).toHaveTextContent('empty')
    unmount()

    const second = render(<Controlled allowNegative />)
    await second.user.type(screen.getByRole('textbox', { name: 'Amount' }), '-5')
    expect(screen.getByRole('status')).toHaveTextContent('-500')
  })

  it('shows a new value set from the outside', async () => {
    const { user } = render(<Controlled initial={123456} />)
    const input = screen.getByRole('textbox', { name: 'Amount' })
    expect(plain((input as HTMLInputElement).value)).toBe('1.234,56')

    await user.click(screen.getByRole('button', { name: 'Set five' }))

    expect(input).toHaveValue('5,00')
  })

  it('shows the symbol where the locale puts it and announces the currency', () => {
    const { unmount } = render(
      <MoneyInput
        aria-label="Price"
        value={100}
        onChange={vi.fn()}
        currency="USD"
        locale="en-US"
      />,
    )
    const input = screen.getByRole('textbox', { name: 'Price' })

    expect(input).toHaveAccessibleDescription('USD')
    expect(input.previousElementSibling?.previousElementSibling).toHaveTextContent('$')
    expect(input.className).toContain('pl-8')
    unmount()

    render(
      <MoneyInput aria-label="Cijena" value={20} onChange={vi.fn()} currency="EUR" locale="hr" />,
    )

    expect(screen.getByRole('textbox', { name: 'Cijena' }).className).toContain('pr-10')
  })

  it('offers the decimal keypad on phones', () => {
    render(
      <MoneyInput aria-label="Price" value={null} onChange={vi.fn()} currency="EUR" locale="hr" />,
    )
    expect(screen.getByRole('textbox', { name: 'Price' })).toHaveAttribute('inputmode', 'decimal')
  })

  it('keeps the field hint and error in its description', () => {
    render(
      <MoneyField
        label="Amount"
        help="What you paid"
        error="Enter an amount"
        value={null}
        onChange={vi.fn()}
        currency="EUR"
        locale="hr"
      />,
    )
    expect(screen.getByRole('textbox', { name: 'Amount' })).toHaveAccessibleDescription(
      'What you paid Enter an amount EUR',
    )
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Controlled initial={4218} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
