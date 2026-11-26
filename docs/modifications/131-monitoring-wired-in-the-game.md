# 131 - The monitoring is wired into the game

- **Date:** 2026-11-26
- **Commit(s):** `see git log`
- **Debt item:** D28 (errors swallowed), the error boundary part of the Notion task "Sécuriser la lecture du localStorage et ajouter un error boundary"

## What

- `src/main.jsx` calls `installMonitoring()` before the first render and wraps the game in the `ErrorBoundary`: a crash of React now shows a clear screen with a reload button instead of a white page, and is recorded.
- `src/App.jsx` has a new button at the bottom left (`Open app health`) that opens the `HealthDrawer`, with its overlay, Escape and the same rule as the other drawers: opening one closes the others. The "Report a problem" button of the drawer opens the bug report drawer.
- Four moments are recorded: `profile-loaded` when a profile opens or changes, `save-corrupted` when a save could not be read, `mic-denied` when the microphone is refused, and `drawer-open` when the health drawer opens.

## Why

The monitoring (notes 120 to 126) did nothing visible until it was installed and shown in the game.

## Limits

- The health button is in English like the other buttons: the translation is another task.
- The other drawers do not record `drawer-open` yet, only the health drawer does.
- Not checked in a real browser or in Electron: jsdom only.

## Proof

- `src/App.health.test.jsx`: 8 tests (opens, records, closes with Escape and overlay, gives way to the other four drawers, leads to the bug report after a crash, records the profile, the corrupted save, no false alarm, the refused microphone).
