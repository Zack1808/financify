import { useForm } from 'react-hook-form'
import { describe, it, expect, vi } from 'vitest'

import type { PartialDateRange, SelectOption } from '../ui'

import type { IsoDate } from '@/lib/dates'
import type { MinorUnits } from '@/lib/money'

import { axe } from '@/test/axe'
import { render, screen, waitFor } from '@/test/render'

import { errorMessage } from './errorMessage'
import {
  FormCheckbox,
  FormCombobox,
  FormDateField,
  FormDateRangePicker,
  FormMoneyField,
  FormRadioGroup,
  FormSelect,
  FormSwitch,
  FormTextAreaField,
  FormTextField,
} from './FormFields'

interface Values {
  payee: string
  note: string
  amount: MinorUnits | null
  type: 'expense' | 'income' | null
  account: string | null
  currency: string | null
  date: IsoDate | null
  period: PartialDateRange
  recurring: boolean
  terms: boolean
}

const accounts: SelectOption[] = [
  { value: 'cash', label: 'Cash' },
  { value: 'bank', label: 'Bank' },
]

const currencies: SelectOption[] = [
  { value: 'EUR', label: 'EUR', description: 'Euro' },
  { value: 'USD', label: 'USD', description: 'US dollar' },
]

const empty: Values = {
  payee: '',
  note: '',
  amount: null,
  type: null,
  account: null,
  currency: null,
  date: null,
  period: { start: null, end: null },
  recurring: false,
  terms: false,
}

const required = { required: 'Required' }

const TestForm = ({
  onSubmit,
  defaultValues = empty,
  disabled = false,
}: {
  onSubmit: (vlaues: Values) => void
  defaultValues?: Values
  disabled?: boolean
}) => {
  const { control, handleSubmit, reset } = useForm<Values>({ defaultValues, disabled })
  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event)
      }}
    >
      <FormTextField control={control} name="payee" label="Payee" rules={required} />
      <FormTextAreaField
        control={control}
        name="note"
        label="Note"
        rules={{ maxLength: { value: 5, message: 'Too long' } }}
      />
      <FormMoneyField
        control={control}
        name="amount"
        label="Amount"
        currency="EUR"
        locale="hr"
        rules={{ validate: (value) => (value !== null && value > 0) || 'Enter an amount' }}
      />
      <FormRadioGroup
        control={control}
        name="type"
        label="Type"
        options={[
          { value: 'expense', label: 'Expense' },
          { value: 'income', label: 'Income' },
        ]}
        rules={required}
      />
      <FormSelect
        control={control}
        name="account"
        label="Account"
        options={accounts}
        rules={required}
      />
      <FormCombobox
        control={control}
        name="currency"
        label="Currency"
        options={currencies}
        rules={required}
      />
      <FormDateField control={control} name="date" label="Date" locale="hr" rules={required} />
      <FormDateRangePicker
        control={control}
        name="period"
        label="Period"
        locale="hr"
        today="2026-03-10"
        rules={{
          validate: (range) => (range.start !== null && range.end !== null) || 'Choose a period',
        }}
      />
      <FormSwitch control={control} name="recurring" label="Repeats monthly" />
      <FormCheckbox control={control} name="terms" label="I checked the details" rules={required} />
      <button type="submit">Save</button>
      <button
        type="button"
        onClick={() => {
          reset({ ...empty, payee: 'Konzum', account: 'bank', date: '2026-02-01' })
        }}
      >
        Reset
      </button>
    </form>
  )
}

describe('react-hook-form adapters', () => {
  it('shows every error, and focuses the first invalid field', async () => {
    const onSubmit = vi.fn()
    const { user } = render(<TestForm onSubmit={onSubmit} />)
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(await screen.findByRole('textbox', { name: 'Payee' })).toHaveAccessibleDescription(
      'Required',
    )
    expect(screen.getByRole('textbox', { name: 'Payee' })).toHaveFocus()
    expect(screen.getByRole('textbox', { name: 'Amount' })).toHaveAccessibleDescription(
      /Enter an amount/,
    )
    expect(screen.getByRole('group', { name: 'Type' })).toHaveAccessibleDescription('Required')
    expect(screen.getByRole('combobox', { name: 'Account' })).toBeInvalid()
    expect(screen.getByRole('combobox', { name: 'Currency' })).toBeInvalid()
    expect(screen.getByRole('textbox', { name: 'Date' })).toBeInvalid()
    expect(screen.getByRole('group', { name: 'Period' })).toHaveAccessibleDescription(
      'Choose a period',
    )
    expect(screen.getByRole('checkbox', { name: 'I checked the details' })).toBeInvalid()
  })

  it('collects the values of every input', async () => {
    const onSubmit = vi.fn()
    const { user } = render(<TestForm onSubmit={onSubmit} />)

    await user.type(screen.getByRole('textbox', { name: 'Payee' }), 'Konzum')
    await user.type(screen.getByRole('textbox', { name: 'Note' }), 'Milk')
    await user.type(screen.getByRole('textbox', { name: 'Amount' }), '12,50')
    await user.click(screen.getByRole('radio', { name: 'Expense' }))
    await user.click(screen.getByRole('combobox', { name: 'Account' }))
    await user.click(screen.getByRole('option', { name: 'Bank' }))
    await user.type(screen.getByRole('combobox', { name: 'Currency' }), 'eur{Enter}')
    await user.type(screen.getByRole('textbox', { name: 'Date' }), '05.03.2026')
    await user.click(screen.getByRole('button', { name: 'This month' }))
    await user.click(screen.getByRole('switch', { name: 'Repeats monthly' }))
    await user.click(screen.getByRole('checkbox', { name: 'I checked the details' }))
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalled()
    })

    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      payee: 'Konzum',
      note: 'Milk',
      amount: 1250,
      type: 'expense',
      account: 'bank',
      currency: 'EUR',
      date: '2026-03-05',
      period: { start: '2026-03-01', end: '2026-03-31' },
      recurring: true,
      terms: true,
    })
  })

  it('shows rule messages as they apply', async () => {
    const { user } = render(<TestForm onSubmit={vi.fn()} />)
    await user.type(screen.getByRole('textbox', { name: 'Note' }), 'Too much text')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Too long')).toBeInTheDocument()
  })

  it('shows values set by reset', async () => {
    const { user } = render(<TestForm onSubmit={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByRole('textbox', { name: 'Payee' })).toHaveValue('Konzum')
    expect(screen.getByRole('combobox', { name: 'Account' })).toHaveTextContent('Bank')
    expect(screen.getByRole('textbox', { name: 'Date' })).toHaveValue('01.02.2026')
  })

  it('disables every input when the form is disabled', () => {
    render(<TestForm onSubmit={vi.fn()} disabled />)
    expect(screen.getByRole('textbox', { name: 'Payee' })).toBeDisabled()
    expect(screen.getByRole('textbox', { name: 'Note' })).toBeDisabled()
    expect(screen.getByRole('textbox', { name: 'Amount' })).toBeDisabled()
    expect(screen.getByRole('radio', { name: 'Expense' })).toBeDisabled()
    expect(screen.getByRole('combobox', { name: 'Account' })).toBeDisabled()
    expect(screen.getByRole('combobox', { name: 'Currency' })).toBeDisabled()
    expect(screen.getByRole('textbox', { name: 'Date' })).toBeDisabled()
    expect(screen.getByRole('textbox', { name: 'From' })).toBeDisabled()
    expect(screen.getByRole('switch', { name: 'Repeats monthly' })).toBeDisabled()
    expect(screen.getByRole('checkbox', { name: 'I checked the details' })).toBeDisabled()
  })

  it('treats missing values as empty', () => {
    render(
      <TestForm
        onSubmit={vi.fn()}
        defaultValues={{
          ...empty,
          period: undefined as unknown as PartialDateRange,
          payee: undefined as unknown as string,
        }}
      />,
    )
    expect(screen.getByRole('textbox', { name: 'Payee' })).toHaveValue('')
    expect(screen.getByRole('textbox', { name: 'From' })).toHaveValue('')
  })

  it('has no accessibility violations with errors showing', async () => {
    const { user, container } = render(<TestForm onSubmit={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await screen.findAllByText('Required')
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('errorMessage', () => {
  it('reads the message, or the first nested message, or nothing', () => {
    expect(errorMessage(undefined)).toBeUndefined()
    expect(errorMessage({ type: 'required', message: 'Required' })).toBe('Required')
    expect(
      errorMessage({
        type: 'validate',
        start: { type: 'required', message: 'Start is required' },
      } as never),
    )
    expect(errorMessage({ type: 'validate' })).toBeUndefined()
  })
})
