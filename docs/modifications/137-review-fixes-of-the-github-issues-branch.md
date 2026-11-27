# 137 - Review fixes of the GitHub issues branch (Trivia, themes, translation, CI, docs)

- **Date:** 2026-11-27
- **Commit(s):** `see git log`
- **Debt item:** D33, D35, D36

## What

- Notes 096 to 099 of the branch are renumbered 133 to 136 (they collided with the notes of the CI,
  bug report, performance and monitoring branches), with their title, their line in the table and
  every reference in `docs/` renamed. Their dates are the dates of the commits that added them
  (25 and 26 November); ADR 0005 and 0006 get the date of their commit too (24 and 26 November).
- `docs/RUNBOOK.md` becomes `docs/CLASSROOM_RUNBOOK.md` (another pull request adds a different
  `docs/RUNBOOK.md`), its title and the README link follow.
- `src/index.css`: the CSS comment is removed (the explanation is in note 133).
- Trivia: `src/io/triviaApi.js` gives up after 10 seconds (`timeoutMs`, replaceable in tests) and
  aborts the request, so the button never stays on "Loading..."; the timeout leads to the Retry
  button. Errors carry a `kind`: HTTP 429 and `response_code` 5 give a dedicated "too many
  requests" message. `src/hooks/useTriviaQueue.js` drops a malformed question (for example a bad
  `%` that makes `decodeURIComponent` throw) and keeps the good ones; a batch with no valid question
  is an error.
- Texts: the Trivia messages and the card button label come from the language dictionaries (new
  `trivia` section in `en.js` and `fr.js`), `src/constants/texts/index.js` falls back to the English
  text when a key is missing (top bar, skills and the rest), `useLanguage` sets `lang` on the
  document. The French description of the Trivia skill now says the questions are in English.
- `.github/workflows/ci.yml`: the coverage comment runs only when the pull request comes from the
  same repository (a fork has a read-only token).
- Docs corrected: `ADDING_A_GAME.md`, `ADDING_A_THEME.md` (7 skills, `THEME_CONFIG` is an object),
  `ARCHITECTURE.md` (line counts, 700 tests, `triviaApi.js`, the `fetch` door, numbering of the
  diagram, the layers rule), `DEMO_GUIDE.md` (no themed music, voice and questions stay English),
  `ACCEPTANCE_CRITERIA.md` (measured numbers), `DEBT.md` §7 (D33, D35, D36 In progress, the Bug
  Reporting, Performance and monitoring pull requests exist), ADR 0006 and 0007.

## Why

A review of the branch found colliding note numbers and runbook, a forbidden comment, a Trivia
button that could stay blocked and lose a whole batch for one bad question, texts of the new game
outside the dictionaries, a CI step that fails on a fork and documents that no longer matched the
code. The behaviour of the voice recognition (`en-US`, English word lists) is not changed: it is a
product decision, now written down in ADR 0007 and the demo guide.

## Limits

Left for the team to decide with the author of the branch:

- The translation is partial. Texts still written in the code: `src/App.jsx` ("Take a moment to
  rest...", "Welcome back, hero!"), `SettingsDrawer`, `CosmeticsDrawer`, `MenuDrawer`,
  `ResetModal`, `BugReportModal`, `ParentalVerificationModal`, `ProfileCard`, `BattleInfoPanel`,
  `MicButton` ("Tap to Speak"), `TypedWord`, `PatternsGame`, `CleaningChallenge` ("Complete!"),
  `LevelToast` ("Unlocked"), the XP bar, the microphone and save notices, the names of the themes
  (`THEME_CONFIG`) and of their skills and bosses, and the page title in `index.html`.
- The titles of the commits of the branch do not follow `type(scope): description` ("add : feature
  Trivia"); rewriting them is a decision to take with the author.
- `create-first-issues.sh` sits at the root of the repository, writes the name of the repository
  in the script and creates 7 issues while `docs/DEBT.md` §7 lists 27 residual items.
- The coverage thresholds (90, 85 and 82 %) are copied by hand in `ci.yml` (summary and comment) and
  in `vite.config.js`: they can drift apart.

## Proof

- `npm run test:coverage -- --maxWorkers=2`: 700 tests pass in 71 files, 94.04 % statements, 87.86 %
  branches, 91.91 % functions, 94.83 % lines; the changed Trivia and texts files are at 100 %.
- `npm run lint` and `npm run format:check` clean.
- New tests: timeout, HTTP 429, `response_code` 5, an empty `results` with `response_code` 0, a
  malformed question among good ones, the English fallback, the French Trivia messages.
