# 134 - K-Pop and Pokemon get a working card back, Spy is hidden until it has art, two Minecraft-only terms are renamed

- **Date:** 2026-11-25
- **Commit(s):** `fix(themes): fall back missing card backs, hide the unfinished spy theme, rename Minecraft-only terms`
- **Debt item:** D33, D35

## What

- `gameData.jsx`: the K-Pop and Pokemon themes pointed to `kpop_memorycard.jpg` and
  `pokemon_memorycard.jpg`, neither of which exists — the memory game showed a broken-image
  placeholder for every card back in those themes. Both now reuse the existing
  `assets/themes/memorycard.jpg`.
- `THEMES_LIST` no longer lists `spy`: it has no logo, no card back, and no mob roster/art at all
  (confirmed: the folder `public/assets/mobs/spy/` doesn't exist). Picking it would have shown
  broken images everywhere. Its entry in `THEME_CONFIG` is untouched, so a save that already
  recorded `theme: 'spy'` still loads correctly — it's just not offered to new players until it
  has real art. Its background path, which incorrectly pointed at `minecraft.png`, is now
  `spy.png` (the file that actually exists), so whoever finishes this theme starts from a correct
  base.
- Two terms that only mean something in Minecraft are renamed, text only: the `Netherite` badge
  tier is now `Titanium` (gameData.jsx, App.jsx, CosmeticsDrawer.jsx), and the `Nether Portal`
  border effect is now `Void Portal`. Checked first that no save data stores these strings: only
  numeric tier indices (`earnedBadges: [1, 2, ...]`) are persisted — the names are computed at
  render time, so this is a text-only, save-compatible change. Image files and their internal
  path keys keep their old names (`netherite_badge.png`) since they're not player-visible.
  Other tier names (Wood, Stone, Gold, Iron, Emerald, Diamond, Obsidian) are common English words
  also used generically in countless non-Minecraft games, so they were left as is.

## Why

Subject requirement: "fix those problems" (themes) and, separately, "if you find some hardcoded
values that are Minecraft-themed... pick more standard names." Shipping a theme with no art is
worse than not offering it yet, and `Netherite`/`Nether Portal` are Minecraft-specific inventions
(not generic materials) that would look wrong under any other theme.

## Proof

- `gameData.test.js`: the two KNOWN DEBT tests were tightened to match — D33's test now expects
  exactly 2 missing files (both Spy's) instead of 4, and a new test asserts `THEMES_LIST` has 3
  ids while `THEME_CONFIG` keeps a 4th (`spy`) not yet shown.
- Full suite: 608 tests pass, `npm run lint` and `npm run format:check` clean on the whole repo.
