# Testing

How the project is tested, what is frozen, and how to add a test. Everything runs with Vitest (`vite.config.js`, jsdom, setup in `src/test/setup.js`).

## Levels

| Level | Where | What it checks | Example |
|---|---|---|---|
| Unit | `src/**/*.test.js`, next to the file | A pure function or a hook: rules, scores, save parsing, monitoring, microphone | `src/domain/battle.test.js`, `src/persistence/profileSave.test.js` |
| Component | `src/**/*.test.jsx` | One component rendered with Testing Library: what the player sees and clicks | `src/components/modals/ResetModal.test.jsx` |
| Flow | `src/App.*.test.jsx` | The real `App` mounted, played like a child would, with the clock, the random source and the speech replaced | `src/App.battle.test.jsx`, `src/App.persistence.test.jsx` |
| Script | `scripts/*.test.mjs` | The launch and diagnosis commands, with fake system calls | `scripts/run-electron-windows.test.mjs` |

Randomness, the clock, sounds and speech go through replaceable sources (`src/domain/random.js`, `clock.js`, `src/io/speechRecognition.js`), so no test depends on luck or on a microphone.

## Script tests

Each launcher has a `nodeSystem()` that gathers the real calls (`spawn`, file functions, environment, platform, console, exit code), and the function takes the system as its argument. Tests give a fake system, so nothing starts Electron or a browser. The only code not run by a test is the last line of the file, which calls the function when the file is run, and the single line of `nodeSystem` for each real call (tests compare the references).

| Command | File |
|---|---|
| `npm start` | `scripts/run-electron.mjs` (`runLocal`) |
| `npm run start:windows` | `scripts/run-electron-windows.mjs` (`runWindows`) |
| `npm run start:browser` | `scripts/run-browser.mjs` (`openInBrowser`) |
| `npm run start:native` | `scripts/run-electron-native.mjs` (`launchNative`) |
| `npm run doctor` | `scripts/doctor.mjs` (`main`, `diagnose`) |

## Commands

| Command | Use |
|---|---|
| `npm test` | All tests once |
| `npm run test:watch` | Tests that rerun on change |
| `npm run test:coverage` | All tests and the coverage thresholds. The report is in `coverage/` (open `coverage/index.html`) |
| `npm run coverage:diff -- origin/develop` | Coverage of the lines changed since a base branch (run `test:coverage` first) |
| `npm run lint`, `npm run format:check` | ESLint and Prettier |

A full run takes two to four minutes. Run one copy at a time.

## Coverage thresholds and the diff gate

The thresholds are in `vite.config.js`, under `test.coverage.thresholds`: lines 90 %, statements 90 %, functions 85 %, branches 82 %, and stricter values for some files: 100 % of lines on `src/utils/achievementUtils.js`, `src/constants/achievements.js`, `src/utils/soundManager.js`, `src/constants/gameData.jsx` and `src/utils/mobDisplayUtils.js` (100 % of statements, functions and branches too on `achievementUtils.js` and `gameData.jsx`; functions 80 % and branches 95 % on `soundManager.js`; no branch threshold on `achievements.js` and `mobDisplayUtils.js`), and 80 % of lines on `src/utils/gameUtils.js`. Coverage includes `src/`, `scripts/` and `electron/`. Only test files, `src/main.jsx` and `electron/main.cjs` are excluded. A threshold is never lowered to make a run pass.

The diff gate (`scripts/diff-coverage.mjs`) fails a pull request when less than 100 % of the added lines or less than 80 % of the modified lines in `src` and `scripts` are covered. The base must be a fresh `develop`: run `git fetch origin` and use `origin/develop`, or `mirror/develop` after `git fetch mirror` when the CI runs on the mirror. A stale base counts other people's lines as yours. The gates are listed in [QUALITY_GATES.md](QUALITY_GATES.md).

## Add a test

1. Put the file next to the code: `name.js` gets `name.test.js`, `Name.jsx` gets `Name.test.jsx`, `scripts/tool.mjs` gets `scripts/tool.test.mjs`.
2. Test a behaviour, in the words of the player or the reader of the command, not a line. A test that only repeats the code is not worth adding.
3. For a bug: write the failing test first, then fix.
4. Replace what is not deterministic: `setRandomSource(createSeededRandom(n))` and `resetRandomSource()` for luck, the clock helpers of `src/test/game.jsx`, the fake speech source for voice.
5. For a script: add a `nodeSystem()` and take the system as an argument, as in `scripts/run-browser.mjs`, then pass `vi.fn()` calls in the test.
6. Run `npm run test:coverage`, `npm run lint`, `npm run format:check`, then `npm run coverage:diff -- origin/develop`.
7. Add a note in `docs/modifications/` and its row in the README of that folder.

## Critical flows and where they are frozen

These flows were pinned by characterization tests before the code around them was changed (notes 007 to 029 in [modifications](modifications/README.md)). A change of behaviour there must change the test on purpose.

| Flow | Frozen in |
|---|---|
| Save format and migration of old saves | `src/App.persistence.test.jsx`, `src/persistence/*.test.js` |
| Profiles, themes, parent mode, reset | `src/App.flows.test.jsx`, `src/hooks/useProfiles.test.js`, `src/components/modals/ResetModal.test.jsx` |
| Battle rules (damage, xp, levels, mobs) | `src/domain/battle.test.js`, `src/utils/gameUtils.test.js`, `src/hooks/useBattleSession.test.jsx`, `src/App.battle.test.jsx` |
| Math, writing, reading, memory, cleaning and pattern battles | `src/App.battle.test.jsx`, `src/App.writing.test.jsx`, `src/App.reading.test.jsx`, `src/App.memory.test.jsx`, `src/App.cleaning.test.jsx`, `src/App.patterns.test.jsx` |
| Voice recognition and microphone access | `src/hooks/useVoiceListener.test.js`, `src/hooks/useMicrophoneAccess.test.js`, `src/io/speechRecognition.test.js`, `src/io/microphone.test.js`, `src/App.microphone.test.jsx` |
| Achievements | `src/utils/achievementUtils.test.js`, `src/components/ui/AchievementToast.test.jsx` |
| Launch and diagnosis | `scripts/*.test.mjs` |
| Monitoring, error log, bug report | `src/monitoring/*.test.js`, `src/io/errorLog.test.js`, `src/io/github.test.js` |

## Known gaps

The files with the most lines left uncovered are listed in the note of the day in [modifications](modifications/README.md) (see note 152). Some code is unused and was left alone on purpose: ask before deleting it.
