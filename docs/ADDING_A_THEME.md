# Adding a new theme (no coding experience needed)

A "theme" re-skins the whole game: background, logo, the little creature ("mob") shown on each
skill card, and the names of each skill's boss. You do **not** need to know how to program to add
one — follow the steps below. Ask a developer only for the one-time setup the first time you try
this.

## What you need before starting

- One background picture for the theme (what players see behind the menu).
- One small logo picture.
- A square-ish picture for each skill's "mob" — by default there are 7 skills (Reading, Math,
  Writing, Cleaning, Memory, Patterns, Trivia), each needs its own mob picture, plus one for the boss of
  each skill.
- A short name for the theme (e.g. "Space Explorers").

All pictures should be roughly the same shape (square or near-square) and similar file size to the
existing ones, so nothing looks stretched or squashed when a player switches theme.

## Step by step

1. **Put the pictures in the right folders.**
   - Background and logo go in `public/assets/themes/`. Name them after your theme, e.g.
     `space.png` and `space_logo.png`.
   - Mob pictures go in a new folder `public/assets/mobs/<your-theme-id>/`, e.g.
     `public/assets/mobs/space/`. Use simple lowercase names with no spaces, e.g.
     `robot.png`, `comet.png`.

2. **Open `src/constants/gameData.jsx`.** Find `THEME_CONFIG` — it's an object, one
   entry per existing theme, each under its theme id as the key (`minecraft`, `kpop`, `pokemon`, `spy`). Copy one of them (the
   `minecraft` one is the most complete example) and change:
   - The key (e.g. `space:`) — this is the internal id, lowercase, no spaces.
   - `name`: the name shown to players (e.g. `'Space Explorers'`).
   - `style.backgroundImage`: the path to your background picture.
   - `assets.logo` and `assets.cardBack`: the paths to your logo and card-back pictures.
   - `assets.mobs`: one line per skill mob, each pointing to one of your pictures
     (`Reading: 'assets/mobs/space/comet.png'`, and so on — the names on the left don't have to
     match real-world creatures, they're just labels used in the game's text).
   - `skills`: for each of the 7 skills, give a themed `name` (shown instead of "Reading", "Math"...)
     and a themed `boss` name.

3. **Add your theme to the picker.** In the same file, find `THEMES_LIST` just below
   `THEME_CONFIG` and add one line for your theme: its id, its display name, and the path to the
   background picture (used as the small thumbnail in the theme menu).

4. **Open the game and check.** Run the game (ask a developer to run `npm run dev` if you don't
   have it set up), open the sparkles icon (top-left) → your new theme should appear in the list.
   Click it and look at every skill card: if a mob picture is missing or looks wrong, that's the
   only thing left to fix — the game will show a placeholder instead of crashing.

## If you have many mob pictures of the same style (optional, for developers)

For themes with a lot of similarly-named pictures (like the Pokemon and K-Pop themes), there's a
shortcut in `src/constants/themeRosters.js` that builds the mob list automatically from a plain
list of names instead of writing each path by hand. Look at the existing `pokemon` and `kpop`
entries there for the pattern.

## Known limits today

- Sounds and music are **not yet** tied to the theme (every theme currently shares the same sound
  effects) — see `docs/DEBT.md` item D34.
- Mini-games that show mob art directly (not through a skill card) may still need a developer to
  wire up the new theme's pictures — check each mini-game after adding a theme.
- The `spy` theme shipped without its own mob pictures yet; it's a live example of a theme entry
  that exists in `THEME_CONFIG` but still needs real art before it's fully playable.
