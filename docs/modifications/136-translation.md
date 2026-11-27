# 099 - A language switch, with English and French (Translation, partial)

- **Date:** 2026-11-26
- **Commit(s):** `feat(i18n): add a language switch with English and French`
- **Debt item:** D36

## What

- `src/domain/language.js`: the two supported languages and the default.
- `src/constants/texts/en.js`, `fr.js`, `index.js`: one dictionary per language, same shape —
  top bar labels, all 7 skills' fantasy name/action/description, every achievement's
  name/description. See [ADR 0007](../adr/0007-plain-dictionaries-for-translation.md) for why a
  plain object instead of a library.
- `src/persistence/profileStorage.js`: `SAVE_KEYS.language`, `readLanguage`/`writeLanguage`,
  following [ADR 0005](../adr/0005-persistence-behind-one-module.md).
- `src/hooks/useLanguage.js`: reads/writes/exposes the current language and its texts.
- `src/components/ui/LanguagePicker.jsx`: the Globe button + language list in the top bar.
- `App.jsx`, `SkillCard.jsx`, `MenuDrawer.jsx`, `CosmeticsDrawer.jsx`, `AchievementToast.jsx`,
  `useBattleSession.js`: each now prefers the translated text over its hardcoded English default
  (`texts.skills[id]?.fantasyName ?? config.fantasyName`), additive only — no existing field was
  removed, so no existing behavior changed for a player who never switches language.

## Why

Translation was one of the 4 chosen feature missions. The subject asks for a language button and
list in the main menu, at least one real translation, and an architecture that makes a third
language trivial to add later.

## Limits (what this does not do)

Not every string is translated — see the "not done" line in `docs/ACCEPTANCE_CRITERIA.md`'s
Translation section and the Demo Guide. Per-theme flavor text, in-battle question content, and
most drawer body text stay English-only. Each can be migrated with the same additive, fallback-safe
pattern used here, incrementally, without a redesign.

## Proof

- New tests: `src/constants/texts/texts.test.js` (dictionary shape, no missing/empty key, matches
  `SKILL_DATA`/`ACHIEVEMENTS`), `src/hooks/useLanguage.test.js`,
  `src/components/ui/LanguagePicker.test.jsx`, `src/persistence/profileStorage.test.js` (language
  read/write), `src/App.translation.test.jsx` (the real top-bar switch, a card's text changing,
  a battle still opening, the choice surviving a remount, switching back to English).
- One existing characterization test updated deliberately, not loosened: the exact save-format key
  list in `src/App.persistence.test.jsx` now includes `heroLanguage_v1`.
- Full suite: 671 tests pass. `npm run lint`, `npm run format:check` and `npm run build` clean.
