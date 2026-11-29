# Adding a new mini-game

How Trivia (the 7th skill) was added, as a template for the next one. Unlike themes, this one
needs a developer — it's code, not configuration.

## The good news first

Levels, XP, difficulty, boss/miniboss cycles, badges, collectible loot drops, and every
cross-skill achievement (Jack of All Trades, Power Overwhelming, Badge Collector, High Roller...)
are **generic** over whatever is in `src/constants/gameData.jsx`'s `SKILL_DATA` list. Trivia needed
**zero** changes to `src/domain/battle.js`, `src/persistence/profileSave.js`, `src/utils/gameUtils.js`
(mob/boss selection), or the achievement `checkUnlock` functions — adding one entry to `SKILL_DATA`
made the new skill a first-class citizen of every one of those systems automatically. If your new
game's "a hit works like the others" (one correct answer = one hit, pick from the normal
difficulty/mob/level math), you get all of this for free too.

## What you do need to add

1. **A `SKILL_DATA` entry** (`src/constants/gameData.jsx`): `id`, `name`, `fantasyName`,
   `actionName`, `taskDescription`, an icon (`img`), `colorStyle`/`accent` for the card, a `boss`
   label, `hasChallenge: true`, and a unique `challengeType`. Add the same skill in
   `src/constants/texts/en.js` and `fr.js` under `skills.<id>` (name, action, description): the
   parity test fails if one language misses it, and any message your game shows goes in its own
   section of both files, like `trivia` ([ADR 0007](adr/0007-plain-dictionaries-for-translation.md)).
2. **A themed name per existing theme**, in each `THEME_CONFIG.<theme>.skills` object — optional,
   but needed for "no visible difference from the originals" (themes without an entry fall back to
   the plain `SKILL_DATA.name`).
3. **How a round is generated.** Two shapes exist today:
   - **Synchronous** (reading, math, writing, patterns...): add a case to the `CHALLENGES` map in
     `src/domain/challenge.js` — a pure function of `(difficulty) => ({ type, question, answer,
     ... })`.
   - **Asynchronous / needs an external source** (trivia): don't force it through
     `generateChallenge`. Instead, special-case your `challengeType` directly in
     `src/hooks/useBattleSession.js`'s `nextChallengeFor` helper, the same way trivia reads from a
     pre-fetched queue (`src/hooks/useTriviaQueue.js`) instead of generating synchronously. If your
     source is a third-party API, give it its own `src/io/*.js` module with a replaceable fetch
     provider (see [ADR 0006](adr/0006-trivia-api-behind-src-io.md)) and its own pure
     `src/domain/*.js` module to turn a raw response into a challenge — keep the two separate, same
     as everywhere else in this codebase.
4. **The UI.** Add a branch in `src/components/skills/card/BattleBody.jsx` for your
   `challengeType`, and a new component in `src/components/skills/games/` if the existing
   `ChallengePrompt`/`TypedAnswer`/`MicButton` shapes don't fit (trivia didn't: multiple-choice
   needed its own `TriviaGame.jsx`). Whatever you build, call the existing `onAnswer('WIN')` /
   `onAnswer('WRONG')` convention — that's the only contract the rest of the battle flow cares
   about. Never add a "Skip / Manual Success" fallback button (that's known debt, D45 — don't grow
   it).
5. **One achievement.** The generic cross-skill achievements already count a new skill; add at
   least one achievement specific to it anyway (see `trivia_scholar` in
   `constants/achievements.js`) — the subject asks for it explicitly, and it is also a check that
   your skill's state (e.g. `skills.<id>.level`) is shaped like every other skill's.
6. **Tests.** One test file per new module (domain, io, hook, component — see
   `src/domain/trivia.test.js`, `src/io/triviaApi.test.js`, `src/hooks/useTriviaQueue.test.js`,
   `src/components/skills/games/TriviaGame.test.jsx`), plus an `src/App.<game>.test.jsx`
   mounting the whole app to prove the new skill behaves exactly like an existing one (same
   damage/XP/leveling assertions as `src/App.battle.test.jsx`, adapted to your challenge type).

## What breaks if you skip step 1's housekeeping

- `src/constants/gameData.test.js`'s `'has seven skills in this order'` test (rename it) — a
  reminder that the skill list is itself under test, not just trusted.
- The skill carousel tests in `src/App.navigation.test.jsx` assert exactly which action buttons
  are visible around a given center card; adding a skill shifts that window. Expected, not a bug —
  update the assertions to the new reality, the same way note 135 did for Trivia.
