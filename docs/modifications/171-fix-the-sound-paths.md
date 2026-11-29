# 171 - The UI and mob sounds play, and a test checks that their files exist

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** D30 (UI and mob sounds sit in nested folders: none of them plays)

## What

The 8 UI sounds and the mob sounds were stored in `public/assets/sounds/ui/ui/` and `public/assets/sounds/mob/mob/`, while `soundManager.js` looks in `ui/` and `mob/`. They are moved with `git mv` (52 mob folders and 8 UI files, history kept), so the paths of the code are now right and no code path had to change for them.

`soundManager.js` also changes in three ways:

- A table `MOB_SOUND_FILES` lists the sounds (hurt, death, say) that exist for each mob folder. A sound that does not exist (for example the death of the Slime or the hurt of the Spider) is skipped instead of asking the browser for a missing file.
- Four fighting mobs had no folder and stayed silent: Bogged and Parched use the skeleton sounds, Breeze uses the blaze sounds, Herobrine uses the wither skeleton sounds. These are the closest existing mobs, not the real sounds.
- The entries of Witch, Warden and Creaking are removed: they pointed to folders that do not exist.

## Why

Both nested folders came with the original assets. None of the UI and mob sounds played since the first version (register item D30). The two tests that pinned the bug ("KNOWN DEBT D30") are replaced by the guard below.

## Limits

- Nobody listened to the sounds: only the files and the paths are checked, not that a sound is the right one or that it plays in a browser. The mobs that borrow a folder are a choice to be heard and confirmed.
- Still silent: the hurt of Phantom and Spider, the death of Ender Dragon, Magma Cube and Slime, and every sound of Witch, Warden and Creaking. No file exists for them.
- D32 (the paths of `BASE_ASSETS.audio` in `gameData.jsx`: memory, success, damage sounds, 10 missing files) is not treated: that file belongs to another change.
- The 201 MB of WAV files (D38) are untouched.

## Proof

- Test first: the new tests "every UI sound file exists on disk" and "every mob sound that plays is a file that exists on disk" failed on the old code (8 of 8 UI files missing, and every mob sound asked for a missing file), then pass after the move.
- `soundManager.test.js` stays in the suite as the guard: a sound path of the UI, of a fighting or friendly mob, that points to a missing file fails the build.
- Before: 0 of 8 UI sounds and 0 mob sounds resolved to a file. After: 8 of 8 UI sounds, and the 96 mob sounds of the table (hurt, death, say) all exist.
- Number of files in `public/assets/sounds`: 121 before and after (they only move).
- Production bundle: the `App` chunk goes from 178.20 kB to 179.45 kB (the table of mob sounds), the rest is unchanged.
