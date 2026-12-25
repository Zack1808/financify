const filterMethods = '/^(or|filter|not|match|textSearch)$/'
const filterMessage =
  'Do not build a Supabase filter string from variables: a value with commas, dots or brackets changes the query. Pass values separately (.eq(), .ilike()) or build the filter with anyOf() from src/lib/supabase/filters.ts.'

/** @type {import('eslint').Linter.RulesRecord} */
export const securityRules = {
  'no-eval': 'error',
  'no-implied-eval': 'error',
  'no-new-func': 'error',
  'no-script-url': 'error',
  'no-restricted-syntax': [
    'error',
    {
      selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
      message: 'dangerouslySetInnerHTML can run injected HTML. Render text as children instead.',
    },
    {
      selector: 'AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/]',
      message: 'Setting innerHTML or outerHTML can run injected HTML. Use textContent instead.',
    },
    {
      selector: 'CallExpression[callee.property.name=/^(insertAdjacentHTML|write|writeln)$/]',
      message:
        'Writing raw HTML can run injected code. Create elements or use textContent instead.',
    },
    {
      // A template literal with ${...} passed straight to a filter method.
      selector: `CallExpression[callee.property.name=${filterMethods}] > TemplateLiteral[expressions.length>0]`,
      message: filterMessage,
    },
    {
      // The same built with +.
      selector: `CallExpression[callee.property.name=${filterMethods}] > BinaryExpression[operator='+']`,
      message: filterMessage,
    },
  ],
}
