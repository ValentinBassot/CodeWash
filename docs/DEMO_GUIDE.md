# Demo & usage guide — the added features

How to show the system to someone in a few minutes, and how a player discovers and uses each of
the 4 chosen feature missions (see `docs/ACCEPTANCE_CRITERIA.md`). Written progressively: the
section for a feature gets filled in as part of that feature's own pull request, not written the
night before the defense (the Scout Rule again).

## Status at a glance

| Feature | Status | Section |
|---|---|---|
| Themes | In progress — partially usable today | [below](#themes) |
| Translation | In progress — partially translated | [below](#translation) |
| New game (trivia) + New game+ | Shipped | [below](#new-game-and-new-game-trivia) |

## 2-minute demo script (works today, no feature needed)

1. `npm start` (or `npm run dev`) — pick a profile on the first screen.
2. Point out the top bar: the gear icon opens **Settings** (profile switch, parental gate), the
   sparkles icon opens **Themes & Cosmetics** (see [Themes](#themes) below).
3. Click a skill card (e.g. Math), pick a difficulty, play one round — show a correct answer
   (damage dealt, XP bar) and a wrong one (a heart lost).
4. Open the menu (hamburger icon) to show achievements/badges unlocking as levels go up.
5. That's the baseline loop every added feature plugs into.

## Themes

**How a player finds it:** the sparkles icon in the top-left bar opens the "Themes & Cosmetics"
drawer. Its "Theme Select" section shows one thumbnail per theme.

**How to use it:** click a theme's thumbnail — it applies immediately, no confirmation step.
Background, logo, and (for finished themes) the mob art change with it. The music and the sound
effects do not change with the theme yet (`docs/DEBT.md` D34).

**What's actually playable today:** 3 themes are offered in the picker, all fully working end to
end, including the memory game's card back:

| Theme | Status |
|---|---|
| Minecraft (original) | Fully playable — the theme the game shipped with |
| K-Pop Demon Hunters | Fully playable — its own mob roster and memory card back |
| Pokemon | Fully playable — its own mob roster and memory card back |

A 4th theme, **Spy**, exists in the code (`THEME_CONFIG.spy`) but is deliberately **not** in the
picker yet: it has no logo, no card back and no mob art at all. Shipping it would have shown
broken-image placeholders everywhere, so it stays hidden until someone adds real art — see
`docs/ADDING_A_THEME.md`.

Also done: two Minecraft-specific terms (`Netherite` badge, `Nether Portal` border effect) were
renamed to generic ones (`Titanium`, `Void Portal`) since they only make sense in Minecraft.

What's left before this feature is fully "done": standardized image sizes across every place a
theme image renders (not just the picker thumbnails), and themed music/sounds — the latter has no
audio assets to work with yet, see the Themes checklist in `docs/ACCEPTANCE_CRITERIA.md` and
`docs/DEBT.md` D34.

## Translation

**How a player finds it:** a Globe icon sits in the top bar, between the fullscreen button and the
achievements button. Click it to open a small list: English, Français.

**How to use it:** pick a language — the top bar, every skill card's name/action/description, and
every achievement's name/description switch immediately, no reload needed. The choice is
remembered the next time the game opens.

**What's translated today:** top bar labels, all 7 skills, all achievements. **What's not yet**:
per-theme flavor text (e.g. K-Pop's "Decryption" instead of "Reading"), in-battle question content
(math problems, reading/writing words), and most drawer body text — these stay in English
regardless of the chosen language for now. See the Translation checklist in
`docs/ACCEPTANCE_CRITERIA.md` and `docs/DEBT.md` D36.

**Voice recognition and the questions stay in English, whatever the language.** Switching to French
does not change what the game asks the player to say or write: the microphone always listens for
English (`en-US` in `src/hooks/useVoiceListener.js`), and the reading and writing word lists are
English words. So in the French interface the reading and writing games still ask for English
words, and the Trivia questions that come from the API (`opentdb.com`) are in English too. This is
a product decision, not a bug: only the interface text is translated (see ADR 0007). Say it out
loud during a demo in French so nobody expects French words.

## New game and New game+ (Trivia)

**How a player finds it:** Trivia is the 7th skill card in the carousel, right after Patterns.
Its button says "Quiz!" instead of "Enchant!"/"Calculate!"/etc., but otherwise looks and behaves
exactly like any other skill card — same level badge, same HP bar, same difficulty picker once
unlocked.

**How to use it:** press "Quiz!" to start a battle (a brief "Loading..." state, "Chargement..." in French, fetches the first
batch of questions from `opentdb.com`, or the API set in `VITE_TRIVIA_API_URL`). Each round shows
one question and up to 4 answer buttons — tap the right one to hit the mob, a wrong one costs a
heart, exactly like every other skill.

**If the questions can't be fetched** (no internet, the API is down): the card shows "Couldn't
load trivia questions. Check your connection." (or "Too many requests to the trivia service..." when
the service asks to slow down) with a Retry button, after waiting 10 seconds at most — the game never crashes, and
every other skill keeps working normally.

**New game+ — what makes it indistinguishable from the originals:**

- It contributes real levels, XP, difficulty progression and badge drops — through the exact same
  `src/domain/battle.js` code every other skill uses, unmodified.
- It has its own achievement, "Trivia Scholar" (reach level 10 in Trivia), alongside the generic
  cross-skill achievements (Jack of All Trades, Badge Collector...) which already counted it
  automatically.
- `docs/ADDING_A_GAME.md` documents why so little special-casing was needed, for whoever adds the
  next one.

## Keeping this guide current

Whoever merges a feature PR updates its section above from "not shipped yet" to the real steps,
with a screenshot if it helps — in the same PR, not a follow-up. An outdated demo guide is worse
than none: it tells the next person something works when it doesn't.
