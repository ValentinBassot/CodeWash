# 150 - The Electron launcher and the doctor are tested

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (the project requires 100 % of the added lines covered, and the jury asked for the launch in one line to be frozen)

## What

- `runLocal` (`scripts/run-electron.mjs`) takes the system as an argument: the Electron binary, the environment, the arguments, `spawn` and the exit code. `nodeSystem()` builds the real one and is the default, so `npm start` and `start:native` work as before.
- `main` (`scripts/doctor.mjs`) takes the system the same way: the Node version, the npm user agent, the environment, the two log functions and the exit code. `main` and `nodeSystem` are exported.
- The last line of each file still only calls the function when the file is run.

## Why

The two functions were the only parts of the launch scripts that no test reached: they started a process and read `process` directly. `run-browser.mjs`, `run-electron-windows.mjs` and `run-electron-native.mjs` already follow this pattern (note 099).

## Behaviour kept

Same arguments (`.` and the arguments of the command), same clean environment (`ELECTRON_RUN_AS_NODE` removed), same exit codes. `npm run doctor` still fails on Node below 20 or npm below 10, and only warns when `ELECTRON_RUN_AS_NODE` is set.

## Limits

The real wiring is checked by comparing references (`spawn`, `console.log`, `process.env`). Electron was not started from here.

## Proof

- New tests for `runLocal`: arguments, clean environment, no exit code while running, exit code of Electron, signal and no code.
- New tests for `main`: environment fine, blocking problem, npm 9, `ELECTRON_RUN_AS_NODE` alone (no failure), both together.
- `npm run test:coverage`, `npm run lint`, `npm run format:check` and `npm run coverage:diff -- mirror/develop` pass (the base is a fresh `develop`: `git fetch mirror` first, or `origin/develop` after `git fetch origin`).
