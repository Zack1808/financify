import { describe, it, expect } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { Button } from './Button'
import { Container, Grid, PageHeader, Stack } from './layout'

describe('Container', () => {
  it('centers content at the chosen width and can be a landmark', () => {
    render(
      <Container as="main" size="narrow">
        Content
      </Container>,
    )

    const main = screen.getByRole('main')
    expect(main).toHaveClass('mx-auto', 'max-w-xl')
  })

  it('uses the default width', () => {
    render(<Container data-testid="container" />)
    expect(screen.getByTestId('container')).toHaveClass('max-w-5xl')
  })
})

describe('Stack', () => {
  it('stacks children in a column with a 16px gap by default', () => {
    render(<Stack data-testid="stack" />)
    expect(screen.getByTestId('stack')).toHaveClass('flex', 'flex-col', 'gap-4')
  })

  it('lines children up in the wrapping row', () => {
    render(
      <Stack data-testid="stack" direction="row" gap={2} align="center" justify="between" wrap />,
    )
    expect(screen.getByTestId('stack')).toHaveClass(
      'flex-row',
      'gap-2',
      'items-center',
      'justify-between',
      'flex-wrap',
    )
  })

  it('renders as a list when asked', () => {
    render(
      <Stack as="ul">
        <li>One</li>
      </Stack>,
    )

    expect(screen.getByRole('list')).toHaveClass('flex-col')
  })
})

describe('Grid', () => {
  it('is one column on phones, two from md and three from lg by default', () => {
    render(<Grid data-testid="grid" />)

    expect(screen.getByTestId('grid')).toHaveClass(
      'grid-cols-1',
      'md:grid-cols-2',
      'lg:grid-cols-3',
    )
  })

  it('takes columns per screen size', () => {
    render(<Grid data-testid="grid" columns={{ base: 2, lg: 4 }} gap={6} />)

    const grid = screen.getByTestId('grid')

    expect(grid).toHaveClass('grid-cols-2', 'lg:grid-cols-4', 'gap-6')
    expect(grid).not.toHaveClass('md:grid-cols-2')
  })
})

describe('PageHeader', () => {
  it('shows one h1, the description and the actions', () => {
    render(
      <PageHeader
        title="Budgets"
        description="Plan what each month's income is for."
        actions={<Button>New Budget</Button>}
      />,
    )

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Budgets' })).toBeInTheDocument()
    expect(screen.getByText("Plan what each month's income is for.")).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New Budget' })).toBeInTheDocument()
  })

  it('leaves out what is not given', () => {
    const { container } = render(<PageHeader title="Goals" />)
    expect(container.querySelectorAll('p')).toHaveLength(0)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <Container as="main">
        <PageHeader
          title="Reports"
          description="Where your money went."
          actions={<Button>Export</Button>}
        />
        <Grid>
          <section aria-label="Income">Income</section>
          <section aria-label="Spending">Spending</section>
        </Grid>
      </Container>,
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
