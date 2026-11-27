# 098 - Trivia: a 7th skill, fully integrated (New game + New game+)

- **Date:** 2026-11-24
- **Commit(s):** `feat(trivia): add the trivia skill (New game + New game+)`
- **Debt item:** none (feature mission)

## What

- `src/domain/trivia.js`: pure functions — decode the API's percent-encoded text, shuffle options
  through `domain/random.js`, map the game's 1-7 difficulty to opentdb's easy/medium/hard, judge
  an answer.
- `src/io/triviaApi.js`: the only module allowed to call `fetch` (ESLint-enforced, see
  [ADR 0006](../adr/0006-trivia-api-behind-src-io.md)). Defaults to `opentdb.com`, overridable via
  the already-reserved `VITE_TRIVIA_API_URL`.
- `src/hooks/useTriviaQueue.js`: pre-fetches a batch of 10 questions, tops itself up once it drops
  to 3 remaining, exposes `isLoading`/`hasError` so the UI never shows a silent failure.
- `src/components/skills/games/TriviaGame.jsx`: the multiple-choice UI — question + up to 4
  buttons, a loading state, a Retry button on failure.
- `src/hooks/useBattleSession.js`: `startBattle` now awaits the first batch before opening a
  trivia battle; `nextChallengeFor` special-cases trivia to pull from the queue instead of
  `domain/challenge.js`'s synchronous generators. An effect recovers automatically if the queue
  runs dry mid-battle and a background refill completes.
- `src/constants/gameData.jsx`: `trivia` added to `SKILL_DATA` (7th entry) and to every live
  theme's `skills` map.
- `src/constants/achievements.js`: new `trivia_scholar` achievement (reach level 10 in Trivia).
- `docs/ADDING_A_GAME.md`: how to add the next one, including the key finding below.

## Why

New game (trivia mini-game, using the subject's suggested API) and New game+ (full integration,
indistinguishable from the original 6 skills) were two of the 4 chosen feature missions.

## The architectural finding (what New game+ asks to document)

`src/domain/battle.js`, `src/persistence/profileSave.js` and every cross-skill achievement
`checkUnlock` are already generic over `SKILL_DATA` — a side effect of the Phase 2/3 refactors
(D26, D27) that happened before this feature. Adding Trivia needed **no changes** to any of them:
one `SKILL_DATA` entry made it level up, drop badges, pass bosses and count towards achievements
exactly like reading/math/writing/patterns. Only two things were genuinely new: the UI
(multiple-choice doesn't fit the existing prompt shapes) and the async question source (no other
skill reads from an external API). Both are documented in `docs/ADDING_A_GAME.md` for the next
mini-game.

## Proof

- New tests: `src/domain/trivia.test.js`, `src/io/triviaApi.test.js`,
  `src/hooks/useTriviaQueue.test.js`, `src/components/skills/games/TriviaGame.test.jsx`,
  `src/App.trivia.test.jsx` (fetch mocked, never touches the real network).
- Existing characterization tests updated to the new 7-skill reality, not loosened: the carousel
  visibility window in `App.navigation.test.jsx`, the new-game total level in
  `App.flows.test.jsx` and `profiles.test.js`, the phantom-event skill count in
  `App.phantom.test.jsx`, the `has seven skills` test in `gameData.test.js`.
- Full suite: 648 tests pass. `npm run lint`, `npm run format:check` and `npm run build` all
  clean.
- Coverage after this feature: 93.86% statements / 88.13% branches / 91.57% functions / 94.67%
  lines — every threshold in `vite.config.js` still met, new files at or near 100%.
