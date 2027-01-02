import { useState } from 'react'
import { describe, it, expect } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { Drawer, type DrawerProps } from './Drawer'

const Harness = (props: Partial<DrawerProps>) => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true)
        }}
      >
        Filters
      </button>
      <Drawer open={open} onOpenChange={setOpen} title="Filter transaction" {...props}>
        <label>
          Search <input />
        </label>
      </Drawer>
    </>
  )
}

describe('Drawer', () => {
  it('opens as a modal panel on the right by default', async () => {
    const { user } = render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const drawer = screen.getByRole('dialog', { name: 'Filter transaction' })
    expect(drawer).toHaveAttribute('data-placement', 'right')
    expect(drawer).toHaveClass('h-dvh', 'mr-0')
  })

  it('can open from the left', async () => {
    const { user } = render(<Harness side="left" />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    expect(screen.getByRole('dialog')).toHaveAttribute('data-placement', 'left')
    expect(screen.getByRole('dialog')).toHaveClass('ml-0')
  })

  it('closes on Escape and gives focus back', async () => {
    const { user } = render(<Harness />)
    const trigger = screen.getByRole('button', { name: 'Filters' })
    await user.click(trigger)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('ahs no accessibility violations', async () => {
    const { user, container } = render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    expect(await axe(container)).toHaveNoViolations()
  })
})
