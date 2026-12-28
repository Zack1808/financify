import { createRef, useState } from 'react'
import { describe, it, expect, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { Checkbox } from './Checkbox'

const Controlled = ({ onValue }: { onValue?: (checked: boolean) => void }) => {
  const [checked, setChecked] = useState<boolean>(false)
  return (
    <Checkbox
      label="Include transfers"
      checked={checked}
      onChange={(event) => {
        setChecked(event.target.checked)
        onValue?.(event.target.checked)
      }}
    />
  )
}

describe('Checkbox', () => {
  it('is a native checkbox named by its label', () => {
    render(<Checkbox label="Include transfers" />)
    const box = screen.getByRole('checkbox', { name: 'Include transfers' })

    expect(box).toHaveAttribute('type', 'checkbox')
    expect(box).not.toBeChecked()
  })

  it('toggles by clicking the label and with Space', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    const box = screen.getByRole('checkbox', { name: 'Include transfers' })

    await user.click(screen.getByText('Include transfers'))
    expect(box).toBeChecked()

    await user.keyboard(' ')
    expect(box).not.toBeChecked()
    expect(onValue).toHaveBeenCalledWith(false)
  })

  it('shows the indeterminate state as mixed', () => {
    const { rerender } = render(<Checkbox label="All accounts" indeterminate readOnly />)
    const box = screen.getByRole('checkbox', { name: 'All accounts' })
    expect(box).toBePartiallyChecked()

    rerender(<Checkbox label="All accounts" readOnly />)
    expect(box).not.toBePartiallyChecked()
  })

  it('reads out the hint and the error, and marks the box invalid', () => {
    render(
      <Checkbox
        label="I accept the terms"
        help="Required to create an account"
        error="Accept the terms to continue"
      />,
    )
    const box = screen.getByRole('checkbox', { name: 'I accept the terms' })

    expect(box).toBeInvalid()
    expect(box).toHaveAccessibleDescription(
      'Required to create an account Accept the terms to continue',
    )
  })

  it('has no description or invalid state without hint or error', () => {
    render(<Checkbox label="Remember me" />)
    const box = screen.getByRole('checkbox', { name: 'Remember me' })

    expect(box).not.toHaveAttribute('aria-describedby')
    expect(box).not.toHaveAttribute('aria-invalid')
  })

  it('keeps a description passed in from outside', () => {
    render(
      <>
        <p id="outside">Applies to every account</p>
        <Checkbox label="Hide balances" aria-describedby="outside" help="Shown as dots" />
      </>,
    )

    expect(screen.getByRole('checkbox', { name: 'Hide balances' })).toHaveAccessibleDescription(
      'Applies to every account Shown as dots',
    )
  })

  it('cannot be toggled when disabled', async () => {
    const onChange = vi.fn()
    const { user } = render(<Checkbox label="Locked" disabled onChange={onChange} />)

    await user.click(screen.getByText('Locked'))
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('checkbox', { name: 'Locked' })).toBeDisabled()
  })

  it('passes the ref through, as an object or a callback', () => {
    const ref = createRef<HTMLInputElement>()
    const { unmount } = render(<Checkbox label="Object ref" ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLInputElement)
    unmount()

    const callback = vi.fn()
    render(<Checkbox label="Callback ref" ref={callback} />)
    expect(callback).toHaveBeenCalledWith(expect.any(HTMLInputElement))
  })

  it('has no accessibility violations in any  state', async () => {
    const { container } = render(
      <>
        <Checkbox label="Plain" />
        <Checkbox label="Checked" defaultChecked />
        <Checkbox label="Mixed" indeterminate readOnly />
        <Checkbox label="With error" error="Required" />
        <Checkbox label="Disabled" disabled />
      </>,
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
