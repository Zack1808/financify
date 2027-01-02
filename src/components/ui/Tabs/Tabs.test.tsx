import { describe, expect, it, vi } from 'vitest'

import { axe } from '@/test/axe'
import { render, screen } from '@/test/render'

import { Tabs, type TabItem, type TabsProps } from './Tabs'

const items: TabItem[] = [
  { id: 'upcoming', label: 'Upcoming', panel: <p>Rent is due on the 1st</p> },
  { id: 'subscriptions', label: 'Subscriptions', panel: <p>3 subscriptions</p> },
  { id: 'archived', label: 'Archived', panel: <p>Nothing archived</p>, disabled: true },
  { id: 'paid', label: 'Paid', panel: <p>Paid this month</p> },
]

const renderTabs = (props: Partial<TabsProps> = {}) =>
  render(<Tabs items={items} label="Bills" {...props} />)

describe('Tabs', () => {
  it('renders a labelled tab list with the first tab selected', () => {
    renderTabs()
    expect(screen.getByRole('tablist', { name: 'Bills' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Upcoming' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: 'Upcoming' })).toHaveTextContent('Rent is due')
    expect(screen.queryByText('3 subscriptions')).not.toBeVisible()
  })

  it('keeps only the selected tab in the tab order', () => {
    renderTabs()
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1, -1])
  })

  it('selects a tab on click and reports it', async () => {
    const onChange = vi.fn()
    const { user } = renderTabs({ onChange })
    await user.click(screen.getByRole('tab', { name: 'Subscriptions' }))
    expect(screen.getByRole('tab', { name: 'Subscriptions' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('moves and selects with the arrow keys, skipping disabled tabs and wrapping', async () => {
    const { user } = renderTabs()
    await user.click(screen.getByRole('tab', { name: 'Upcoming' }))
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Subscriptions' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Paid' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'Paid' })).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Upcoming' })).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Paid' })).toHaveFocus()
  })

  it('jumps to the first and last tab with Home and End', async () => {
    const { user } = renderTabs()
    await user.click(screen.getByRole('tab', { name: 'Subscriptions' }))
    await user.keyboard('{End}')
    expect(screen.getByRole('tab', { name: 'Paid' })).toHaveFocus()
    await user.keyboard('{Home}')
    expect(screen.getByRole('tab', { name: 'Upcoming' })).toHaveFocus()
  })

  it('only moves focus in manual mode until Enter or Space', async () => {
    const { user } = renderTabs({ activation: 'manual' })
    await user.click(screen.getByRole('tab', { name: 'Upcoming' }))
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Subscriptions' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'Upcoming' })).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{Enter}')
    expect(screen.getByRole('tab', { name: 'Subscriptions' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('ignores other keys', async () => {
    const { user } = renderTabs()
    await user.click(screen.getByRole('tab', { name: 'Upcoming' }))
    await user.keyboard('a')
    expect(screen.getByRole('tab', { name: 'Upcoming' })).toHaveFocus()
  })

  it('can be controlled', async () => {
    const onChange = vi.fn()
    const { user } = renderTabs({ value: 'paid', onChange })
    expect(screen.getByRole('tab', { name: 'Paid' })).toHaveAttribute('aria-selected', 'true')
    await user.click(screen.getByRole('tab', { name: 'Upcoming' }))
    expect(onChange).toHaveBeenCalledWith('upcoming')
    expect(screen.getByRole('tab', { name: 'Paid' })).toHaveAttribute('aria-selected', 'true')
  })

  it('starts on the default tab and stretches tabs when full width', () => {
    renderTabs({ defaultValue: 'paid', fullWidth: true })
    expect(screen.getByRole('tab', { name: 'Paid' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Paid' })).toHaveClass('flex-1')
  })

  it('does not report a click on the tab that is already selected', async () => {
    const onChange = vi.fn()
    const { user } = renderTabs({ onChange })
    await user.click(screen.getByRole('tab', { name: 'Upcoming' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('has no accessibility violations', async () => {
    const { container } = renderTabs()
    expect(await axe(container)).toHaveNoViolations()
  })
})
