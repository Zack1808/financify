import { createRef } from 'react'
import { describe, it, expect, vi } from 'vitest'

import { axe } from '@/test/axe'

import { render, screen } from '@/test/render'

import { Field } from '../Field/Field'
import { Input } from '../Input/Input'
import { TextAreaField, TextField } from './TextField'

describe('TextField', () => {
  it('is named by its label', () => {
    render(<TextField label="Name" />)

    expect(screen.getByRole('textbox', { name: 'Name' })).toBeInTheDocument()
  })

  it('reads out the hint with the input', () => {
    render(<TextField label="IBAN" help="Starts with two letters, for example HR12" />)

    expect(screen.getByRole('textbox', { name: 'IBAN' })).toHaveAccessibleDescription(
      'Starts with two letters, for example HR12',
    )
  })

  it('marks the input invalid and reads out the error after the hint', () => {
    render(
      <TextField
        label="Email"
        help="We send the sign-in link here"
        error="Enter a valid email address"
      />,
    )
    const input = screen.getByRole('textbox', { name: 'Email' })

    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription(
      'We send the sign-in link here Enter a valid email address',
    )
  })

  it('has no description or invalid state without hint or error', () => {
    render(<TextField label="Note" />)
    const input = screen.getByRole('textbox', { name: 'Note' })

    expect(input).not.toHaveAttribute('aria-describedby')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('marks required inputs for assistive technology and the browser', () => {
    render(<TextField label="Name" required />)
    const input = screen.getByRole('textbox', { name: 'Name' })

    expect(input).toBeRequired()
    expect(input).toHaveAttribute('aria-required', 'true')
  })

  it('shows a translateable optional marker as part of the label', () => {
    render(<TextField label="Note" optional optionalText="nije obavezno" />)
    expect(screen.getByRole('textbox', { name: 'Note (nije obavezno)' })).toBeInTheDocument()
  })

  it('passes input props and the ref through', async () => {
    const ref = createRef<HTMLInputElement>()
    const onChange = vi.fn()
    const { user } = render(
      <TextField
        label="Name"
        ref={ref}
        autoComplete="name"
        placeholder="Ana"
        onChange={onChange}
      />,
    )
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'John')

    expect(ref.current).toHaveAttribute('autocomplete', 'name')
    expect(ref.current).toHaveValue('John')
    expect(onChange).toHaveBeenCalledTimes(4)
  })

  it('keeps an id that is given', () => {
    render(<TextField label="Name" id="profile-name" />)
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('id', 'profile-name')
  })

  it('ahs no accessiblity violations with hint and error', async () => {
    const { container } = render(
      <TextField
        label="Email"
        help="Used to sign in"
        error="Enter a valid email address"
        required
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('TextAreaField', () => {
  it('is a labelled multi-line input', async () => {
    const { user } = render(<TextAreaField label="Note" help="Only you can see this" />)
    const textarea = screen.getByRole('textbox', { name: 'Note' })

    await user.type(textarea, 'Line one{Enter}Line two')

    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea).toHaveValue('Line one\nLine two')
    expect(textarea).toHaveAccessibleDescription('Only you can see this')
  })
})

describe('Field', () => {
  it('wires any control to its label, hint and error', async () => {
    const { container } = render(
      <Field label="Amount" help="In euros" error="Enter an amount">
        {(control) => <Input inputMode="decimal" {...control} />}
      </Field>,
    )

    const input = screen.getByRole('textbox', { name: 'Amount' })
    expect(input).toHaveAccessibleDescription('In euros Enter an amount')
    expect(await axe(container)).toHaveNoViolations()
  })
})
