import js from '@eslint/js'
import boundaries from 'eslint-plugin-boundaries'
import prettier from 'eslint-config-prettier'
import jsxA11y from 'eslint-plugin-jsx-a11y-x'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Layers inside src/. Code flows one way: shared building blocks
// (components, hooks, lib, config) -> features -> app and marketing -> entries.
// See src/README.md for the rules in plain words.
const shared = ['component', 'hook', 'lib', 'config', 'static']

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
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
      // Components and functions are arrow functions: const Thing = () => {}
      'func-style': ['error', 'expression'],
      'prefer-arrow-callback': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-non-null-assertion': 'off',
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
              // Another feature is only reachable through its public index.ts.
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
    // Test helpers and tests are never hot-reloaded.
    files: ['src/test/**', 'src/**/*.test.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // Playwright fixtures call use(), which is not React's use() hook.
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
