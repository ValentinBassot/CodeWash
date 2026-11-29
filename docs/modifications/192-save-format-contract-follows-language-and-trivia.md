# 192 - The save format contract follows the language key and the Trivia skill

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** D68 (the contract tests of note 141)

## What

- The contract tests of the save format (note 141) pinned six skills and ten keys. This branch adds the Trivia skill (a seventh skill in every save) and the key `heroLanguage_v1` (the language of the game). Three tests failed after the merge, as they are meant to when a format changes.
- `src/persistence/profileStorage.contract.test.js`: the key list holds `language`, the skills list holds `trivia`, a profile never played starts at total level 7, and a new test pins `heroLanguage_v1` (the plain code `en` or `fr`, any other value read as `en`).
- `docs/SAVE_FORMAT.md`: a row for `heroLanguage_v1`.

## Why

- A new skill in the save and a new key are exactly the changes that the contract tests exist to make visible: the save of a player with six skills is still read (the missing skill starts as a new one), so no migration is needed.

## Limits

- No migration was written: `buildSkills` fills a missing skill with a new one, which the contract tests of note 141 already pin ("a save from before a field existed").

## Proof

- `npm run test:coverage`, `npm run lint`, `npm run format:check` and `npm run build` pass; see the commit.
