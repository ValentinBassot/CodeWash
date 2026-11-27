# 133 - A visible scrollbar on the theme list

- **Date:** 2026-11-25
- **Commit(s):** `fix(themes): show a visible scrollbar on the theme list`
- **Debt item:** D33

## What

- `CosmeticsDrawer.jsx`: the "Theme Select" grid is now its own scrollable area
  (`max-h-56 overflow-y-auto`) instead of relying on the whole drawer's scroll.
- `index.css`: new `.scrollbar-visible` utility (thin, yellow-tinted, cross-browser via
  `scrollbar-color`/`scrollbar-width` and the WebKit `::-webkit-scrollbar*` pseudo-elements),
  applied to that grid only.

## Why

The subject explicitly asks for a scrolling bar once more themes don't fit the menu. The whole
drawer already scrolled, but through `.scrollbar-hide`, which hides the scrollbar on purpose — so
nothing told a player (especially a child) that more themes existed below the fold. Themes now
have their own visible scroll area; Border Effects below keep the existing (intentionally
unobtrusive) drawer-level scroll.

## Limits

- Still 2-column grid, unchanged thumbnail size/aspect ratio — this note only covers the
  scrollbar. Standardizing image sizes and documenting "how to add a theme" are separate items
  (D33), see `docs/ADDING_A_THEME.md`.

## Proof

- Full suite: 608 tests pass (`npm test`), `npm run lint` and `npm run format:check` clean.
- No existing test asserted on the `scrollbar-hide` class or the grid's container, so none needed
  updating; visual check: resize the window short enough that 4 themes don't fit — the scrollbar
  now shows.
