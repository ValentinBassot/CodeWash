# 141 - The save formats are frozen by contract tests

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (mid-term: preserve public contracts)

## What

`src/persistence/profileStorage.contract.test.js` pins every key the game writes in `localStorage` and the shape stored under it: the profile saves `heroSkills_v23_pN` (current shape, old shape where the entry is the skills themselves, a save from before a field existed, a save with a skill this version does not know), the legacy `heroSkills_v23`, the profile number, names and parent status, the border strings, the Phantom cooldown, the bug tickets and the GitHub token. Corrupted entries are pinned too: text that is not JSON, truncated, `null`, a number, a string, a list, skills that are not an object.

## Why

A stored format is a public contract: a child's progress lives in it. Nothing failed when a key was renamed or a field of a skill or of the stats was added or dropped, so players would have lost their progress without any test noticing. Now the exact list of keys, of skill fields and of stats fields is asserted, with fixtures of what is really stored.

## Limits

- Fixtures are written by hand from the code and the existing tests, not exported from a real browser of a player.
- A corrupted Phantom cooldown (`NaN`) is not pinned: the behaviour is not decided yet (see `docs/SAVE_FORMAT.md`, known gaps).

## Proof

- 44 tests in the new file; they all pass on the current code.
- Renaming a key, adding a field to a skill or to the stats, or writing a key that is not in the list makes at least one of them fail.
- `npm run test:coverage`, `npm run lint`, `npm run format:check` pass.
