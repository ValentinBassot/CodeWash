# 142 - The save format is documented with a migration plan

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (mid-term: preserve public contracts, never break a stored format without a migration plan)

## What

`docs/SAVE_FORMAT.md` lists every key kept in `localStorage` with its shape, its owner (the function that writes it), its version and when the game writes it. It gives the rules the readers follow, the steps for a compatible change (new optional field) and for a breaking change (new versioned key, pure migration function, read-migrate-write, old key kept one release, tests first), and the known gaps. The README links it.

## Why

The subject asks to identify the public contracts and to never break a stored format without a migration plan. The formats were only visible by reading `profileStorage.js` and the tests; nobody could tell what to do to change one safely.

## Limits

- It describes the code of this commit: if a key or a field changes, the contract tests fail first and this file must follow.
- The known gaps (single backup slot, full storage on the profile save, corrupted Phantom time, token in clear text) are listed, not fixed.

## Proof

- Every key of the table is asserted by `profileStorage.contract.test.js` (note 141); the list of fields comes from `createNewSkill` and `getDefaultStats`, also asserted there.
- `npm run format:check` accepts the file.
