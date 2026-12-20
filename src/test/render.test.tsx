import { useState } from 'react'
import { describe, it, expect } from 'vitest'

import { render, screen } from './render'

const Counter = () => {
  const [count, setCount] = useState(0)

  return (
    <button
      type="button"
      onClick={() => {
        setCount((value) => value + 1)
      }}
    >
      Clicked {count} times
    </button>
  )
}

const NameField = () => (
  <label>
    Name
    <input type="text" />
  </label>
)

describe('render', () => {
  it('renders the component into the document', () => {
    render(<p>Financify</p>)

    expect(screen.getByText('Financify')).toBeInTheDocument()
  })

  it('returns a user-event instance that clicks', async () => {
    const { user } = render(<Counter />)

    await user.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toHaveTextContent('Clicked 1 times')
  })

  it('returns a user-event instance that types and tabs', async () => {
    const { user } = render(
      <>
        <NameField />
        <Counter />
      </>,
    )

    await user.type(screen.getByLabelText('Name'), 'John')
    expect(screen.getByLabelText('Name')).toHaveValue('John')

    await user.tab()
    expect(screen.getByRole('button')).toHaveFocus()
  })

  it('passes render options through to the Testing Library', () => {
    const container = document.createElement('section')
    document.body.append(container)
    render(<p>Inside</p>, { container })
    expect(container).toHaveTextContent('Inside')
  })
})
