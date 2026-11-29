# 198 - The bug report drawer and the app health drawer are translated into French

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (found while playing with the game language set to French: both drawers stayed in English)

## What

- `src/constants/texts/en.js` and `fr.js`: two new sections at the end of the dictionaries, `bugReport` and `health`. The English side imports `BUG_REPORT_TEXTS` and `MONITORING_TEXTS.health`, so the English texts are still defined in one place. `fr.js` holds the complete French version with the same keys. The function texts stay functions (`mailLink`, `created`, the length limits, `errorLog`...). `errorLog` has a French singular for one error and a plural for more. The `{count}` templates of the health drawer use "(s)" because a template cannot choose between singular and plural.
- `src/constants/monitoringTexts.js`: one new key, `health.open`, the label of the button that opens the health drawer (it was written in `App.jsx`).
- `BugReportDrawer.jsx`, `BugReportDrawerTickets.jsx` and `HealthDrawer.jsx` take a `texts` prop that defaults to the English constant, so every existing test stays valid without change. The validation messages that were built once at module level are now built from the texts of the drawer.
- `App.jsx` passes `texts.bugReport` and `texts.health`, and the label of the health button comes from `texts.health.open`.
- Tests: `BugReportDrawer.french.test.jsx` (6), `HealthDrawer.french.test.jsx` (3) and `src/constants/texts/drawerTexts.test.js` (4) render both drawers with the French texts and check the title, the validation messages, the tickets heading, the token section, the health heading and summary, and that no key or placeholder is missing.

## Why

- A player who chose French saw both drawers in English, while the rest of the game followed the language.

## Limits

- Kept in English on purpose: the title and the body of the GitHub issue that the game creates or opens (`ISSUE_TEXTS`, `src/domain/ticket.js`, `src/io/github.js`), the content of the downloaded JSON report, the entries of the error log, and the button "Submit new issue" of GitHub that the French message quotes. The team reads the issues, and they must look the same whatever the language of the reporter.
- The crash screen (`MONITORING_TEXTS.crashScreen`) is not part of this change and stays in English.
- The technical details of a crash and the names of the operations in the latency table come from the code and are shown as they are.

## Proof

- `npm run lint`, `npm run format:check`, `npm run test:coverage`, `npm run coverage:diff -- mirror/develop`: see the commit.
