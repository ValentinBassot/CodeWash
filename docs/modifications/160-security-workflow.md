# 160 - A security workflow: secrets, dependency audit, dependency review

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (mid-term: Continuous Quality)

## What

- `.github/workflows/security.yml` has three jobs, run on pull requests, on pushes to `develop` and `main`, by hand, and every Monday:
    - `secrets`: Gitleaks 8.30.1 (binary, SHA-256 checked) scans the whole git history.
    - `audit`: `npm audit --omit=dev --audit-level=high` on the production dependencies, with retries.
    - `dependency-review`: `actions/dependency-review-action` fails a pull request that adds a high or critical vulnerability in a runtime dependency.
- Every action is pinned to a full commit SHA of a release older than two weeks. Each job asks only for `contents: read`. No secret, no token, no comment in the file.
- `docs/QUALITY_GATES.md` lists the three gates, how to replay them, and the table of the pins.

## Why

The mid-term grade for Continuous Quality was 2/4: no quality gates, no SAST. The lint, test, coverage, build and Semgrep jobs already existed; nothing looked for leaked secrets or vulnerable dependencies. ShieldCI generated a Gitleaks job, but with the Gitleaks action (license key for organizations), so the binary is used instead.

## Limits

- The workflow was not run on GitHub from here: only the YAML syntax, the Prettier format, the pins and the action inputs were checked.
- `dependency-review` needs the dependency graph of the mirror, which was not on: the first run failed with "Dependency review is not supported on this repository". Enabling the Dependabot alerts of the mirror turned the graph on and the job passed on the rerun.
- `npm audit` depends on the npm registry: a new advisory can turn a pull request red without any change in its diff.

## Proof

- The pins were read with `gh api` (commit SHA and release date of each tag).
- `gitleaks git --no-banner --redact --exit-code 1 .` with the same 8.30.1 binary on the history of `develop` (151 commits): no leaks found.
- `npm audit --omit=dev --audit-level=high` on `package-lock.json`: 0 vulnerabilities.
- `npm run lint`, `npm run format:check` pass.
