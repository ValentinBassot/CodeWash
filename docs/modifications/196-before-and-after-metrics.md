# 196 - The before and after figures of the refactorings in one document

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (the proof asked by the plan: re-measure after each major refactoring)

## What

- `docs/METRICS.md`: one table with the figure of the code as received (`ade7726`) and the figure of `develop` at `cd92279` for each metric of `docs/DEBT.md` section 2, plus the new gates, with the command of each row. A second table gives the startup figures of the performance feature, a third links each change to its debt items and notes, and a section lists what got worse and why.
- `README.md` and `docs/DEBT.md` (section 2) link to it.

## Why

- The defense asks to justify every refactoring. The figures existed in pieces (the register, `docs/PERFORMANCE.md`, the notes); they were not side by side and not replayable.

## Limits

- Some figures did not improve and are written down: functions above complexity 10 went from 14 to 20, the number of functions over 150 lines is still 8, the JS in total grew by 77 kB, there are still 3 `eslint-disable` and 371 comment lines.
- The slow baseline figures (duplication, bundle, audit) are those of the register; the quick ones were measured again on `ade7726`. The startup figures are from headless Chromium on a loaded machine; Electron was not measured.

## Proof

- Every command of the table was run on `develop` at `cd92279` and on `ade7726` for the quick ones; the output is in the table.
- `npm run lint` and `npm run format:check` pass.
