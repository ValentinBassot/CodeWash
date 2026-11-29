# 161 - A weekly OpenSSF Scorecard of the repository

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (mid-term: Continuous Quality)

## What

- `.github/workflows/scorecard.yml` runs the OpenSSF Scorecard action (pinned to the commit of v2.4.4) on pushes to the default branch (`develop`), every Monday, and by hand on that branch. The pinned action refuses any other ref, so `main` is not a trigger.
- It writes the score and the score of each check to the job summary and uploads `scorecard.json` as an artifact. It never fails on a low score.
- No write permission, no `id-token`, nothing published to the Scorecard API or to the Security tab.
- `docs/QUALITY_GATES.md` explains what it measures and how to read it.

## Why

ShieldCI generated a Scorecard job. It is kept because it measures the supply chain (pinned actions, token permissions, branch protection) and nothing else in the CI does. The generated version was changed: it uploaded SARIF to code scanning, which needs a feature that may not be enabled, and it used a mix of pins from different releases.

## Limits

- The workflow was not run on GitHub from here. The inputs were checked against the `action.yaml` of the pinned commit, and the summary script was run on a sample report.
- Checks that need a token with more rights than `GITHUB_TOKEN` (branch protection) come back inconclusive.
- `ci.yml` and `shieldci.yml` use moving tags: the Scorecard will report them under Pinned-Dependencies.

## Proof

- `npx prettier --check` accepts the file, and it parses as YAML with no comment.
- Every `uses:` is a 40-character commit SHA.
