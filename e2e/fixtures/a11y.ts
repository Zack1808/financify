import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

/** WCAG 2.2 A and AA, the level Financify targets. */
const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

export interface A11yOptions {
  /** CSS selectors to leave out, such as third-party widgets we cannot fix. */
  exclude?: string[]
}

/**
 * Runs axe-core on the page as it is now and fails the test on any
 * violation. Every end-to-end spec calls this on each screen it visits, and
 * again after opening dialogs or menus.
 */
export const expectNoA11yViolations = async (page: Page, { exclude = [] }: A11yOptions = {}) => {
  let builder = new AxeBuilder({ page }).withTags(wcagTags)
  for (const selector of exclude) {
    builder = builder.exclude(selector)
  }

  const { violations } = await builder.analyze()
  const summary = violations
    .map(
      (violation) =>
        `${violation.id} (${violation.impact ?? 'unknown'}): ${violation.help}\n` +
        violation.nodes.map((node) => `  - ${node.target.join(' ')}`).join('\n'),
    )
    .join('\n')

  expect(violations, `Accessibility violations:\n${summary}`).toEqual([])
}
