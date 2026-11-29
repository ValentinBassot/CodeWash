# 200 - The functions and constants that nothing uses are removed

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** D13 (dead code in gameUtils, gameData, achievements and achievementUtils)

## What

- Removed, after a search of `src`, `electron`, `scripts` and the docs for each name (no use in production code, and no use in its own file):
  - `src/constants/gameData.jsx`: `MOB_KEYS` (not used anywhere), `WRITING_ITEMS_BY_LENGTH` (not used anywhere) and `formatDisplayName` (only its own test used it).
  - `src/constants/achievements.js`: `getAchievementsByCategory` (only a test used it).
  - `src/utils/achievementUtils.js`: `recordLoginDate`, and the import of `todayKey` that only it needed. The game records the login day in `App.jsx` with `todayKey`, which `src/domain/clock.test.js` tests, local day included.
  - `src/utils/mobDisplayUtils.js`: `generateMobWithAura` (only its own test used it).
  - `src/domain/ticket.js`: `isValidTicket` (the drawer uses `validateTicketFields`, which keeps its tests).
- The tests that only checked these functions are removed with them; the other checks of the same files are unchanged.
- The note 172 had removed `getItemsForLength`; with this note the list of D13 is closed.

## Why

- A function that nothing calls still has to be read, kept in step and tested. The coverage report listed these as the unused code of the files named by D13.

## Limits

- The exports that only the tests use on purpose (the replaceable sources such as `setClock` or `setAudioFactory`, and the constants that the tests read) are kept: they are how the tests replace the clock, the sounds or the network.
- A constant exported but used only inside its own file (`SPELLING_ITEMS`, `PARENT_LEVEL`, ...) is not dead code: only the `export` word is unnecessary, and it was left alone.

## Proof

- `git grep -w` of each removed name finds no other use in `src`.
- `npm run lint`, `npm run format:check`, `npm run test:coverage` and `npm run build` pass (see the commit).
