# Classroom runbook — what to do when it breaks in the middle of a school day

For whoever is running the robots' class when Level Up RPG misbehaves. The first part needs no
developer skills — try it in the classroom, right now. The last section ("For the dev on duty")
is for the person who gets the message afterwards.

## Quick triage

| Symptom | Try this first |
|---|---|
| Game won't open at all | [1](#1-the-game-wont-open) |
| Game is open but frozen / white screen | [2](#2-the-game-is-frozen-or-crashed-mid-session) |
| Red banner: "Your saved game could not be read" | [3](#3-your-saved-game-could-not-be-read) |
| Amber banner about the microphone, or Reading doesn't hear the player | [4](#4-the-reading-game-doesnt-hear-the-player) |
| No music or sound effects | [5](#5-no-sound) |
| A kid opens the game and sees someone else's progress, or "LV. 0" on a profile they've played | [6](#6-wrong-profile-or-lost-progress) |
| Need to wipe a profile and start over | [7](#7-resetting-a-profile) |
| Anything else | [8](#8-nothing-above-worked) |

## 1. The game won't open

1. Close it completely (not just minimize) and double-click the `.exe` again.
2. If a terminal/console window flashes and disappears: the launcher likely hit an environment
   problem. If you're a developer running from source, run `npm run doctor` — it names the exact
   problem and the fix (wrong Node version, `ELECTRON_RUN_AS_NODE` set by a VS Code terminal...).
3. If it's the packaged `.exe` and this is new (worked yesterday): someone may have shipped a
   broken build. Go to [step 8](#8-nothing-above-worked) — download the previous release instead
   for today's classes.

## 2. The game is frozen or crashed mid-session

1. Nothing is lost yet: **the game saves after every action** (level up, defeat, settings
   change), not just on exit. Closing and reopening the game resumes exactly where the player
   was.
2. Close the window (native close button, or Alt+F4 / Cmd+Q) and relaunch the `.exe`.
3. If it freezes again on the same action for the same player: note exactly what they were doing
   (which skill, which difficulty, reading/typing, any error text) — that's what the dev on duty
   will need. Move the player to a different skill or profile for now.

## 3. "Your saved game could not be read"

This exact message means the game found a corrupted save, already protected it, and started a
fresh game automatically — this is the save system working as intended, not a new problem.

1. Click OK and keep playing; a new game was started for that profile.
2. The corrupted save is **not deleted**, it's kept as a backup (the game writes it under a
   `..._corrupted` key before replacing it). The dev on duty can recover it if the lost progress
   matters — see below.
3. If this happens repeatedly for the same profile in the same session, that profile's save may
   be stuck in a bad state — switch to another profile and flag it for the dev team.

## 4. The reading game doesn't hear the player

1. The amber banner tells you which case it is:
   - *"The microphone is blocked"* → the OS denied microphone access. On the packaged app, the
     game itself opens the system privacy settings for you — turn the microphone on for this app,
     then **close and reopen the game** (permission changes need a restart).
   - *"No microphone was found"* → no mic is plugged in/working on this machine.
2. Either way, **the player isn't stuck**: every reading challenge can also be typed instead of
   spoken (a text box is always shown next to the mic button). Tell the player to type the word.
3. Speech recognition only works in a Chromium-based runtime (the packaged app, or Chrome/Edge in
   `npm run dev`) — it will never work in Safari or Firefox.

## 5. No sound

1. Check the computer's own volume first (muted OS, muted app) — the most common cause.
2. If the OS volume is fine but one specific sound effect never plays, it might be a known
   asset-path bug — check `docs/DEBT.md` items D30/D32 before assuming it's new.
3. Missing sound never blocks gameplay — the game keeps working silently, so this is low priority
   mid-class; fix it after the session.

## 6. Wrong profile or lost progress

1. Check which of the 3 profile slots is selected (Settings → profile switch) — a common mistake
   is a different kid continuing on someone else's slot.
2. Each profile's save is independent (`heroSkills_v23_p1/p2/p3`); switching slots never touches
   another slot's data.
3. If a profile that was definitely played before shows "LV. 0" / a fresh game: see
   [§3](#3-your-saved-game-could-not-be-read) — likely a corrupted save that silently reset.

## 7. Resetting a profile

Settings drawer → Reset. This asks for a typed confirmation (`DELETE`) specifically so it can't
happen by accident from a stray click — a child cannot reset their own progress without typing
the word.

## 8. Nothing above worked

1. Write down: what the player was doing, the exact error text if any, which profile/skill, and
   whether it's one machine or every machine in the room.
2. Keep teaching with what works: switch the affected kid to a different skill, a different
   profile, or (if the whole app is down) pause that robot's Level Up RPG session for the day —
   the rest of the AI Professor Environment curriculum doesn't depend on it.
3. Send the notes above to the dev on duty (see below). This is exactly the kind of report the
   Bug Reporting feature (if shipped) is meant to collect automatically.

## For the dev on duty

- **Previous working version**: every push to `main` publishes a GitHub Release with the portable
  `.exe` attached, tagged `v<run-number>` (`.github/workflows/ci.yml`, `release` job). If the
  latest build is broken, download the previous tag from the repo's Releases page and hand that
  `.exe` out instead while you fix `main`.
- **Reproduce locally**: `npm run dev` opens the game in a browser with devtools and hot reload —
  faster to debug than the packaged app (which blocks devtools in production,
  `electron/main.cjs`).
- **Recovering a corrupted save**: the raw JSON is still in that profile's `localStorage` under
  `heroSkills_v23_p<id>_corrupted` (`SAVE_KEYS.corruptedBackup` in
  `src/persistence/profileStorage.js`). Read it from the browser/Electron devtools console
  (`localStorage.getItem('heroSkills_v23_p1_corrupted')`) to see what was lost.
- **Check for a known issue first**: `docs/DEBT.md` §7 lists every known residual bug with its
  risk and status — a "new" crash might already be D30, D45, etc. with a pinned test and a known
  cause.
- **Environment problems**: `npm run doctor` catches the two most common ones (old Node/npm,
  `ELECTRON_RUN_AS_NODE` set by VS Code) with the exact fix. The README's Troubleshooting table
  covers the rest.
- **Before pushing a fix**: CI blocks a merge on a failing test, lint error, or coverage drop (see
  [README.md → Continuous integration](../README.md#continuous-integration)) — if it's green on
  the PR, it won't break the next class the same way.
