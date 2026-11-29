# Quality gates

A change reaches `develop` or `main` only if every gate below is green. The gates run in `.github/workflows/ci.yml` and `.github/workflows/security.yml` on every pull request and every push to `develop` and `main`. If a step fails, its job fails, and a failed job turns the pull request red.

CI runs on the mirror: https://github.com/ValentinBassot/CodeWash/actions

## The gates

| Gate | CI job and step | What fails it | Same check on your machine |
|---|---|---|---|
| Environment | `quality`, "Environment" | Node below 20 or npm below 10 | `npm run doctor` |
| Lint and static analysis | `quality`, "Lint and static analysis" | Any ESLint error | `npm run lint` |
| Format | `quality`, "Format check" | A file that Prettier would change | `npm run format:check` (fix with `npm run format`) |
| Tests | `quality`, "Tests and coverage gates" | A failing test | `npm test` |
| Coverage thresholds | `quality`, "Tests and coverage gates" | Coverage under a threshold of `vite.config.js` (global and per file) | `npm run test:coverage` |
| Coverage of the diff | `quality`, "Coverage of changed lines", pull requests only | Less than 100 % of the added lines or 80 % of the modified lines covered, in `src` and `scripts` (`scripts/diff-coverage.mjs`) | `npm run test:coverage`, then `npm run coverage:diff -- origin/develop` |
| Build | `quality`, "Build" | `vite build` fails | `npm run build` |
| SAST | `sast` | Semgrep finds a problem (`--error` makes any finding fail the job) | see below |
| Secrets | `security.yml`, job `secrets` | Gitleaks finds a secret anywhere in the git history | see "Secrets and dependencies" |
| Dependency audit | `security.yml`, job `audit` | A production dependency has a known vulnerability of severity high or critical | `npm audit --omit=dev --audit-level=high` |
| Dependency review | `security.yml`, job `dependency-review`, pull requests only | The pull request adds or bumps a runtime dependency with a known vulnerability of severity high or critical | none (it needs the pull request on GitHub) |

The jobs of `security.yml` also run every Monday at 05:17 UTC on the default branch, so a vulnerability published after a merge shows up without a new pull request.

`windows-build` needs both `quality` and `sast`, and `release` needs `windows-build`: nothing is built for Windows or released while a gate is red.

## Secrets and dependencies

`.github/workflows/security.yml` has three jobs. None of them uses a secret other than the automatic `GITHUB_TOKEN`, and each one asks only for `contents: read`.

- `secrets` downloads the Gitleaks 8.30.1 binary from the project releases, checks its SHA-256 (`551f6fc8...470eb`), and scans the whole history (`fetch-depth: 0`). The Gitleaks action was not used: the binary is pinned and checksummed, which the action does not give. To replay it, download the same release for your system, then run `gitleaks git --no-banner --redact --exit-code 1 .` at the root of the repository.
- `audit` runs `npm audit --omit=dev --audit-level=high` on `package-lock.json`, with five retries so that a registry hiccup does not turn the job red. Only the dependencies that ship in the game are audited, not the development tools. A new advisory can turn the job red on a pull request that did not touch any dependency: fix it by bumping the package (`npm audit fix`, or a manual bump), not by lowering the level.
- `dependency-review` runs the GitHub action `actions/dependency-review-action` on pull requests. It compares the dependencies of the base and of the head and fails only on a new high or critical vulnerability in a runtime dependency (license checks are off). It needs the dependency graph of the repository: it is not on by default on the mirror and is turned on by enabling the Dependabot alerts (`gh api -X PUT repos/<owner>/<repo>/vulnerability-alerts`), otherwise the job fails with "Dependency review is not supported on this repository".

Every third-party action of these workflows is pinned to a full commit SHA of a release at least two weeks old, and the workflow files hold no comment, like the code: the table below gives the version of each pin. To update one, take the commit of the new release (`gh api repos/OWNER/REPO/git/ref/tags/TAG`; for an annotated tag, read the tag object to get the commit) and check the release date.

| Pin | Release | Date |
|---|---|---|
| `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` | v7.0.1 | 2026-07-20 |
| `actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1` | v7.1.0 | 2026-10-08 |
| `actions/dependency-review-action@a1d282b36b6f3519aa1f3fc636f609c47dddb294` | v5.0.0 | 2026-05-08 |
| `ossf/scorecard-action@2d1146689b8cda280b9bc96326124645441f03bc` | v2.4.4 | 2026-07-23 |
| `actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9` | v7.0.2 | 2026-10-07 |

`ci.yml` and `shieldci.yml` still use moving tags (`@v4`, `@v5`, `@v2`): pinning them is a follow-up (Scorecard reports it).

## Supply-chain score (Scorecard)

`.github/workflows/scorecard.yml` runs the OpenSSF Scorecard on every push to the default branch (`develop`), every Monday at 05:41 UTC, and by hand on the default branch only: the pinned action refuses any other ref, even with `publish_results: false`. It is a measure, not a gate: it never fails on a low score, so do not require it in branch protection. The score and the score of each check (pinned dependencies, token permissions, branch protection, dangerous workflow, vulnerabilities, license, security policy and others) are written to the job summary, and `scorecard.json` is uploaded as the artifact `scorecard-report`.

The results are not published to the Scorecard API (`publish_results: false`), and nothing is sent to the Security tab, so the job needs no write permission and no `id-token`. Without a personal access token, the checks that read the repository settings (branch protection, for example) are reported as inconclusive: that is expected. To read the same report on your machine, install the Scorecard CLI and run `scorecard --repo=github.com/ValentinBassot/CodeWash` with a `GITHUB_AUTH_TOKEN` of your own.

## Coverage thresholds

They are in `vite.config.js`, under `test.coverage.thresholds`. Today: lines 90 %, statements 90 %, functions 85 %, branches 82 %, plus stricter values for some files (`achievementUtils.js`, `soundManager.js`, `gameData.jsx` and others). `npm run test:coverage` exits with an error when one is not met. The report is written to `coverage/` (open `coverage/index.html`).

The diff gate compares the branch with its base: `origin/develop` by default, or the base branch of the pull request in CI. Run `git fetch origin` first so that the base exists locally.

## SAST

The SAST job runs Semgrep OSS, installed with pip in the job (no account, no token, no secret):

```bash
pip install semgrep==1.187.0
semgrep scan --config p/javascript --config p/react --error --metrics=off
```

The rule packs `p/javascript` and `p/react` are downloaded from the public Semgrep registry at each run. Run the same two lines on Linux, macOS or WSL to reproduce the job. The scan covers the files tracked by git.

CodeQL was not chosen: it needs GitHub Advanced Security on a private repository, and the project should not depend on the repository staying public. Semgrep OSS runs anywhere with no account.

Result on the day it was added (2026-11-26, Semgrep 1.187.0, run locally on the code of `develop`): 0 findings, 68 rules on 140 files.

When SAST fails, fix the code. Do not hide a finding: the project forbids comments in the code, so a `nosemgrep` comment is not an option.

## What blocks a merge

| Check name | Workflow | Blocks the merge | Runs on |
|---|---|---|---|
| `quality` | `ci.yml` | Yes | pull requests, pushes |
| `sast` | `ci.yml` | Yes | pull requests, pushes |
| `secrets` | `security.yml` | Yes | pull requests, pushes, weekly |
| `audit` | `security.yml` | Yes | pull requests, pushes, weekly |
| `dependency-review` | `security.yml` | Yes, once it has run green one time | pull requests only |
| `windows-build` | `ci.yml` | No (it runs after `quality` and `sast`) | pull requests, pushes |
| `scorecard` | `scorecard.yml` | No (a measure) | push to the default branch, weekly |

## Replay the gates on your machine

```bash
npm run doctor
npm run lint
npm run format:check
npm run test:coverage
git fetch origin
npm run coverage:diff -- origin/develop
npm run build
npm audit --omit=dev --audit-level=high
```

Semgrep and Gitleaks are the two commands given in the sections "SAST" and "Secrets and dependencies".

## Make the gates block a merge (branch protection)

A red check only blocks a merge when branch protection requires it. This is a step for the owner of the mirror: nothing in the repository applies it, and no workflow changes a setting. The mirror is public, so branch protection and rulesets are free on it.

Through the website:

1. Open https://github.com/ValentinBassot/CodeWash/settings/branches.
2. Add a branch protection rule for `develop`, then the same for `main`.
3. Turn on "Require a pull request before merging". Leave the number of approvals at 0 when you are the only member: you cannot approve your own pull request.
4. Turn on "Require status checks to pass before merging" and "Require branches to be up to date before merging".
5. In the list of checks, add `quality`, `sast`, `secrets` and `audit`. Add `dependency-review` after it has run once on a pull request. A check appears in the list only after it has run in the last week, so open one pull request first.
6. Leave "Allow force pushes" and "Allow deletions" off, so a force push on these branches is refused.
7. Save.

The same rule from a terminal, for `develop` (repeat with `main`). Write the body to a file first, then:

```json
{
  "required_status_checks": { "strict": true, "contexts": ["quality", "sast", "secrets", "audit"] },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
```

```bash
gh api --method PUT repos/ValentinBassot/CodeWash/branches/develop/protection --input protection.json
```

`enforce_admins` is false so that the owner can still fix a broken pipeline by hand. Set it to true to apply the rules to the owner too.

Branch protection and rulesets are free for public repositories only. If the mirror is ever made private again on a free plan, the settings page shows an upgrade message instead of the rule form. The ways out are then a paid plan, or keeping the rule by discipline: never merge a pull request whose checks are red. The checks still run and show red or green, they just do not lock the merge button.

Not verified from here: the rule was never applied to the mirror.

## When a gate fails

See "When the CI fails" in [RUNBOOK.md](RUNBOOK.md).
