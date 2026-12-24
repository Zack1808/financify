import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { describe, it, expect } from 'vitest'

import { createTestQueryClient, render, screen } from './render'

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

  it('provides a fresh query client to every test', async () => {
    const Currency = () => {
      const { data } = useQuery({ queryKey: ['currency'], queryFn: () => Promise.resolve('EUR') })
      return <p>{data ?? 'Loading'}</p>
    }

    const { queryClient } = render(<Currency />)
    expect(await screen.findByText('EUR')).toBeInTheDocument()
    expect(queryClient.getQueryData(['currency'])).toBe('EUR')
  })

  it('does not retry failed queries, so failures show at once', async () => {
    let calls = 0
    const Failing = () => {
      const { isError } = useQuery({
        queryKey: ['failing'],
        queryFn: () => {
          calls += 1
          return Promise.reject(new Error('offline'))
        },
      })

      return <p>{isError ? 'Failed' : 'Loading'}</p>
    }

    render(<Failing />)

    expect(await screen.findByText('Failed')).toBeInTheDocument()
    expect(calls).toBe(1)
  })

  it('accepts a query client prepared by the test', () => {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(['currency'], 'HRK')
    const Cached = () => (
      <p>{useQuery({ queryKey: ['currency'], enabled: false }).data as string}</p>
    )

    render(<Cached />, { queryClient })
    expect(screen.getByText('HRK')).toBeInTheDocument()
  })
})
