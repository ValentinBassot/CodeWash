# 0005 - Every save read/write goes through one persistence module

- **Date:** 2026-11-11
- **Status:** Accepted
- **Debt item:** D15

## Context

The save (`localStorage`) was read and written in about 27 places: 25 in `App.jsx`, 2 in
`PhantomEvent.jsx`. Each call site knew the key names (`currentProfile_v1`, `heroSkills_v23_p1`...)
and repeated the same legacy fallback to the pre-profile `heroSkills_v23` key, copied four times
(`loadSkills`, `loadTheme`, `loadStats`, `getProfileStats`). A key renamed or a fallback rule
changed in one copy and not the others would silently corrupt saves.

## Decision

`src/persistence/profileStorage.js` is the only module allowed to touch `localStorage`:
`SAVE_KEYS` names every key, and functions such as `readProfileSave`, `writeProfileSave`,
`readProfileNames`, `writeBorder`, `resetProfile` cover every read and write the game needs.
`src/persistence/profiles.js` builds on top of it for the higher-level operations (`loadProfile`,
`summarizeSavedProfile`). ESLint forbids `localStorage` in `src/` outside `persistence/*.js` and
their tests, the same enforcement style as [0001](0001-replaceable-random-source.md)-
[0004](0004-browser-apis-behind-src-io.md).

The shape differs from those four on one point: randomness, the clock, sound and speech
recognition have no plain object to stand in for them, so each gets a settable module-level
source (`setRandomSource`, `setClock`...). The Web Storage API (`getItem`/`setItem`) is already a
tiny, obvious interface, so persistence functions simply take a `storage` parameter instead
(`readProfileSave(storage, profileId)`), defaulting to `browserStorage`
(`globalThis.localStorage`) only at the one place that wires the running app together
(`useProfiles(storage = browserStorage)`). A test passes a plain in-memory object; no source to
set and reset.

## Consequences

- The game behaves exactly as before: same keys, same legacy fallback, same corrupted-save
  backup.
- Every persistence function is tested against an in-memory storage, without a browser.
- This landed in two steps: [025](../modifications/025-centralize-save-keys.md) centralized the
  key names and the legacy fallback while reads/writes still happened in `App`;
  [047](../modifications/047-storage-behind-persistence.md) moved every remaining read and write
  out of `App` and `PhantomEvent`.
- A future persisted setting (e.g. the chosen language, if Translation is picked) should get its
  own key in `SAVE_KEYS` and its own function here, not a new ad-hoc `localStorage` call.