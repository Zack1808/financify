## What and why

<!-- What does this change, and why? Link the plan step or issue. -->

## How to check it

<!-- Steps to try it, or screenshots for UI changes (desktop and mobile). -->

## Checklist

- [ ] The title follows Conventional Commits, for example `feat(budgets): add envelope rollover`
- [ ] Each plan step is one commit, and tests ship in the same commit as the code
- [ ] Lint, type check, unit tests and build pass locally
- [ ] Components and functions are arrow functions

### Accessibility

- [ ] Works with the keyboard alone, with a visible focus ring
- [ ] Every input has a label, and errors are announced
- [ ] Text contrast is at least 4.5:1 and targets are at least 24×24 px
- [ ] New components assert `toHaveNoViolations()`, new screens call `expectNoA11yViolations()`

### Translations

- [ ] No hard-coded user-facing text
- [ ] New strings added in English, German and Croatian (German and Croatian checked by a fluent speaker)
- [ ] Dates, numbers and money use the Intl formatters

### Security and privacy

- [ ] No secrets, keys or `.env` values committed
- [ ] New tables have RLS policies and pgTAP tests
- [ ] No SQL or filters built from user input
