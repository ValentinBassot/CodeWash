# 199 - The settings, cosmetics and achievements drawers are translated into French

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** D36 (no translation system: the texts of the interface are written in English in the code)

## What

- `src/constants/texts/en.js` and `fr.js` have three new sections, `settings` (with `profile`), `cosmetics` and `menu`, with the same keys in both languages (the parity test checks it). The French covers the titles, the audio section, the danger zone, the profile card (Parent, level, skill proficiency), the names and descriptions of the 15 border effects, the badge names and the unlock messages, the achievements headings, the skill names and the tier names.
- `SettingsDrawer`, `ProfileCard`, `CosmeticsDrawer` and `MenuDrawer` take a `texts` prop whose default is the English dictionary, as `TriviaGame` does, so every existing test is unchanged. `App.jsx` passes `texts.settings`, `texts.cosmetics` and `texts.menu`.
- `src/App.translation.drawers.test.jsx`: the three drawers rendered in French (no English title left, 3 profile cards translated, effects and badges), and the dictionaries checked for effects, badges, skills and tiers.

## Why

- With the language set to French, these three drawers were still in English (found by opening each drawer and reading its text). The Translation feature asks for no text written in the code.

## Limits

- The names of the achievements and their descriptions were already translated through `achievementTexts`; the tier names of tiered achievements (Bronze, Silver, ...), the loading screen, the death overlay and the reset confirmation are not.
- The names of the themes (Minecraft, K-Pop Demon Hunters, Pokemon) are proper names and stay the same. The effect names are an adaptation, not a literal translation.
- The bug report and the health drawers are translated by note 198.

## Proof

- `npm run lint`, `npm run format:check` and `npm run test:coverage` pass (see the commit).
- With `heroLanguage_v1` set to `fr`, the three drawers show no English title or label (5 tests).
