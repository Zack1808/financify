import { useState } from 'react'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { Button } from '../ui/Button/Button'
import { EmptyState, ErrorBoundary, Skeleton, SkeletonText, Spinner } from './feedback'

describe('Spinner', () => {
  it('is announced as a status with its label', () => {
    render(<Spinner label="Loading transactions" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading transactions')
  })

  it('stops spinning for reduced motion', () => {
    const { container } = render(<Spinner size="lg" />)
    expect(container.querySelector('svg')).toHaveClass(
      'animate-spin',
      'motion-reduce:animate-none',
      'size-10',
    )
  })
})

describe('Skeleton', () => {
  it('is hidden from screen readers and takes its shape from className', () => {
    const { container } = render(<Skeleton className="h-24 w-full" />)
    const skeleton = container.firstElementChild

    expect(skeleton).toHaveAttribute('aria-hidden', 'true')
    expect(skeleton).toHaveClass('h-24', 'w-full', 'rounded-xs')
  })

  it('draws lines of text with a shorter last line', () => {
    const { container } = render(<SkeletonText lines={4} />)
    const lines = container.querySelectorAll('[aria-hidden="true"] > div')

    expect(lines).toHaveLength(4)
    expect(lines[3]).toHaveClass('w-2/3')
    expect(lines[0]).toHaveClass('w-full')
  })
})

describe('EmptyState', () => {
  it('shows a heading, description and the next step', () => {
    render(
      <EmptyState
        title="No transactions yet"
        description="Add your first one to see where your money goes."
        action={<Button>Add transaction</Button>}
        icon={<svg data-testid="icon" />}
      />,
    )
    expect(
      screen.getByRole('heading', { level: 2, name: 'No transactions yet' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add transaction' })).toBeInTheDocument()
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true')
  })

  it('fits into the page outline with a chosen heading level', async () => {
    const { container } = render(<EmptyState title="No goals" headingLevel={3} />)
    expect(screen.getByRole('heading', { level: 3, name: 'No goals' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  const Bomb = ({ explode }: { explode: boolean }) => {
    if (explode) throw new Error('Budget total is not a number')
    return <p>Budgets loaded</p>
  }

  it('shows its children when nothing goes wrong', () => {
    render(
      <ErrorBoundary>
        <Bomb explode={false} />
      </ErrorBoundary>,
    )
    expect(screen.getByText('Budgets loaded')).toBeInTheDocument()
  })

  it('replaces a crashed part with an alert, details folded away, and reports the error', async () => {
    const onError = vi.fn()
    const { container } = render(
      <ErrorBoundary onError={onError}>
        <Bomb explode />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.getByText('Budget total is not a number').closest('details')).not.toHaveAttribute(
      'open',
    )
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Budget total is not a number' }),
      expect.anything(),
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('tries again when the user asks', async () => {
    const Harness = () => {
      const [explode, setExplode] = useState(true)
      return (
        <ErrorBoundary
          fallback={({ reset }) => (
            <Button
              onClick={() => {
                setExplode(false)
                reset()
              }}
            >
              Retry
            </Button>
          )}
        >
          <Bomb explode={explode} />
        </ErrorBoundary>
      )
    }
    const { user } = render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(screen.getByText('Budgets loaded')).toBeInTheDocument()
  })

  it('resets when a reset key changes, for example after navigating', () => {
    const { rerender } = render(
      <ErrorBoundary resetKeys={['/app/budgets']}>
        <Bomb explode />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()

    rerender(
      <ErrorBoundary resetKeys={['/app/goals']}>
        <Bomb explode={false} />
      </ErrorBoundary>,
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByText('Budgets loaded')).toBeInTheDocument()
  })

  it('turns a thrown non-error into an error', () => {
    const ThrowsString = () => {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- testing that case
      throw 'plain text'
    }
    render(
      <ErrorBoundary>
        <ThrowsString />
      </ErrorBoundary>,
    )
    expect(screen.getByText('plain text')).toBeInTheDocument()
  })
})
