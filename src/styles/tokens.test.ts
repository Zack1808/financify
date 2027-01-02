import { describe, expect, it } from 'vitest'

import tokenCss from './tokens.css?raw'

type Theme = 'light' | 'dark'

const readTokens = (css: string): Record<Theme, Map<string, string>> => {
  const themes = { light: new Map<string, string>(), dark: new Map<string, string>() }
  const pattern = /--fy-([a-z0-9-]+):\s*light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)/g
  for (const [, name = '', light = '', dark = ''] of css.matchAll(pattern)) {
    themes.light.set(name, light)
    themes.dark.set(name, dark)
  }

  return themes
}

const toLinear = (channel: number): number => {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

const luminance = (hex: string): number => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) =>
    toLinear(Number.parseInt(hex.slice(start, start + 2), 16)),
  )
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (a: string, b: string): number => {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (lighter + 0.05) / (darker + 0.05)
}

const tokens = readTokens(tokenCss)

const pairs: [string, string, number][] = [
  ['ink', 'canvas', 4.5],
  ['ink', 'surface', 4.5],
  ['ink', 'surface-sunken', 4.5],
  ['ink-muted', 'canvas', 4.5],
  ['ink-muted', 'surface', 4.5],
  ['ink-muted', 'surface-sunken', 4.5],
  ['primary', 'surface', 4.5],
  ['primary', 'canvas', 4.5],
  ['primary', 'primary-soft', 4.5],
  ['ink', 'primary-soft', 4.5],
  ['on-primary', 'primary', 4.5],
  ['on-primary', 'primary-hover', 4.5],
  ['on-danger', 'danger', 4.5],
  ['on-danger', 'danger-hover', 4.5],
  ['success', 'surface', 4.5],
  ['success', 'success-soft', 4.5],
  ['warning', 'surface', 4.5],
  ['warning', 'warning-soft', 4.5],
  ['danger', 'surface', 4.5],
  ['danger', 'danger-soft', 4.5],
  ['control', 'surface', 3],
  ['control', 'canvas', 3],
  ['focus', 'surface', 3],
  ['focus', 'canvas', 3],
  ['chart-1', 'surface', 3],
  ['ink', 'selected', 4.5],
  ['meter', 'track', 3],
  ['meter', 'surface', 3],
  ['danger', 'track', 3],
  ['primary', 'track', 3],
  ['canvas', 'ink', 4.5],
  ['accent-inverse', 'ink', 4.5],
]

describe('design tokens', () => {
  it('defines every token in both themes', () => {
    expect(tokens.light.size).toBeGreaterThan(20)
    expect([...tokens.dark.keys()]).toEqual([...tokens.light.keys()])
  })

  it('uses the chosen Ink and emerald colours in the light theme', () => {
    expect(Object.fromEntries(tokens.light)).toMatchObject({
      ink: '#0f172a',
      'ink-muted': '#475569',
      canvas: '#f8fafc',
      surface: '#ffffff',
      line: '#edf1f5',
      'line-strong': '#cbd5e1',
      control: '#8291a5',
      primary: '#047857',
      'primary-soft': '#ecfdf5',
      warning: '#b45309',
      danger: '#b91c1c',
    })
  })

  it('switches off the default palette and radii', () => {
    expect(tokenCss).toContain('--color-*: initial;')
    expect(tokenCss).toContain('--radius-*: initial;')
    expect(tokenCss).toContain('--radius-xs: 2px;')
  })

  describe.each(['light', 'dark'] as const)('%s theme contrast', (theme) => {
    it.each(pairs)('%s on %s is at least $s:1', (foreground, background, minimum) => {
      const fg = tokens[theme].get(foreground)
      const bg = tokens[theme].get(background)
      expect(fg, `--fy-${foreground} is missing`).toBeDefined()
      expect(bg, `--fy-${background} is missing`).toBeDefined()
      expect(contrast(fg ?? '', bg ?? '')).toBeGreaterThanOrEqual(minimum)
    })
  })

  it('measures contrast like WCAG does', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrast('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
  })
})
