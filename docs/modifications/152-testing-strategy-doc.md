# 152 - The testing strategy is written down, with the remaining coverage gaps

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none

## What

- `docs/TESTING.md`: the levels of tests (unit, component, flow, script), the commands, the coverage thresholds and the diff gate, how to add a test, and where each critical flow is frozen.
- Linked from the docs list of `README.md`.

## Why

The mid-term jury asked for a visible testing strategy: 91 % coverage of the added or modified lines, critical flows frozen, everything launched in one line. The pieces existed (thresholds, diff gate, characterization tests) but were described only in notes and in the quality gates.

## Biggest uncovered spots when this was written

Measured with `npm run test:coverage` on the code of `develop` (97.5 % of the lines, 91.0 % of the branches covered):

| # | Spot | Lines | Status |
|---|---|---|---|
| 1 | `src/components/drawers/MenuDrawer_old.jsx` | 24 | Not covered: a file nothing imports. To delete, not to test |
| 2 | `src/utils/gameUtils.js`, `getItemsForLength` and the empty-pool fallback of `getWordForDifficulty` | 19 | Not covered: `getItemsForLength` is unused legacy code. To delete, not to test |
| 3 | `src/App.jsx`, fullscreen toggle and its listener | 11 | Not covered: not a critical flow, and the file is changed by other work |
| 4 | `src/components/modals/ResetModal.jsx`, deletion of a profile | 4 | Covered by note 151 |
| 5 | `src/components/ui/AchievementToast.jsx`, tiered achievement | 4 | Covered by note 151 |

Also left: `CosmeticsDrawer.jsx` (5 lines). The save (`src/persistence`), the battle rules (`src/domain/battle.js`) and the voice hooks already have 100 % of their lines covered; what remains there are a few branches (for example 12 branches of `useBattleSession.js`).

## Proof

- `docs/TESTING.md` links to files that exist.
- `npm run format:check` passes on the new files.
