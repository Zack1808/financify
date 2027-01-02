import { describe, it, expect, vi } from 'vitest'

import { installDialogPolyfill } from './dialog'

const makeDialog = () => {
  const dialog = document.createElement('dialog')
  const text = document.createElement('p')
  text.textContent = 'Text'
  const first = document.createElement('button')
  first.textContent = 'First'
  const second = document.createElement('button')
  second.textContent = 'Second'
  dialog.append(text, first, second)
  document.body.append(dialog)
  return dialog
}

describe('dialog polyfill for jsdom', () => {
  it('is installed by the test setup and can be installed twice', () => {
    installDialogPolyfill()

    expect(typeof HTMLDialogElement.prototype.showModal).toBe('function')
  })

  it('opens as a modal and focuses the first control', () => {
    const dialog = makeDialog()
    dialog.showModal()

    expect(dialog.open).toBe(true)
    expect(dialog.dataset.modal).toBe('')
    expect(document.activeElement).toBe(dialog.querySelector('button'))
    dialog.remove()
  })

  it('fires cancel and close on Escape unless cancel is prevented', () => {
    const dialog = makeDialog()
    const onClose = vi.fn()
    dialog.addEventListener('close', onClose)
    dialog.showModal()

    const prevent = (event: Event) => {
      event.preventDefault()
    }
    dialog.addEventListener('cancel', prevent)
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(dialog.open).toBe(true)

    dialog.removeEventListener('cancel', prevent)
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(dialog.open).toBe(false)
    expect(onClose).toHaveBeenCalledTimes(1)
    dialog.remove()
  })

  it('show opens withot modal state and close keeps the return value', () => {
    const dialog = makeDialog()
    dialog.show()
    expect(dialog.open).toBe(true)
    expect(dialog.dataset.modal).toBeUndefined()
    dialog.close('done')
    expect(dialog.returnValue).toBe('done')
    dialog.close()
    expect(dialog.open).toBe(false)
    dialog.remove()
  })
})
