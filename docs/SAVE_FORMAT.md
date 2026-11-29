# Save format

Everything the game keeps on the player's machine lives in the `localStorage` of the game window. A child's progress is in it, so the format is a public contract: it is frozen by tests, and it is never changed without a migration.

All reads and writes go through `src/persistence/profileStorage.js` (keys, plain values, tickets, token) and `src/persistence/profiles.js` with `profileSave.js` (the profile save). No component calls `localStorage` itself: they receive `browserStorage` or an injected storage. Nothing else is stored: no cookie, no `sessionStorage`, no IndexedDB, and the monitoring module (`src/monitoring/`) keeps its data in memory only. The save file that the bug report drawer can export (`buildSaveFile` in `src/domain/ticket.js`) is built from a read of the storage for the report: it is not itself stored. The storage belongs to one origin: the Chrome or Edge window opened by `npm run start:browser` does not share it with the Electron window, so the same player has two separate saves.

The contract is pinned by `src/persistence/profileStorage.contract.test.js` (fixtures of what is really stored, old and current, corrupted ones included). If one of its tests fails, a stored format changed: follow the section "Changing a format" below, do not just edit the test.

## Keys

`N` is the profile number, 1 to 3.

| Key | Content | Owner (writer) | Version | Written by the game |
| --- | --- | --- | --- | --- |
| `heroSkills_v23_pN` | Profile save: JSON `{ skills, theme, stats }` (see below) | `writeProfileSave`, called by `src/hooks/useProfiles.js` | v23 | when the game starts, and on every change of skills, theme, stats, profile, name or parent status (a profile never played gets a save written at startup) |
| `heroSkills_v23_pN_corrupted` | Raw text of a save that could not be read, kept untouched | `backupCorruptedSave`, called by `loadProfile` | v23 | when a save is unreadable |
| `heroSkills_v23` | Legacy save of profile 1, same shape as above or only the skills object | nobody any more | v23 (before profiles) | never; read for profile 1 when `heroSkills_v23_p1` is missing, erased by the reset of profile 1 |
| `currentProfile_v1` | Number of the open profile, as text: `"1"`, `"2"` or `"3"` | `writeProfiles` | v1 | with every save |
| `heroProfileNames_v1` | JSON object `{ "1": "name", "2": "name", "3": "name" }` | `writeProfiles`, `resetProfile` | v1 | with every save |
| `heroParentStatus_v1` | JSON object `{ "1": bool, "2": bool, "3": bool }` | `writeProfiles`, `resetProfile` | v1 | with every save |
| `borderEffect_pN` | Border effect name, plain string (default `solid`) | `writeBorder` | none | when the border changes |
| `borderColor_pN` | Border color, plain string such as `#FFD700` (default) | `writeBorder` | none | when the border changes |
| `phantomEvent_lastSpawn_v1` | Time of the last Phantom, milliseconds since 1970, as a decimal string | `writePhantomLastSpawn`, called by `PhantomEvent.jsx` | v1 | at each Phantom spawn |
| `bugTickets_v1` | JSON list of ticket records, at most 20, the most recent kept (see below) | `addTicket`, `updateTicket`, called by `BugReportDrawer.jsx` | v1 | when a bug report is made or its state changes |
| `bugReportGithubToken_v1` | GitHub token typed by the player, raw text, not JSON | `writeGithubToken`, `clearGithubToken` | v1 | when the player stores or removes it |
| `heroLanguage_v1` | Language of the game, plain string `en` or `fr` (default `en`, an unknown value is read as the default) | `writeLanguage`, called by `src/hooks/useLanguage.js` | v1 | when the player changes the language |

The token is the only secret. It is never copied into a ticket, a save, a log or the monitoring data; the contract tests check it is in no other key.

### Profile save `heroSkills_v23_pN`

```json
{
  "skills": { "math": { "level": 7, "xp": 120, "...": "21 fields, see below" } },
  "theme": "spy",
  "stats": { "totalDeaths": 3, "...": "14 fields, see below" }
}
```

- `skills`: an object keyed by skill id (`cleaning`, `math`, `memory`, `patterns`, `reading`, `writing`). Each skill has exactly these fields: `level`, `xp`, `difficulty`, `earnedBadges`, `mobHealth`, `mobMaxHealth`, `lostLevel`, `currentMob`, `memoryMob`, `patternMob`, `readingMob`, `mathMob`, `writingMob`, `currentMiniboss`, `currentBoss`, `readingMobAura`, `mathMobAura`, `writingMobAura`, `patternMobAura`, `currentMinibossAura`, `currentBossAura`.
- `theme`: theme id, default `minecraft`.
- `stats`: exactly the fields of `getDefaultStats()` in `src/utils/achievementUtils.js`: `phantomsCaught`, `totalMobsDefeated`, `totalBossesDefeated`, `totalMinibossesDefeated`, `totalDeaths`, `uniqueMobsDefeated`, `uniqueBossesDefeated`, `uniqueMinibossesDefeated`, `themeChanges`, `borderChanges`, `battlesThisSession`, `loginDates`, `perfectMemoryGames`, `achievementsUnlocked`.

What the reader accepts (`parseProfileSave`, `buildSkills`), all pinned by tests:

- A save from before a field existed: the missing fields of a skill and of the stats are filled with their defaults, the known ones are kept.
- The old shape where the whole entry is the skills object (no `skills`, `theme`, `stats`).
- Skill ids this version does not know are kept, so a save from a newer version loses nothing.
- A `level` or `difficulty` that is not a positive number becomes 1; a difficulty above the maximum is capped.
- No entry or an empty text: a new game.
- Anything else that is not a save is corrupted: text that is not JSON, a truncated text, `null`, a number, a string, a list, `skills` that is not an object, a skill that is not an object. The raw text is copied to `heroSkills_v23_pN_corrupted`, the profile starts a new game and the player sees a notice. How to restore it is in `docs/RUNBOOK.md`.

### Ticket record in `bugTickets_v1`

```json
{ "id": 3, "state": "opened", "issueUrl": "https://github.com/...", "issueNumber": 12, "ticket": { } }
```

- `id`: integer, `max + 1` of the stored ones, so a number still stored is never reused.
- `state`: one of `pending`, `opened`, `created` (`TICKET_STATES` in `src/domain/ticket.js`).
- `ticket`: the object built by `buildTicket` (`title`, `description`, `category`, `contact`, `createdAt`, `appVersion`, `environment`, `errors`, `saveSummary`, `screenshot` with only its `name` and `type`).
- Anything in the list that is not such a record is dropped when reading; a stored text that is not a list gives an empty list. A full storage makes `addTicket` return `null` instead of throwing.

## Rules

1. Reading a stored value never throws because of its content: it falls back to a default, or keeps the raw text aside (profile save). Only the token reader also catches a storage that refuses to answer; the other readers let that exception through.
2. A profile save that cannot be understood is never overwritten silently: it is copied first.
3. Adding an optional field with a default is a compatible change (see below). Renaming, removing, retyping or reinterpreting a field, or renaming a key, is a breaking change and needs a migration.
4. The key names and the field lists above are asserted by the contract tests. Changing one without updating the tests, this file and a note in `docs/modifications/` is a failed review.

## Changing a format

Compatible change (a new optional field of a skill or of the stats):

1. Add the default where the data is built (`createNewSkill`, `getDefaultStats`); the readers already fill it in for old saves.
2. Add a fixture of a save from before the field to the contract tests and check it loads with the default.
3. Update the field list in `profileStorage.contract.test.js` and in this file.
4. Write the note in `docs/modifications/`.

Breaking change (anything else), for example a save v24:

1. Create a new versioned key (`heroSkills_v24_pN`); never reuse the old name for another shape.
2. Write a pure migration function `migrateV23ToV24(parsedSave)` in `src/persistence/`, with no clock and no randomness, that returns the new shape and never mutates its input.
3. Read order: the new key if it holds a readable save; else the old key, migrated in memory and written to the new key; else a new game. The old key is left in place for at least one release, so going back to the previous version loses nothing but the newest progress.
4. A save that fails to migrate follows the corruption path: raw text kept in `<key>_corrupted`, new game, notice.
5. Tests first, in this order: a fixture of every old shape that exists (the one in this file, the legacy bare one) migrates to the new shape; migrating twice gives the same result; a corrupted old save is kept aside; the contract test of the new key lists its fields.
6. Add the new key to `SAVE_KEYS`, to `resetProfile`, to `readSaveFiles` and to the key list of the contract test; update this file (table, version column, the old key moves to "legacy").
7. Write the note, and the ADR if the change is a design choice.

Migration plan for the next change: no format change is pending. The next one, whatever it is, starts with the checklist above: a compatible change if it only adds an optional field, otherwise the next versioned key (`heroSkills_v24_pN`) with `migrateV23ToV24`, read-then-migrate-then-write, the v23 key kept for one release.

## Known gaps

- The backup of a corrupted save has one slot per profile: a second corruption of the same profile replaces the first (also in `docs/RUNBOOK.md`).
- `writeProfileSave` and `writeProfiles` do not catch a full storage: the exception reaches the effect of `useProfiles`. Tickets and the token do catch it.
- A corrupted `phantomEvent_lastSpawn_v1` (text that is not a number) is read as `NaN`, which makes the Phantom delay `NaN`: not pinned by a test because the wanted behaviour is not decided yet.
- `stats` and `theme` inside a save are merged or read without checking their types; only `skills` is validated.
- The token is stored in clear text in the `localStorage` of the window; anyone with the browser profile can read it.
- A stored object with `stats` but no `skills` and no `theme` is still read as a bare save of skills, with a junk skill named `stats`, unlike `{"theme":"spy"}` which is now corrupted. The game never writes such an entry; the code was not changed.
