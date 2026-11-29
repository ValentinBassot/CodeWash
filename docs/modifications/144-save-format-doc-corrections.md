# 144 - The save format document and the debt register are corrected

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** D68

## What

`docs/DEBT.md` gets D68 (a save that is valid JSON but not a save was replaced silently, done in note 140), in the table and in the risk matrix. Note 140 points to D68. `docs/SAVE_FORMAT.md` is made more exact: reading does not always avoid exceptions (only the token reader catches a storage that refuses to answer), the profile save is also written at startup and on a change of profile, name or parent status, the exported bug-report save file is not stored, the browser window and the Electron window do not share a storage, and one more known gap is listed.

## Why

An independent review found that the fix of note 140 had no line in the register, and that three sentences of the document were too strong or incomplete.

## Proof

- `npm run format:check` accepts the files.
