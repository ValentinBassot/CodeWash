# 190 - The translation and Trivia branch is merged with the current develop

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** D35, D36 (translation and Trivia keep their status), D37

## What

- The branch holds the work of Antonin Galland (Trivia, the language switch) with the review fixes of notes 133 to 137, and now the merge of `develop` (performance, bug report, monitoring, CI with the security scan, runbook, start in a browser, no Minecraft leaks in the themes). His commits are untouched; a merge commit joins the two lines.
- `src/persistence/profileStorage.js`: the keys of both sides live side by side in `SAVE_KEYS` (`heroLanguage_v1`, `bugTickets_v1`, `bugReportGithubToken_v1`), with `readLanguage` and `writeLanguage` next to the ticket and token functions. The tests of both sides are kept and the key test lists the three keys.
- `src/hooks/useBattleSession.js`: the monitoring (`recordFlow`, `battleEndedRef`) and the Trivia queue and translated names are both kept.
- `src/components/drawers/MenuDrawer.jsx` and `CosmeticsDrawer.jsx`: the files of `develop` (drawers built when idle with `useDeferredMount`) get back the `achievementTexts` prop, the translated achievement names and descriptions, the scrollable theme list and the renamed badge and effect (Titanium, Void Portal).
- `README.md` lists the four jobs of the CI (`quality` with the coverage of the diff, `sast`, `windows-build`, `release`); `docs/DEBT.md` keeps D37 as Done (100 to 106) and D35 and D36 as In progress; the table of notes holds every row, sorted. No note number was shared by two different notes, so none was renumbered.
- A second merge of `develop` brought the monitoring wired into the game (the Health button and drawer, the crash flows, note 131) and the Docker stack (notes 180 to 186, `docs/DOCKER.md`). It conflicted only in `README.md` (the Docker link sits next to the runbook links) and in the table of notes (every row of both sides kept, sorted); `src/App.jsx` and `src/main.jsx` merged without a conflict, and the Health button stays untranslated like the other texts of `develop`.
- Two tests are adjusted to the code of the branch: the monitoring tests of `useBattleSession` no longer return the promise of `startBattle` (it is now `async` because of Trivia), and the battle body test stops the timers of the pattern game before the mocks are restored.

## Why

- The two lines of work were built from the same old `develop` and touched the same files. Merging them here, once, keeps the history of Antonin and leaves the pull request clean.

## Limits

- The texts added by `develop` (bug report drawer, health drawer, loading screen) are not routed through the translation dictionaries yet: they stay in English when the language is French.
- The game was not opened in a browser after the merge; the proof is the automated checks below.

## Proof

- `npm run lint`, `npm run format:check` and `npm run build` pass.
- `npm run test:coverage`: 101 files, 1124 tests, all green; lines 97.37 %, statements 96.75 %, branches 90.7 %, functions 95.65 %.
- `npm run coverage:diff -- mirror/develop`: added lines 157/157 (100 %), modified lines 9/9 (100 %).
