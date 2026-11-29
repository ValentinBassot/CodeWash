# Before and after

Numbers that prove the refactorings. The "Before" column is the code as received (commit `ade7726`, tag `v1`), measured on 2026-11-06 (`docs/DEBT.md` section 2). The "Now" column was measured on 2026-11-29 on `develop` at `cd92279`, with the same command on the same kind of input. Each row gives the command so anyone can measure again.

## How to read it

- A figure that got worse is written as such, with its reason. A refactoring without a number is hard to defend; a number that is hidden is worse.
- "Production code" means `src` without the `*.test.*` files. The code as received had no test, so comparing its size with the whole of `src` today would be unfair.
- The baseline lines were re-measured on `ade7726` where the command is quick (sizes, counts); the slow ones (duplication, bundle, audit) come from `docs/DEBT.md` section 2.

## The table

| Metric | Before | Now | Command |
|---|---|---|---|
| Tests | 0 | 1225 in 105 files | `npm run test:coverage` |
| Line coverage | 0 % | 99.11 % (statements 98.52 %, branches 93.68 %, functions 97.56 %) | `npm run test:coverage` |
| Lint problems | 28 (all in `._*` files), 0 on real code | 0 | `npx eslint .` |
| CI and gates | none | quality, sast, secrets, audit, dependency-review, windows-build, Scorecard, diff coverage 100 % on added lines | `docs/QUALITY_GATES.md` |
| Largest function, cyclomatic complexity | 107 (`SkillCard.jsx:65`) | 50 (`SkillCard.jsx:48`) | `npx eslint src --rule '{"complexity":["warn",10]}'` |
| Functions with complexity above 10 | 14 | 20 | same command |
| Functions over 150 lines (production) | 8, the largest `App` with 1172 lines | 8, the largest `GlobalStyles` with 1217 lines (CSS in a function), then `App` with 633 | `npx eslint src --rule '{"max-lines-per-function":["warn",{"max":150,"skipComments":true,"skipBlankLines":true}]}'` |
| `App.jsx` | 1492 lines | 765 lines | `wc -l src/App.jsx` |
| `SkillCard.jsx` | 778 lines | 282 lines | `wc -l src/components/skills/SkillCard.jsx` |
| Duplication (production) | 5.99 % (324 lines, 9 clones) | 0.76 % (98 lines, 4 clones) | `npx jscpd@4.0.5 src --min-lines 5 --min-tokens 50 --ignore '**/*.test.*'` |
| Production code | 24 files, 6938 lines | 102 files, 11541 lines | `find src -name '*.js*' ! -name '*.test.*' ! -name '._*' \| xargs wc -l` |
| Test code | 0 | 98 files, 11423 lines | `find src -name '*.test.*' \| xargs wc -l` |
| Direct `Math.random` (production) | 34 | 1 (the replaceable source `src/domain/random.js`) | `grep -rn 'Math.random' src \| grep -v '\.test\.' \| wc -l` |
| Direct `new Audio` (production) | 11 | 1 (the factory of `soundManager`) | `grep -rn 'new Audio' src \| grep -v '\.test\.' \| wc -l` |
| `localStorage` accesses (production) | 27 | 4, all through `src/persistence/profileStorage.js` | `grep -rn 'localStorage\.' src \| grep -v '\.test\.' \| wc -l` |
| Timers (production) | 28 | 27 | `grep -rnE 'setTimeout\|setInterval' src \| grep -v '\.test\.' \| wc -l` |
| Tracked `._*` files | 374 | 0 | `git ls-tree -r --name-only HEAD \| grep -c '\._'` |
| Comment lines in `src` (production) | 599 | 371 | `grep -rnE '^\s*(//\|/\*\|\*)' src --include='*.js' --include='*.jsx' \| grep -v '\.test\.' \| wc -l` |
| `eslint-disable` | 3 | 3 | `grep -rn 'eslint-disable' src eslint.config.js \| wc -l` |
| Assets | 243 MB, of which sounds 201 MB (202 MB when measured again) | 247 MB, of which sounds 201 MB | `du -sh public/assets public/assets/sounds` |
| JS loaded before the first render | 362.79 kB (102.62 kB gzip), one chunk | 218.52 kB (71.01 kB gzip), the game chunk (197.65 kB) loads behind the loading screen | `npm run build` |
| All the JS | 362.79 kB | 439.67 kB | `npm run build` |
| CSS | 61.77 kB | 68.96 kB | `npm run build` |
| npm vulnerabilities | 31 (1 critical), 0 in production | 31 (1 critical), 0 in production | `npm audit`, `npm audit --omit=dev` |

## First paint and startup

Measured by the performance feature (`docs/PERFORMANCE.md`, notes 110 and 111) in headless Chromium on a production build, on the same machine in the same session:

| What | Before | After |
|---|---|---|
| First paint (the loading screen) | 1156 ms | 176 ms |
| Game ready | 490 ms | 502 ms (unchanged) |
| Game ready with a slow Google Fonts | 1243 ms | 554 ms |
| JS before the first render | 372 kB | 196 kB at that time, 218.5 kB today |
| Elements in the page when the game is ready | 2811 | 756, then 2725 about 3.5 s later |
| Carousel | 20.2 fps | 23.5 fps |

The first paint is the loading screen, not the game. The game is ready at the same time as before. The DOM figure is a deferral, not a removal: the drawers are built when the browser is idle. Electron, a real GPU and mobile were not measured.

## What each change proves

| Change | Evidence | Where it comes from |
|---|---|---|
| The god component `App` is split | 1492 → 765 lines, largest function 1172 → 633 lines | debt D26, notes 048 to 077 |
| `SkillCard` is split | 778 → 282 lines, worst complexity 107 → 50 | debt D27, notes 064 to 072, 076, 077 |
| Globals behind replaceable sources | `Math.random` 34 → 1, `new Audio` 11 → 1, `localStorage` 27 → 4 | debts D15 to D19, notes 025, 027, 031, 033, 035, 042, 043, 047 |
| Safety net | 0 → 1225 tests, 0 % → 99 % of the lines | debt D01, notes 005 to 024, 140 to 152 |
| Duplication | 5.99 % → 0.76 % | the splits above (no single note) |
| Dead code | `MenuDrawer_old.jsx`, `constants/assets.js`, `getItemsForLength` removed | debts D12, D13, notes 170, 172 |
| Sounds | 0 of 8 UI sounds and 0 mob sounds resolved → 8 of 8 and 96 | debt D30, note 171 |
| Tracked junk | 374 `._*` files → 0 | debts D02, D03, note 001 |

## What got worse, and why

- **Functions above complexity 10: 14 → 20.** The worst function fell from 107 to 50, but the features added since (bug report drawer 22, health drawer 13, ticket 12, Trivia and language code) and the extracted pieces add functions above 10. The refactoring lowered the peak, not the count.
- **Functions over 150 lines: still 8.** `App` fell from 1172 to 633 lines, but `GlobalStyles` is 1217 lines of CSS in one function (debt D29, not treated) and `BugReportDrawer` is 393 lines.
- **All the JS: +77 kB.** Bug reporting, monitoring, Trivia and the language dictionaries are new features. What the player waits for before the first render fell from 362.79 kB to 218.52 kB. The budgets of `docs/PERFORMANCE.md` are nearly reached: entry chunk 218.5 of 220 kB, game chunk 197.7 of 200 kB, CSS 69.0 of 70 kB.
- **Timers: 28 → 27.** The timers are not removed: they run through the replaceable clock (debt D17), which is what makes them testable.
- **`eslint-disable`: still 3** (debt D65), and **comment lines still 371** (debt D66), against the rule of the team.
- **Assets: +4 MB, and 201 MB of WAV** (debt D38) are untouched.
- **npm vulnerabilities: still 31** (1 critical), all in development dependencies; the CI audit gate only fails on a high or critical vulnerability in production dependencies.

## How to measure again

1. `git fetch` and check out the commit to measure; for the baseline, `git worktree add ../base ade7726` and link `node_modules`.
2. Run the command of each row from the root of that checkout. Use the same Node and npm as `docs/RUNBOOK.md`.
3. For the startup figures follow `docs/PERFORMANCE.md`, section "How to measure": the runs of two builds are interleaved to cancel the noise of the machine.
4. Write the new column with its date and the commit.

## Limits

- The figures of the baseline were measured on 2026-11-06 for the slow commands and re-measured on 2026-11-29 for the quick ones; both agree.
- Complexity and function length count the functions that ESLint reports above the thresholds of the commands, test files included for the count of functions above 10 (all 20 are in production files).
- The comment count is a line count of lines that start with a comment mark, not a parser: it can include a line of a multi-line string that starts with `*`.
- Startup figures come from headless Chromium on a loaded machine: compare them only with each other.
