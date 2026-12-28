# Branch protection checklist

`main` only changes through pull requests whose checks pass. GitHub does not
read this from the repo, so it is set up once by hand in the repository
settings, and step 4 is revisited whenever a new workflow lands.

## 1. Merge settings

Settings > General > Pull Requests:

- [ ] Allow squash merging only (untick merge commits and rebase merging)
- [ ] Default commit message: pull request title (it already follows Conventional Commits)
- [ ] Automatically delete head branches

## 2. Create a ruleset for `main`

Settings > Rules > Rulesets > New ruleset > New branch ruleset:

- [ ] Name: `main`
- [ ] Enforcement status: Active
- [ ] Bypass list: empty, so the rules apply to the repo owner too
- [ ] Target branches: Add target > Include default branch

## 3. Rules to turn on

- [ ] Restrict deletions
- [ ] Block force pushes
- [ ] Require linear history
- [ ] Require a pull request before merging
  - Required approvals: 0 (GitHub does not allow approving one's own pull request)
  - [ ] Require conversation resolution before merging
- [ ] Require status checks to pass
  - [ ] Require branches to be up to date before merging
  - Add the checks from step 4

## 3b. Create a ruleset for `develop`

`develop` is the pre-release branch: changes collect there and reach `main`
in one pull request. This ruleset keeps it from being deleted after that
pull request is merged ("Automatically delete head branches" skips branches
that a ruleset protects) or rewritten by a force push.

Settings > Rules > Rulesets > New ruleset > New branch ruleset:

- [ ] Name: `develop`
- [ ] Enforcement status: Active
- [ ] Target branches: Add target > Include by pattern > `develop`
- [ ] Restrict deletions
- [ ] Block force pushes

## 4. Required status checks

A check can only be picked once its workflow has run at least once, and a
required check that never runs blocks every merge. Add each one when its step
is merged, not before.

| Check name                     | Workflow          | Plan step | Add |
| ------------------------------ | ----------------- | --------- | --- |
| Lint                           | `ci.yml`          | 15        | [ ] |
| Type check                     | `ci.yml`          | 15        | [ ] |
| Unit tests                     | `ci.yml`          | 15        | [ ] |
| Build                          | `ci.yml`          | 15        | [ ] |
| End-to-end                     | `e2e.yml`         | 17        | [ ] |
| Database                       | `db.yml`          | 24        | [ ] |
| CodeQL (javascript-typescript) | `security.yml`    | 39        | [ ] |
| CodeQL (actions)               | `security.yml`    | 39        | [ ] |
| npm audit                      | `security.yml`    | 39        | [ ] |
| Lighthouse                     | Lighthouse budget | 82        | [ ] |

`End-to-end` runs after Netlify finishes the deploy preview, so it appears on
the pull request a few minutes after the other checks.

## 5. Repository security

Settings > Advanced Security (Code security on some accounts):

- [ ] Dependabot alerts and Dependabot security updates on (security fixes
      then arrive as pull requests without waiting for the weekly run)
- [ ] Secret scanning and push protection on (a push containing a key or
      token is refused before it reaches GitHub)
- [ ] Private vulnerability reporting on (the reporting channel that
      `SECURITY.md` points to)
- [ ] Code scanning: leave the default setup off, because `security.yml`
      runs CodeQL itself and the two cannot run side by side

## Check that it works

- [ ] A direct `git push origin main` is rejected
- [ ] A pull request with a failing check cannot be merged
