# 191 - A second battle cannot start while the Trivia questions are loading

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (found in the review of the merge of the translation and Trivia branch)

## What

- `src/hooks/useBattleSession.js`: `startBattle` waits for the Trivia questions before it opens the battle. During that wait the player could press another card: both battles then started, the Trivia one overwrote the skill, the difficulty and the challenge of the first, and the monitoring recorded a `battle-start` for Trivia with no `battle-end` for the first one.
- A `startingRef` now marks the wait. A second call to `startBattle` while it is set returns at once, whatever the card, and the mark is cleared in a `finally`, so a failed loading does not block the next battle.
- `src/hooks/useBattleSession.starting.test.jsx` (new): three tests with the Trivia queue replaced by a controlled promise. Another skill pressed during the wait is ignored and Trivia opens; the Trivia card pressed twice asks for the questions once and records one `battle-start`; after a failed loading a battle starts again.

## Why

- The two tests about the wait failed on the code of the branch (`math` was opened during the wait, and the questions were asked twice), which is the defect the reviewer described.

## Limits

- Only the wait for the Trivia questions is covered, because it is the only `await` in `startBattle`; the other skills start synchronously.
- A battle that is already open is not checked here: the cards are not shown while a battle is on.

## Proof

- The new tests fail without the change and pass with it.
- `npm run lint`, `npm run format:check`, `npm run build` and `npm run test:coverage` pass.
- `npm run coverage:diff -- mirror/develop`: see the commit.
