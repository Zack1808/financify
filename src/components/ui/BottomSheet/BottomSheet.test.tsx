import { useState } from 'react'
import { describe, it, expect } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { BottomSheet } from './BottomSheet'

const Harness = () => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true)
        }}
      >
        Add
      </button>
      <BottomSheet open={open} onOpenChange={setOpen} title="Add" description="Choose what to add.">
        <button type="button">Transaction</button>
      </BottomSheet>
    </>
  )
}

describe('BottomSheet', () => {
  it('opens at the bottom of the screen with a handle', async () => {
    const { user } = render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Add' }))
    const sheet = screen.getByRole('dialog', { name: 'Add' })
    expect(sheet).toHaveAttribute('data-placement', 'bottom')
    expect(sheet).toHaveClass('mb-0', 'w-full')
    expect(sheet.querySelector('[aria-hidden="true"].rounded-full')).not.toBeNull()
  })

  it('closes on a backdrop click', async () => {
    const { user } = render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Add' }))
    await user.click(screen.getByRole('dialog'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { user, container } = render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Add' }))
    expect(await axe(container)).toHaveNoViolations()
  })
})
