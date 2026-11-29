# 140 - A save that is valid JSON but not a save is kept aside

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** D28 (a skills save that cannot be read must not be replaced silently)

## What

`parseProfileSave` now throws a `TypeError` when the stored text is valid JSON but not a profile save: a number, a string, a boolean, a list, skills that are not an object, or a skill that is not an object. `loadProfile` already catches the error, copies the raw text to `heroSkills_v23_pN_corrupted`, starts a new game and flags the profile as `corrupted`; the profile cards show no summary for it.

## Why

Only text that was not JSON at all (or `null`) was kept aside. A save such as `5`, `[]` or `{"skills":{"math":5}}` was read as an empty or broken save, the game started from scratch and the next autosave overwrote the entry without any trace. The Notion task of the contracts (save format) asks that no stored format is lost silently.

## Limits

- The copy is a single slot per profile: a second corruption of the same profile overwrites the first copy.
- A wrapped save with no `skills` key, such as `{"theme":"spy"}`, is now treated as corrupted instead of producing a junk skill named `theme`. The game never writes such a save.

## Proof

- `profileSave.test.js` and `profiles.test.js` pin the cases above; with the old `parseProfileSave` 14 of the new tests fail.
- `npm run test:coverage`, `npm run lint`, `npm run format:check` and `npm run coverage:diff -- mirror/develop` pass.
