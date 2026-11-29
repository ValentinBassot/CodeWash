# 172 - The unused function getItemsForLength is removed

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** D13 (Dead functions and unreachable branches)

## What

`getItemsForLength` (51 lines with its comments, "legacy function kept for backward compatibility") is removed from `src/utils/gameUtils.js`, with the three imports of `gameData.jsx` that only it used (`SPELLING_ITEMS`, `BASE_ASSETS`, `WRITING_WORD_INDEX`).

## Why

Note 007 already measured it as the uncovered part of `gameUtils.js` and said nothing calls it. It was checked again on the current code: no static import, no dynamic import, no test and no doc uses it, the only mention of the name left is the history in note 007.

## Limits

- Only this function is removed. The other items of D13 (`gameData.jsx`, `achievements.js`, `achievementUtils.js`, `mobDisplayUtils.js`, and the empty-pool fallback of `getWordForDifficulty`) are not treated, so D13 stays open.

## Proof

- `grep -rn getItemsForLength . --exclude-dir=node_modules --exclude-dir=.git` finds only note 007.
- Lines of `src/utils/gameUtils.js`: 385 before, 334 after (51 lines fewer).
- Build, lint, format and all tests pass.
- Production bundle: unchanged (179.45 kB for `App`), the build already dropped the function.
