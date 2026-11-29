# 151 - The reset confirmation and the achievement toast are tested

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none

## What

- `src/components/modals/ResetModal.test.jsx`: the modal that confirms the deletion of a profile. Closed it renders nothing, the Delete button stays disabled until `DELETE` is typed (any case), extra letters are ignored, a wrong submit does not erase and explains why, Cancel, the cross and the backdrop close without erasing, what was typed is forgotten on close.
- `src/components/ui/AchievementToast.test.jsx`: an unknown achievement renders nothing, a one-time achievement shows its name, a tiered one shows the name and the tier it reached.

## Why

The coverage report listed them among the biggest uncovered lines of the player flows. The reset is the only irreversible action of the profile flow, so its guard (the word to type) must not change without a failing test.

## Proof

- 12 new tests. Lines not covered before: `ResetModal.jsx` 13-15 and 38, `AchievementToast.jsx` 20-23.
- `npm run test:coverage` passes with the same thresholds.
