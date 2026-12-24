import js from '@eslint/js'
import boundaries from 'eslint-plugin-boundaries'
import prettier from 'eslint-config-prettier'
import jsxA11y from 'eslint-plugin-jsx-a11y-x'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

import { securityRules } from './tooling/eslint-security.js'

const shared = ['component', 'hook', 'lib', 'config', 'static']

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'src/types/database.types.ts']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      jsxA11y.configs.strict,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      'func-style': ['error', 'expression'],
      'prefer-arrow-callback': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-non-null-assertion': 'off',
      ...securityRules,
      'no-implied-eval': 'off',
      '@typescript-eslint/no-implied-eval': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'import/resolver': {
        typescript: { project: './tsconfig.app.json' },
      },
      'boundaries/elements': [
        { type: 'entry', pattern: 'src/entries/*', capture: ['entry'] },
        { type: 'app', pattern: 'src/app' },
        { type: 'marketing', pattern: 'src/marketing' },
        { type: 'feature', pattern: 'src/features/*', capture: ['feature'] },
        { type: 'component', pattern: 'src/components' },
        { type: 'hook', pattern: 'src/hooks' },
        { type: 'lib', pattern: 'src/lib' },
        { type: 'config', pattern: 'src/config' },
        { type: 'static', pattern: 'src/{styles,locales,content,types}' },
        { type: 'test-utils', pattern: 'src/test' },
      ],
      'boundaries/files': [{ pattern: '**/*.test.{ts,tsx}', category: 'test' }],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          message:
            '{{ from.element.type }} code must not import {{ to.element.type }} code. See src/README.md for the import rules.',
          policies: [
            {
              from: { element: { type: 'entry' } },
              allow: { to: { element: { types: ['app', 'marketing', ...shared] } } },
            },
            {
              from: { element: { types: ['app', 'feature'] } },
              allow: { to: { element: { types: shared } } },
            },
            {
              from: { element: { types: ['app', 'feature'] } },
              allow: { to: { element: { type: 'feature', fileInternalPath: 'index.ts' } } },
            },
            {
              from: { element: { type: 'marketing' } },
              allow: { to: { element: { types: shared } } },
            },
            {
              from: { element: { type: 'component' } },
              allow: { to: { element: { types: shared } } },
            },
            {
              from: { element: { type: 'hook' } },
              allow: { to: { element: { types: ['hook', 'lib', 'config', 'static'] } } },
            },
            {
              from: { element: { type: 'lib' } },
              allow: { to: { element: { types: ['lib', 'config', 'static'] } } },
            },
            {
              from: { element: { type: 'config' } },
              allow: { to: { element: { types: ['config', 'static'] } } },
            },
            {
              from: { element: { type: 'test-utils' } },
              allow: { to: { element: { types: '*' } } },
            },
            {
              from: { file: { categories: 'test' } },
              allow: { to: { element: { type: 'test-utils' } } },
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/test/**', 'src/**/*.test.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    files: ['e2e/**/*.ts'],
    rules: {
      'react-hooks/rules-of-hooks': 'off',
    },
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  prettier,
])
