import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { Switch } from './Switch'

const Controlled = ({ onValue }: { onValue?: (checked: boolean) => void }) => {
  const [checked, setChecked] = useState<boolean>(false)
  return (
    <Switch
      label="Hide balance"
      help="Amounts are shown as dots"
      checked={checked}
      onChange={(next) => {
        setChecked(next)
        onValue?.(next)
      }}
    />
  )
}

describe('Switch', () => {
  it('is a switch named by its label and described by its hint', () => {
    render(<Controlled />)
    const control = screen.getByRole('switch', { name: 'Hide balance' })

    expect(control).not.toBeChecked()
    expect(control).toHaveAccessibleDescription('Amounts are shown as dots')
  })

  it('toggles on click, on the label, and with Space and Enter', async () => {
    const onValue = vi.fn()
    const { user } = render(<Controlled onValue={onValue} />)
    const control = screen.getByRole('switch', { name: 'Hide balance' })

    await user.click(control)
    expect(control).toBeChecked()

    await user.click(screen.getByText('Hide balance'))
    expect(control).not.toBeChecked()

    await user.keyboard(' ')
    expect(control).toBeChecked()
    await user.keyboard('{Enter}')
    expect(control).not.toBeChecked()
    expect(onValue.mock.calls).toEqual([[true], [false], [true], [false]])
  })

  it('lets an onClick handler cancel the toggle', async () => {
    const onChange = vi.fn()
    const { user } = render(
      <Switch
        label="Locked"
        checked={false}
        onChange={onChange}
        onClick={(event) => {
          event.preventDefault()
        }}
      />,
    )

    await user.click(screen.getByRole('switch', { name: 'Locked' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('does nothing when disabled', async () => {
    const onChange = vi.fn()
    const { user } = render(<Switch label="Off" checked={false} onChange={onChange} disabled />)
    await user.click(screen.getByRole('switch', { name: 'Off' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('keeps a description passed in from outside', () => {
    render(
      <>
        <p id="outside">Only on this device</p>
        <Switch label="Compact" checked onChange={vi.fn()} aria-describedby="outside" />
      </>,
    )
    expect(screen.getByRole('switch', { name: 'Compact' })).toHaveAccessibleDescription(
      'Only on this device',
    )
  })

  it('has no accessibility violations, on or off', async () => {
    const { container } = render(
      <>
        <Switch label="On" checked onChange={vi.fn()} />
        <Switch label="Off" checked={false} onChange={vi.fn()} />
      </>,
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
