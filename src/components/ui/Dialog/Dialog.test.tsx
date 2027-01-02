import { useRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { Button } from '../Button/Button'
import { Dialog, type DialogProps } from './Dialog'

const Harness = ({
  onChange,
  withInitialFocus = false,
  ...props
}: Partial<DialogProps> & { onChange?: (open: boolean) => void; withInitialFocus?: boolean }) => {
  const [open, setOpen] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const change = (next: boolean) => {
    setOpen(next)
    onChange?.(next)
  }
  return (
    <>
      <button
        type="button"
        onClick={() => {
          change(true)
        }}
      >
        Archive account
      </button>
      <Dialog
        open={open}
        onOpenChange={change}
        title="Archive account?"
        description="Archived accounts stay in reports but leave the account list."
        initialFocusRef={withInitialFocus ? nameRef : undefined}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                change(false)
              }}
            >
              Cancel
            </Button>
            <Button>Archive</Button>
          </>
        }
        {...props}
      >
        <label>
          Reason <input ref={nameRef} />
        </label>
      </Dialog>
    </>
  )
}

const openDialog = async (props: Parameters<typeof Harness>[0] = {}) => {
  const view = render(<Harness {...props} />)
  await view.user.click(screen.getByRole('button', { name: 'Archive account' }))
  return view
}

describe('Dialog', () => {
  it('renders nothing visible while closed', () => {
    render(<Harness />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens as a modal labelled by its title and description', async () => {
    await openDialog()
    const dialog = screen.getByRole('dialog', { name: 'Archive account?' })
    expect(dialog).toHaveAttribute('open')
    expect(dialog).toHaveAccessibleDescription(/stay in reports/)
    expect(dialog.tagName).toBe('DIALOG')
  })

  it('moves focus into the dialog, to the first control by default', async () => {
    await openDialog()
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
  })

  it('focuses the element given as initial focus', async () => {
    await openDialog({ withInitialFocus: true })
    expect(screen.getByRole('textbox', { name: 'Reason' })).toHaveFocus()
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    const onChange = vi.fn()
    const { user } = await openDialog({ onChange })
    await user.keyboard('{Escape}')
    expect(onChange).toHaveBeenLastCalledWith(false)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Archive account' })).toHaveFocus()
  })

  it('closes from the close button and from footer actions', async () => {
    const { user } = await openDialog()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Archive account' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes on a backdrop click but not on a click inside', async () => {
    const { user } = await openDialog()
    await user.click(screen.getByRole('textbox', { name: 'Reason' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.click(screen.getByRole('dialog'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('can ignore backdrop clicks', async () => {
    const { user } = await openDialog({ closeOnBackdropClick: false })
    await user.click(screen.getByRole('dialog'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('locks page scroll while open', async () => {
    const { user } = await openDialog()
    expect(document.documentElement.style.overflow).toBe('hidden')
    await user.keyboard('{Escape}')
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('closes when the dialog closes itself, such as a form with method dialog', async () => {
    const onChange = vi.fn()
    await openDialog({ onChange })
    const dialog = screen.getByRole<HTMLDialogElement>('dialog')
    dialog.close()
    expect(onChange).toHaveBeenLastCalledWith(false)
  })

  it('is centred by default and becomes a bottom sheet on phones', async () => {
    await openDialog()
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('data-placement', 'center')
    expect(dialog).toHaveClass('m-auto', 'max-sm:mb-0', 'sm:max-w-lg')
  })

  it('uses a custom close label', async () => {
    await openDialog({ closeLabel: 'Schließen' })
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
  })

  it('has no accessibility violations when open', async () => {
    const { baseElement } = await openDialog()
    expect(await axe(baseElement)).toHaveNoViolations()
  })
})
