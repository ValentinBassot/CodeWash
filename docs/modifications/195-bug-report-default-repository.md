# 195 - The bug report sends its issues to the project repository, with a token from the environment

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (follow-up of the Bug Reporting feature, notes 100 to 106)

## What

- `src/config.js`: `DEFAULT_BUG_REPORT_REPO` is the repository of the project. `VITE_BUG_REPORT_REPO` replaces it when it is set; an empty value gives the default. Before, an empty value left the drawer with "no repository" and the issue button disabled, so the issue creation worked only after editing `.env`.
- With a token pasted in the drawer ("Advanced: create issues from the game") the game now creates the issue itself with no other setting; without a token it still opens the GitHub page with the report filled in.
- `VITE_BUG_REPORT_GITHUB_TOKEN` (`src/config.js`, `.env.example`): a token read from the environment. `BugReportDrawer.jsx` uses the token saved on the device first, then this one, so the game creates the issue itself with no setting in the drawer; the drawer says when the build has a token. The error for a token with a space does not repeat the token.
- `src/config.test.js`, `BugReportDrawer.test.jsx`, `App.bugReport.test.jsx`: the default, the override, the empty value, the token of the build, the priority of the device token, and the proof that the token is not in the page, the saves or the downloaded report.
- `README.md` and `docs/BUG_REPORTING.md`: the variable and its default, and the token steps (fine-grained token, one repository, Issues read and write only).

## Why

- The owner wants the game to open issues once a token is given in the environment. A `VITE_` variable is copied into the JavaScript of the build: the token is never committed (`.env` is ignored, the CI builds without it) but it is readable in a build that is given to someone.

## Limits

- A build made with a token in `.env` must stay on the machine of the owner (not an installer or a zip that is handed over). The documentation says it, and tells to use a token limited to one repository with Issues only, and to revoke it at the end of the project.
- The project repository is private: the page opened without a token needs a GitHub account that can see it. Use `VITE_BUG_REPORT_REPO` to send the issues to a public fork.
- The real GitHub API was not called: the tests use the replaceable transport of `src/io/github.js`.

## Proof

- The default and override tests failed before the change.
- `npm run lint`, `npm run format:check`, `npm run build`, `npm run test:coverage` and `npm run coverage:diff -- mirror/develop` pass (see the commit).
