# 143 - The message for a save that is not an object is pinned

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** D68

## What

`profileSave.test.js` checks that `parseProfileSave` says `Saved profile is not an object` for `5`, `"text"`, `[]` and `null`.

## Why

An independent review deleted the `isPlainObject(data)` check and every test stayed green, because the next check threw a `TypeError` too. The guard was not pinned by itself.

## Proof

- Without the guard, the four new tests fail; with it they pass.
- `npm run test:coverage`, `npm run lint`, `npm run format:check` and `npm run coverage:diff -- mirror/develop` pass.
