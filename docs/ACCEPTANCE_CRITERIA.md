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

**Today:** not started. `VITE_TRIVIA_API_URL` is already reserved in `src/config.js` for this.
Board: "À faire".

**Acceptance criteria**

- [ ] Trivia appears as a 7th skill card, using the same shell as the others (`SkillCard` +
      `card/*`: same difficulty picker, battle info panel, fonts, buttons, borders)
- [ ] Questions come from the configured API; a missing/failed API call fails gracefully (no
      crash, a visible message) — following the project's "no silent errors" rule (D28)
- [ ] All 6 existing skills still work exactly as before with Trivia present but unlinked —
      the full existing test suite (500+ tests) stays green
- [ ] (New game+) Trivia contributes real levels/XP through `domain/battle.js`, has at least one
      achievement in `constants/achievements.js`, and at least one collectible tied to a level
      milestone
- [ ] (New game+) A player cannot tell Trivia apart from the original 6 skills by look or feel
- [ ] A short doc ("how to add a new game") exists, naming every file a new game must touch

**How we measure it**

- 100% line coverage on the new trivia code (domain rules + API wrapper), ≥80% on any existing
  file touched — same gate the CI already enforces (`scripts/diff-coverage.mjs`)
- Manual check: play a Trivia round, then unplug the network and confirm no crash
- Regression: `npm test` stays green before and after

## Themes

**Subject asks:** fix the received theme bugs (not every image changes, mini-games aren't themed,
sizes are inconsistent), add 2 new themes, add a scrollbar to the theme menu once there are more
themes than fit, standardize image sizes so switching never deforms or shifts the layout, theme
the mini-games too (not just backgrounds), theme the music/sounds, and document how a
non-technical person adds a theme. Any Minecraft-named value that can't be re-themed should get a
generic name instead, justified at the defense.

**Today:** 4 themes exist in `constants/gameData.jsx` — `minecraft` (original), `kpop`, `pokemon`,
`spy` — already more than the 2 required. `kpop` and `pokemon` have a roster (`themeRosters.js`)
and partial mob art (089, 088); `spy`'s `assets.roster` and `assets.mobs` are still empty `{}` —
not actually playable yet. `docs/DEBT.md`: D33 (themes, Pinned), D34 (sounds not themed,
Identified), D35 (Minecraft branding hardcoded, Identified) are all still open. Board: "En cours".

**Acceptance criteria**

- [ ] Switching theme changes background, logo, card-back, and **every** mob's image and name for
      every skill — no leftover Minecraft mob under another theme
- [ ] The memory game (and any other mini-game with per-theme art) shows the active theme's
      assets, not hardcoded ones
- [ ] All theme assets share one aspect ratio — no layout jump or stretched image when switching
- [ ] The theme picker scrolls once themes don't fit the screen (true today at 4 themes)
- [ ] `soundManager.js` plays the active theme's music/SFX, not one fixed set (closes D34)
- [ ] At least 2 non-original themes are fully playable end to end — `spy` needs its roster/mobs
      filled in, or should be dropped if it stays incomplete
- [ ] A doc exists explaining how to add a theme without touching code logic: which files to
      edit, which asset folder to drop images in — written for someone who isn't a developer
- [ ] Any Minecraft-named value that resists re-theming is renamed to something generic, with the
      reason written down (D35)

**How we measure it**

- A per-theme visual checklist: switch to each of the 4 themes, confirm background/logo/mobs/
  sounds/memory-game art all changed and nothing is stretched or missing
- Unit tests on the theme-resolution helpers (`cardStyle.js`, `mobDisplayUtils.js`) ≥80% on
  changed lines
- D33, D34, D35 flip from Pinned/Identified to Done in `docs/DEBT.md` once closed

## Translation

**Subject asks:** add a language switch in the main menu (a button/input) listing the available
languages, ship a translation into at least one other language, and avoid hardcoding strings so
that adding a third language later is trivial — not a rewrite.

**Today:** no translation system exists anywhere in `src/` (confirmed by search — zero hits for
i18n/locale/translation). Every UI string is a literal written in English directly in the
components. Board: "À faire". `docs/DEBT.md` D36: Identified.

**Acceptance criteria**

- [ ] A language picker (button or dropdown) is visible in the main menu, listing at least English
      + 1 other language
- [ ] Every player-facing string goes through one translation module instead of being written
      literally in a component — same "one door" shape as `domain/random.js`, `domain/clock.js`,
      `utils/soundManager.js`: everyone calls a function, one module decides the real value
- [ ] The chosen language persists across reloads, through `src/persistence/*` like the rest of
      the save data — not a new one-off `localStorage` key
- [ ] Adding a third language needs one new data file and zero component changes — provable by
      actually adding a dummy third language for at least one string during review
- [ ] After migration, no component hardcodes an English string directly (spot-checked; a lint
      rule enforcing this, like the ones for `Math.random`/`new Audio`, is a nice-to-have but not
      required for this task)

**How we measure it**

- 100% coverage on the new translation module (lookup + fallback), ≥80% on any component file
  touched to use it
- Manual check: switch language, walk through menu, drawers, modals and one battle screen —
  every visible string should change
- D36 flips from Identified to Done in `docs/DEBT.md` once closed

## Common rule for all 4

Per the subject: full coverage on new code, ~80% on modified lines — already gated in CI via
`scripts/diff-coverage.mjs` and the thresholds in `vite.config.js`. Every feature PR should name
which criteria above it closes, and update the matching `docs/DEBT.md` item's status. One
`docs/modifications/` note per PR, same as every other change in this project.
