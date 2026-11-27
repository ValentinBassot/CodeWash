# Acceptance criteria & measurement — the 4 chosen features

The subject requires picking 4 missions from: Performance, Bug Reporting, Translation, Themes,
New game, New game+. We picked **New game (trivia) + New game+, Themes, Translation** (3 board
cards, New game and New game+ tracked together since New game+ only makes sense once New game
exists).

For each one: what the subject asks, what "done" means in testable terms, how we measure it, and
where the code stands today. Each PR for a feature should check off the criteria it closes and
reference this file + the `docs/DEBT.md` item it affects (D33-D36 for Themes/Translation).

## New game (trivia) + New game+

**Subject asks:** integrate a trivia mini-game (using the given API) alongside the existing 6
skills, UI consistent with them, without breaking achievements/levels for the others even if
trivia isn't wired into those systems yet (New game). Then (New game+, only after New game ships)
fully wire it into achievements and levels, with no visible difference from the original 6 skills,
and document how to add another game in the future.

**Today:** shipped. Trivia is the 7th skill (`SKILL_DATA`), uses `opentdb.com` by default
(overridable via `VITE_TRIVIA_API_URL`), and is fully wired into levels/XP/badges/achievements —
no "unlinked" intermediate state was needed (see `docs/ADDING_A_GAME.md` for why: the existing
battle/persistence/achievement systems are already generic over `SKILL_DATA`).

**Acceptance criteria**

- [x] Trivia appears as a 7th skill card, using the same shell as the others (`SkillCard` +
      `card/*`: same difficulty picker, battle info panel, fonts, buttons, borders)
- [x] Questions come from the configured API; a missing/failed API call fails gracefully (no
      crash, a visible "Couldn't load trivia questions" message + Retry button) — no silent errors
      (D28)
- [x] All 6 existing skills still work exactly as before with Trivia present — full suite green
      (700 tests)
- [x] (New game+) Trivia contributes real levels/XP through `domain/battle.js` (unmodified —
      generic), has a dedicated achievement (`trivia_scholar` in `constants/achievements.js`), and
      collectibles at the same level milestones as every other skill (the existing badge/loot-box
      system, also unmodified)
- [x] (New game+) A player cannot tell Trivia apart from the original 6 skills structurally: same
      components, same hit/mistake/level-up code paths, verified by `App.trivia.test.jsx`
      asserting the exact same damage/XP numbers as `App.battle.test.jsx`'s math battle
- [x] A short doc ("how to add a new game") exists: `docs/ADDING_A_GAME.md`

**How we measure it**

- 100% line/function/branch coverage on the new trivia code (`domain/trivia.js`, `io/triviaApi.js`,
  `hooks/useTriviaQueue.js`, `components/skills/games/TriviaGame.jsx`) — all fully unit-tested
- Full suite: 700 tests pass (71 test files, measured on 2026-11-27), `npm run lint` and
  `npm run format:check` clean
- Global coverage measured on 2026-11-27: 94.04% statements / 87.86% branches / 91.91% functions /
  94.83% lines — above every threshold in `vite.config.js`
- Manual check still recommended: play a Trivia round in `npm run dev`, then disable the network
  and confirm the Retry flow (automated tests mock the fetch, they don't prove the real
  `opentdb.com` endpoint is reachable from every network)

## Themes

**Subject asks:** fix the received theme bugs (not every image changes, mini-games aren't themed,
sizes are inconsistent), add 2 new themes, add a scrollbar to the theme menu once there are more
themes than fit, standardize image sizes so switching never deforms or shifts the layout, theme
the mini-games too (not just backgrounds), theme the music/sounds, and document how a
non-technical person adds a theme. Any Minecraft-named value that can't be re-themed should get a
generic name instead, justified at the defense.

**Today:** 3 themes are offered to players — `minecraft` (original), `kpop`, `pokemon` — all fully
playable end to end (mobs, roster, memory card back). A 4th, `spy`, exists in `THEME_CONFIG` but
is deliberately kept out of `THEMES_LIST`: no logo, no card back, no mob art exist for it at all.
`docs/DEBT.md`: D33 (themes, In progress — 2 of 4 missing assets fixed, scrollbar added, spy
hidden), D34 (sounds not themed, still Identified — no per-theme audio exists), D35 (Minecraft
branding, In progress — the two unambiguously Minecraft-only terms renamed, generic material
names like Wood/Gold/Diamond kept since they're not Minecraft-specific). Board: "En cours".

**Acceptance criteria**

- [x] Switching theme changes background, logo, card-back, and every mob's image/name — true for
      the 3 offered themes; `spy` stays hidden until it has the same
- [x] The memory game shows the active theme's card back, not a broken placeholder (fixed: K-Pop
      and Pokemon now fall back to the shared `memorycard.jpg`)
- [ ] All theme assets share one aspect ratio everywhere they render, not just the picker
      thumbnails — not audited beyond the picker yet
- [x] The theme picker has its own visible, scrollable area (133)
- [ ] `soundManager.js` plays the active theme's music/SFX, not one fixed set (D34) — **blocked**:
      no per-theme audio files exist in the repo; needs real audio assets, not a code change
- [x] At least 2 non-original themes are fully playable end to end (K-Pop, Pokemon); `spy` is
      dropped from the picker until it's finished, per this very checklist's own fallback clause
- [x] A doc exists explaining how to add a theme without touching code logic
      (`docs/ADDING_A_THEME.md`)
- [x] The two Minecraft-only invented terms (`Netherite`, `Nether Portal`) are renamed
      (`Titanium`, `Void Portal`); generic material words (Wood, Stone, Gold, Iron, Emerald,
      Diamond, Obsidian) are kept since they're common words, not Minecraft-specific — justified
      in `docs/modifications/134-theme-assets-and-branding.md`

**How we measure it**

- A per-theme visual checklist: switch to each of the 3 offered themes, confirm background/logo/
  mobs/memory-game art all changed and nothing is broken — done, see 134
- `gameData.test.js`'s two `KNOWN DEBT` tests were tightened to match what's actually fixed
  (D32/D33), not left to silently pass
- Full suite: 700 tests pass (measured on 2026-11-27), lint and format clean on the whole repo
- D33 and D35 moved from Pinned/Identified to **In progress** (not Done — image-size audit and
  Minecraft branding in achievements.js/UI texts beyond the two renamed terms are still open).
  D34 stays Identified: genuinely blocked on missing audio assets, not something code can fix.

## Translation

**Subject asks:** add a language switch in the main menu (a button/input) listing the available
languages, ship a translation into at least one other language, and avoid hardcoding strings so
that adding a third language later is trivial — not a rewrite.

**Today:** shipped, partially. English and French both exist (`src/constants/texts/en.js`,
`fr.js`), switchable from a Globe button in the top bar, persisted like the rest of the save
(`src/persistence/profileStorage.js`). Translated: the top bar's accessible labels, all 7 skills'
fantasy name/action/description, every achievement's name/description, and the Trivia loading and
error messages. Not yet translated:
theme flavor text (per-theme skill/mob/boss names), in-battle question content (math problems,
reading words, writing prompts), and most drawer body text. The voice recognition stays on English (`en-US`) and the reading and
writing word lists and the Trivia questions are English whatever the language (ADR 0007).
`docs/DEBT.md` D36: In progress (136).

**Acceptance criteria**

- [x] A language picker (button) is visible in the top bar, listing English and French
- [x] Translated strings go through one dictionary lookup (`texts.<section>`), not literals —
      see [ADR 0007](adr/0007-plain-dictionaries-for-translation.md) for why this is a plain
      object per language rather than a `t('key')` function, and why that's still "no hardcoding"
      in the sense that matters: adding a language touches no component
- [x] The chosen language persists across reloads, through `src/persistence/profileStorage.js`
      (`SAVE_KEYS.language`), the same pattern as every other saved setting
- [x] Adding a third language needs one new file (`src/constants/texts/<code>.js`) + one line in
      `index.js`/`LANGUAGES` — `texts.test.js` fails loudly if its keys don't match `en`'s
- [ ] Every player-facing string is translated — **not done**: only the top bar, skills, and
      achievements are; theme flavor text and in-battle content stay English-only for now (same
      safe pattern can be applied incrementally, see ADR 0007's consequences)

**How we measure it**

- `src/constants/texts/texts.test.js`: every language has exactly `en`'s keys, no empty strings,
  and both dictionaries are checked against the live `SKILL_DATA`/`ACHIEVEMENTS` values so a
  future skill or achievement can't silently ship without an English entry
- `src/App.translation.test.jsx`: switches language through the real top-bar button, checks the
  top bar and a skill card's text change, a battle still opens and works, the choice survives a
  remount, and switching back to English restores the originals
- Full suite: 700 tests pass (measured on 2026-11-27), lint/format clean
- D36 moved from Identified to **In progress** in `docs/DEBT.md` (136) — not Done, since the
  translation isn't exhaustive yet (see the unchecked criterion above)

## Common rule for all 4

Per the subject: full coverage on new code, ~80% on modified lines — already gated in CI via
`scripts/diff-coverage.mjs` and the thresholds in `vite.config.js`. Every feature PR should name
which criteria above it closes, and update the matching `docs/DEBT.md` item's status. One
`docs/modifications/` note per PR, same as every other change in this project.
