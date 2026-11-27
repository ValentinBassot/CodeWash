# 0006 - The trivia API goes through one replaceable fetch provider

- **Date:** 2026-11-26
- **Status:** Accepted
- **Debt item:** none (New game mission)

## Context

The New game mission (Trivia) needs questions from a third-party API (`opentdb.com` by default,
overridable via `VITE_TRIVIA_API_URL`). This is the first network call anywhere in the game.
Like the microphone and speech recognition before it, a test cannot be allowed to hit a real
network endpoint: it would be slow, flaky, and make the trivia mini-game untestable without a
live connection.

## Decision

`src/io/triviaApi.js` is the only module allowed to call `fetch`: `setTriviaFetchProvider` /
`resetTriviaFetchProvider` swap the underlying implementation, the same shape as
[0004](0004-browser-apis-behind-src-io.md)'s `speechRecognition.js`. ESLint forbids the global
`fetch` in `src/` outside this module and its tests. `fetchTriviaQuestions({ amount, difficulty,
apiUrl })` builds the request and returns the parsed `results` array, or throws on an HTTP error or
a non-zero `response_code`, or when the service does not answer within 10 seconds (the
request is aborted); the errors carry a `kind` (`rate-limit` for HTTP 429 and `response_code` 5,
`timeout`, `http`, `api`) — callers (currently `src/hooks/useTriviaQueue.js`) decide what to do
with a failure (show a retry button), nothing here swallows it silently.

Turning a raw API result into something the game can display (decoding, shuffling the answer
options) is a separate, pure step in `src/domain/trivia.js` — the same domain/io split as every
other skill.

## Consequences

- Tests set a fake provider (a `vi.fn()` resolving to a canned response) instead of hitting
  `opentdb.com`; `src/App.trivia.test.jsx` and `src/io/triviaApi.test.js` never touch the network.
- If a future game needs another third-party API, the same shape (one `io/` module, one
  replaceable provider, ESLint-enforced) applies directly — see `docs/ADDING_A_GAME.md`.
- The default API URL is a plain constant (`DEFAULT_TRIVIA_API_URL`), not itself injected: only
  the *access method* (the provider) is replaceable, not the endpoint choice, since
  `VITE_TRIVIA_API_URL` already covers changing the endpoint without a code change.
