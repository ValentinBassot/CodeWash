# 0007 - Translations are plain dictionaries, one per language, not a library

- **Date:** 2026-11-26
- **Status:** Accepted
- **Debt item:** D36

## Context

The Translation mission needs a language switch and at least one real translation, without
hardcoding strings so a third language stays trivial to add. The project already has a precedent
for grouping a feature's player-facing strings in one file,
`src/constants/bugReportTexts.js` (feature/bug-reporting branch): a plain exported object, nested
by UI section, with functions for strings that need a value interpolated (e.g. a count or a name).

Two options: pull in an i18n library (`react-i18next`, `react-intl`...), or extend the same plain
pattern already in the codebase to cover multiple languages.

## Decision

`src/constants/texts/en.js` and `fr.js` each export a `TEXTS` object with the exact same shape;
`src/constants/texts/index.js` combines them into `ALL_TEXTS = { en, fr }`. `src/domain/language.js`
lists the supported languages (`LANGUAGES`, a `{ code, name }` pair per language) and the default.
`src/hooks/useLanguage.js` reads/writes the choice through `src/persistence/profileStorage.js`
(new `SAVE_KEYS.language`, following [ADR 0005](0005-persistence-behind-one-module.md)) and
returns `{ language, setLanguage, texts: ALL_TEXTS[language] }` — components read `texts.<section>`
directly, no lookup function, no key-string indirection (`t('some.key')`) to keep typos from
compiling silently.

No library: the project has no other runtime dependency for plain data lookup, and a dictionary
swap is literally what the only two languages need. `src/constants/texts/texts.test.js` is the
safety net a library would otherwise provide: it fails if a key exists in `en` but not in `fr` (or
the other way around), and if any added skill or achievement doesn't have a `texts.en` entry
matching its hardcoded default.

## Consequences

- Adding a third language is one new file (`src/constants/texts/<code>.js`) plus one line in
  `index.js` and `LANGUAGES` — no component changes.
- Existing components keep their hardcoded English field as the safe default
  (`texts.skills[id]?.fantasyName ?? config.fantasyName`): language only overrides what has a
  translation today. This is why the migration could stay additive — no existing test asserting an
  English string had to change behavior, only the one test pinning the save-format keys (`heroLanguage_v1`
  added).
- Not every string in the game is covered yet: skill fantasy names/actions/descriptions and
  achievement names/descriptions are, but theme flavor text (mob/boss names per theme), in-battle
  question content (math problems, reading words), and most drawer body text are still English
  only. Each is a safe, additive follow-up with the same pattern — see `docs/DEBT.md` D36.
- Translating the interface does not translate what the player says or writes: the microphone is
  kept on `en-US` (`src/hooks/useVoiceListener.js`), the reading and writing word lists are
  English, and the Trivia questions come in English from the API. In the French interface those
  games still ask for English words. This is a product decision recorded here, not a missing key:
  changing it needs a recognition language per game and word lists per language.
- A key missing from a language falls back to the English text (`withEnglishFallback` in
  `src/constants/texts/index.js`), on top of the parity test that fails when a key is missing.
