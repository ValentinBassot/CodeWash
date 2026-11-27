# Architecture — as delivered

`docs/DEBT.md` §1 describes the code **as we received it** (one big messy file).
This document describes the code **as we deliver it**, after clean-up.

## 1. How to run it

```bash
npm run doctor  
npm ci          
npm start      
npm test        
```

`src/main.jsx` starts `src/App.jsx`. `App.jsx` used to do everything (1492 lines).
Now it just assembles small pieces — it went down to 684 lines.

## 2. The big picture

The code is organized in layers. Each layer has one job and mostly talks to the
layer below it. Two exceptions are known: `domain/battle.js`, `domain/challenge.js` and
`domain/parent.js` import helpers from `src/utils` (`gameUtils.js`, `mobDisplayUtils.js`,
`achievementUtils.js`), and `domain/reading.js` reads `src/constants/gameData`. Those helpers still
need to move into `src/domain`.

```mermaid
graph TB
  subgraph UI["1. Screens — src/components"]
    App[App.jsx]
    Skill[Skill cards & mini-games]
    Drawers[Menus, popups]
  end
  subgraph Hooks["2. Glue — src/hooks"]
    H[useProfiles, useBattleSession, ...]
  end
  subgraph Domain["3. Game rules — src/domain"]
    D[battle, challenge, reading, memory, random, clock, ...]
  end
  subgraph IO["4. Browser access — src/io"]
    IOm[microphone, speech recognition, trivia questions]
  end
  subgraph Persist["5. Save files — src/persistence"]
    P[reads/writes localStorage]
  end

  App --> Skill
  App --> Drawers
  App --> H
  Skill --> H
  H --> D
  H --> IOm
  H --> P
  App --> D
  App --> P
```

In plain words:
- **Screens** = what the player sees and clicks.
- **Glue (hooks)** = connects screens to the rules below. "When the player answers, call the battle rule, then save the result."
- **Game rules (domain)** = pure logic, no screen, no browser. "Is this answer correct? How much damage does this hit?" Same input always gives the same output — easy to test.
- **Browser access (io)** and **Save files (persistence)** = the only places allowed to touch the microphone, speech recognition, the network (`fetch`) or `localStorage`.

No part of the code depends on itself in a loop (checked with a tool called `madge`).
Two old files are still unused dead code, not cleaned up yet: `MenuDrawer_old.jsx` and `constants/assets.js`.

## 3. What each folder does

| Folder | What's in it |
|---|---|
| `src/App.jsx` | The main screen. Holds which profile is playing, their skills, and switches between screens. Doesn't touch storage, randomness, sound or the microphone directly anymore. |
| `src/components/skills/` | The skill cards (Reading, Math, Writing...) and their mini-games. Used to be one giant 778-line file, now split into small pieces. |
| `src/components/drawers/`, `modals/`, `profile/`, `ui/` | Menus, popups (reset, bug report), the profile header, small reusable widgets (icons, toasts...). |
| `src/hooks/` | Connects the screens to the rules. Example: `useBattleSession` runs a whole fight — asks the rules who wins, plays the sound, updates the screen. |
| `src/domain/` | The game's rules, with no side effects: who wins a fight, is a spoken word correct, how memory cards are dealt. Includes `random.js` and `clock.js`, explained below. |
| `src/io/` | Talks to the microphone, speech recognition and the Trivia question service (`triviaApi.js`). The only place allowed to. |
| `src/persistence/` | Reads and writes the save file (`localStorage`). The only place allowed to. |
| `src/constants/` | Game data that doesn't change: skills, mobs, themes, achievements, and the `texts/` translation dictionaries (one file per language). |
| `src/utils/` | Leftover helpers, including `soundManager.js` — the only place allowed to play a sound. |
| `electron/` | Opens the desktop window. No game logic here. |
| `scripts/` | Small tools: checks your setup, launches the app, checks test coverage. |

## 4. One trick used everywhere: a single door for risky things

Six things are hard to test because they're unpredictable or touch the outside
world: random numbers, the clock, sound, the microphone, the network, and the save file.

For each one, **only one file is allowed to touch the real thing**. Everyone
else calls a simple function:

| Instead of calling directly... | The code calls | ...only this file is allowed to touch the real thing |
|---|---|---|
| `Math.random()` | `random()` | `src/domain/random.js` |
| `Date.now()` | `now()` | `src/domain/clock.js` |
| `new Audio(...)` | `playSuccessfulHit()`, etc. | `src/utils/soundManager.js` |
| `webkitSpeechRecognition` | `createSpeechRecognition()` | `src/io/speechRecognition.js` |
| `fetch` | `fetchTriviaQuestions()` | `src/io/triviaApi.js` |
| `localStorage` | functions that take a `storage` argument | `src/persistence/*.js` |

Why: during tests, we can swap the real thing for a fake one (a fixed random
number, a fixed date, a fake microphone...). The game behaves exactly the same
for a real player — only tests see the difference. A linting rule blocks
anyone from bypassing this and calling the real thing directly.

Details and reasoning: `docs/adr/0001` to `0006`.

## 5. Before / after

| | Before (as received) | After (delivered) |
|---|---|---|
| `App.jsx` | 1492 lines, did everything | 684 lines, just assembles pieces |
| `SkillCard.jsx` | 778 lines, all mini-games in one file | 282 lines, split into small files |
| Folders | `components/`, `constants/`, `utils/` only | + `domain/`, `io/`, `persistence/`, `hooks/` |
| Direct calls to random/clock/sound/mic/storage | scattered everywhere (~80 places) | each goes through one single file |
| Tests | 0 | 700 |
| Known leftover mess | — | 2 unused files, not urgent |

More detail: `docs/modifications/` (one note per change) and `docs/DEBT.md` §3 (the full debt list).