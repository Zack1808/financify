import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { Button } from './Button'
import { buttonStyles } from './buttonStyles'

describe('Button', () => {
  it('renders a button that never submits a form by accident', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button')
  })

  it('can be the submit button of a form', async () => {
    const onSubmit = vi.fn()
    const { user } = render(
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit()
        }}
      >
        <Button type="submit">Send</Button>
      </form>,
    )

    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSubmit).toHaveBeenCalled()
  })

  it('calls onClick when clicked or pressed with the keyboard', async () => {
    const onClick = vi.fn()
    const { user } = render(<Button onClick={onClick}>Add</Button>)

    await user.tab()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(onClick).toHaveBeenCalledTimes(3)
  })

  it('does nothing when disabled', async () => {
    const onClick = vi.fn()
    const { user } = render(
      <Button onClick={onClick} disabled>
        Add
      </Button>,
    )
    await user.click(screen.getByRole('button', { name: 'Add' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('ignores clicks while loading but stays focusable and says it is busy', async () => {
    const onClick = vi.fn()
    const { user } = render(
      <Button loading onClick={onClick}>
        Saving
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Saving' })

    await user.tab()
    expect(button).toHaveFocus()

    await user.keyboard('{Enter}')
    await user.click(button)

    expect(onClick).not.toHaveBeenCalled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toHaveAttribute('aria-disabled', 'true')
  })

  it('shows icons next to the label without adding them to its name', () => {
    render(
      <Button
        iconStart={<svg aria-hidden="true" data-testid="start" />}
        iconEnd={<svg aria-hidden="true" />}
      >
        Export
      </Button>,
    )

    expect(screen.getByRole('button', { name: 'Export' })).toContainElement(
      screen.getByTestId('start'),
    )
  })

  it('passes the ref to the button element', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Button ref={ref}>Save</Button>)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })

  it.each(['primary', 'secondary', 'ghost', 'danger'] as const)(
    'has no accessibility violations as %s',
    async (variant) => {
      const { container } = render(<Button variant={variant}>Save</Button>)
      expect(await axe(container)).toHaveNoViolations()
    },
  )
})

describe('buttonStyles', () => {
  it('uses the 2px radius and a visible focus ring', () => {
    expect(buttonStyles()).toContain('rounded-xs')
    expect(buttonStyles()).toContain('focus-visible:focus-ring')
  })

  it('applies variant, size and width', () => {
    const classes = buttonStyles({ variant: 'danger', size: 'lg', fullWidth: true })
    expect(classes).toContain('bg-danger')
    expect(classes).toContain('h-12')
    expect(classes).toContain('w-full')
  })

  it('lets a className override the defaults', () => {
    expect(buttonStyles({ className: 'px-8' })).toContain('px-8')
    expect(buttonStyles({ className: 'px-8' })).not.toContain('px-4')
  })
})
