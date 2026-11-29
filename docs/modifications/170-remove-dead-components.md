# 170 - Two files that nothing imports are removed

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** D12 (Dead components never imported)

## What

`src/components/drawers/MenuDrawer_old.jsx` (262 lines, an old copy of the menu drawer) and `src/constants/assets.js` (placeholder paths) are deleted with `git rm`.

## Why

The register listed them as orphans on 2026-11-09. They were checked again on the current code before deleting: no static import, no dynamic `import()`, no test, no mention in `vite.config.js`, `eslint.config.js` or `package.json`. The only mentions left are in the docs (`docs/DEBT.md`, `docs/LAUNCH.md`), which describe them as dead code. `MenuDrawer.jsx` is the only menu and it stays.

## Limits

- The other dead-code item, D13 (dead functions and unreachable branches), is not treated: its line numbers moved since the register was written and each branch needs its own proof.
- The JavaScript bundle does not change, because a file nobody imports is never bundled. The gain is in the sources and a little in the CSS.

## Proof

- Number of tracked files in `src`: 180 before, 178 after.
- Number of lines in `src`: 20 699 before, 20 400 after (299 lines fewer).
- `grep -rn "MenuDrawer_old\|constants/assets" . --exclude-dir=node_modules --exclude-dir=.git` finds only docs.
- Build, lint, format and all tests pass. Production bundle: the JavaScript keeps the same size (`App` 178.20 kB, `index` 208.18 kB), the CSS goes from 68.84 kB to 67.45 kB (the classes only the old drawer used are no longer generated).
