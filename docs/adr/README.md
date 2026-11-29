# Architecture Decision Records

One file per architecture decision: the context, the decision, and its consequences. A decision is never edited after it is accepted: a new ADR replaces it and the old one is marked "Replaced by".

| # | Decision | Status |
|---|---|---|
| 0001 | [Randomness goes through one replaceable source](0001-replaceable-random-source.md) | Accepted |
| 0002 | [Time is read through one replaceable clock](0002-replaceable-clock.md) | Accepted |
| 0003 | [Every sound goes through the sound manager](0003-one-sound-manager.md) | Accepted |
| 0004 | [Browser APIs live behind src/io](0004-browser-apis-behind-src-io.md) | Accepted |
| 0005 | [Every save read/write goes through one persistence module](0005-persistence-behind-one-module.md) | Accepted |
| 0006 | [The trivia API goes through one replaceable fetch provider](0006-trivia-api-behind-src-io.md) | Accepted |
| 0007 | [Translations are plain dictionaries, one per language, not a library](0007-plain-dictionaries-for-translation.md) | Accepted |
