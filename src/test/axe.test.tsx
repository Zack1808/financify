import { describe, it, expect } from 'vitest'

import { axe } from './axe'
import { render } from './render'

describe('axe matchers', () => {
  it('passes an accessible component', async () => {
    const { container } = render(
      <form>
        <label htmlFor="amount">Amount</label>
        <input type="number" id="amount" />
        <button type="submit">Save</button>
      </form>,
    )

    expect(await axe(container)).toHaveNoViolations()
  })

  it('fails a component with violations and names the rule', async () => {
    const { container } = render(
      <div>
        {/* eslint-disable-next-line jsx-a11y-x/alt-text -- deliberately broken markup */}
        <img src="chart.png" />
        <button type="button" />
      </div>,
    )

    const results = await axe(container)

    expect(() => {
      expect(results).toHaveNoViolations()
    }).toThrow(/image-alt[\s\S]*button-name|button-name[\s\S]*image-alt/)
  })

  it('checks a component outside a landmark without a region violation', async () => {
    const { container } = render(<p>Loose text</p>)
    expect(await axe(container)).toHaveNoViolations()
  })
})
