const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const escapeHandlers = new WeakMap<HTMLDialogElement, (event: KeyboardEvent) => void>()

const focusFirst = (dialog: HTMLDialogElement) => {
  const target =
    dialog.querySelector<HTMLElement>('[autofocus]') ?? dialog.querySelector<HTMLElement>(FOCUSABLE)
  target?.focus()
}

export const installDialogPolyfill = () => {
  if (typeof HTMLDialogElement === 'undefined') return
  if (typeof HTMLDialogElement.prototype.showModal === 'function') return

  Object.defineProperties(HTMLDialogElement.prototype, {
    show: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.setAttribute('open', '')
      },
    },
    showModal: {
      configurable: true,
      value(this: HTMLDialogElement) {
        if (this.open) return
        this.setAttribute('open', '')
        this.dataset.modal = ''
        const handleKeyDown = (event: KeyboardEvent) => {
          if (event.key !== 'Escape' || event.defaultPrevented) return
          const cancel = new Event('cancel', { cancelable: true })
          if (this.dispatchEvent(cancel)) this.close()
        }
        escapeHandlers.set(this, handleKeyDown)
        this.addEventListener('keydown', handleKeyDown)
        focusFirst(this)
      },
    },
    close: {
      configurable: true,
      value(this: HTMLDialogElement, returnValue?: string) {
        if (!this.open) return
        if (returnValue !== undefined) this.returnValue = returnValue
        this.removeAttribute('open')
        delete this.dataset.modal
        const handleKeyDown = escapeHandlers.get(this)
        if (handleKeyDown) this.removeEventListener('keydown', handleKeyDown)
        this.dispatchEvent(new Event('close'))
      },
    },
  })
}
