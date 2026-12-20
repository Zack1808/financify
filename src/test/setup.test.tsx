import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

const Greeting = ({ name }: { name: string }) => <p>Hello, {name}</p>

describe('test setup', () => {
  it('runs in a browser-like DOM', () => {
    expect(window.document).toBeDefined()
    expect(navigator.userAgent).toMatch(/jsdom/i)
  })

  it('renders React components and supports jest-dom matchers', () => {
    render(<Greeting name="John" />)
    expect(screen.getByText('Hello, John')).toBeInTheDocument()
  })

  it('cleans up the DOM between tests', () => {
    expect(document.body).toBeEmptyDOMElement()
  })
})
