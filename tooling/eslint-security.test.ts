// @vitest-environment node
import { Linter } from 'eslint'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import { describe, expect, it } from 'vitest'
import { securityRules } from './eslint-security.js'

const linter = new Linter({ configType: 'flat' })

const lint = (code: string): string[] =>
  linter
    .verify(
      code,
      [
        {
          files: ['**/*.tsx'],
          languageOptions: {
            globals: globals.browser,
            parser: tseslint.parser,
            parserOptions: { ecmaFeatures: { jsx: true } },
          },
          rules: securityRules,
        },
      ],
      'example.tsx',
    )
    .map((message) => message.ruleId ?? message.message)

describe('security lint rules', () => {
  it.each([
    ['eval', 'eval(input)', 'no-eval'],
    ['new Function', 'new Function(input)', 'no-new-func'],
    ['a string timer', "setTimeout('run()', 10)", 'no-implied-eval'],
    ['a javascript: URL', "const link = 'javascript:void(0)'", 'no-script-url'],
    [
      'dangerouslySetInnerHTML',
      'const el = <div dangerouslySetInnerHTML={{ __html: input }} />',
      'no-restricted-syntax',
    ],
    ['innerHTML', 'element.innerHTML = input', 'no-restricted-syntax'],
    [
      'insertAdjacentHTML',
      "element.insertAdjacentHTML('beforeend', input)",
      'no-restricted-syntax',
    ],
    ['a template in .or()', 'query.or(`name.ilike.%${search}%`)', 'no-restricted-syntax'],
    [
      'a template in .filter()',
      "query.filter('name', 'ilike', `%${search}%`)",
      'no-restricted-syntax',
    ],
    ['a concatenation in .or()', "query.or('name.eq.' + search)", 'no-restricted-syntax'],
  ])('reports %s', (_name, code, rule) => {
    expect(lint(code)).toContain(rule)
  })

  it.each([
    ['plain text children', 'const el = <p>{input}</p>'],
    ['textContent', 'element.textContent = input'],
    ['a fixed .or() filter', "query.or('archived.is.null,archived.eq.false')"],
    ['a value passed separately', "query.ilike('name', search)"],
    ['an array filter', 'items.filter((item) => item.name === `${first} ${last}`)'],
  ])('allows %s', (_name, code) => {
    expect(lint(code)).toEqual([])
  })
})
