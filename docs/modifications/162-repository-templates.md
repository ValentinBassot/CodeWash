# 162 - Pull request and issue templates

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (mid-term: Continuous Quality)

## What

- `.github/pull_request_template.md`: the title convention and a checklist (tests, lint, format, coverage of the diff, modification note and its README row, debt, no secret).
- `.github/ISSUE_TEMPLATE/bug_report.md` and `feature_request.md`: short forms, labelled `needs-triage` (the first label of the triage vocabulary).
- `.github/ISSUE_TEMPLATE/config.yml`: links to the debt register and to `docs/BUG_REPORTING.md`.

## Why

The checks of the CI catch what a machine can see. The checklist reminds the author of what only a person can do: the note, the README row, the debt item. The issue forms give a report the information needed to reproduce it.

## Limits

- Blank issues stay enabled on purpose. The bug button of the game opens `issues/new?title=...&body=...`: with blank issues disabled, GitHub would show the template chooser and drop the title and the body.
- The templates are read by GitHub only on the default branch of the repository. The label `needs-triage` is ignored if it does not exist on the mirror.
- Not tested on GitHub from here: the front matter and `config.yml` parse as YAML and Prettier accepts them.

## Proof

- `npx prettier --check .github` passes.
- The front matter of both issue forms and `config.yml` parse with `js-yaml`.
