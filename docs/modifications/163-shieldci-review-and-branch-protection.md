# 163 - What was kept from ShieldCI, and the branch protection recipe

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (mid-term: Continuous Quality)

## What

- `docs/SHIELDCI.md`: what the dry-run generated (6 files), what was kept (Gitleaks, Scorecard), what was rejected and why, and how to delete the secret `GH_TOKEN` and the token when finished.
- `docs/QUALITY_GATES.md`: which checks block a merge, the commands that replay the gates locally, and the branch protection recipe (pull request required, checks `quality`, `sast`, `secrets`, `audit`, branch up to date, force push and deletion blocked), by website and by `gh api`.

## Why

The dry-run output is only useful if someone decides what to do with it. The recipe turns the red checks into a lock on the merge button, which is the difference between a CI that reports and a CI that gates.

## Limits

- The recipe is a step for the owner of the mirror. No setting was changed from here, and the rule was never applied.
- The generated files were rebuilt from the templates of ShieldCI at the pinned commit, because the job summary of the run is not returned by the GitHub API.
- Nothing in this change runs on GitHub: the new workflows will show their first real result on the mirror.

## Proof

- The pinned commit `ab5388255e0c2f860312ccc1b0ea8d9a025aafe9` was read with `gh api` (templates and `generate.go`: the list of files and the conditions that produce them).
- The log of the run says `generated 6 workflows file(s)`, matching the six templates that apply with Docker off.
- `npm run lint` and `npm run format:check` pass.
