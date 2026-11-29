# ShieldCI on the mirror

[ShieldCI](https://github.com/Richonn/ShieldCI) is a GitHub Action that detects the stack of a repository, generates hardened DevSecOps workflows (lint, tests, Gitleaks for secrets, SAST, Scorecard) and opens a pull request with them. The Epitech repository cannot run actions (organization billing), so it runs on the personal mirror `ValentinBassot/CodeWash` (public).

The workflow is `.github/workflows/shieldci.yml`. It runs only by hand (`workflow_dispatch`), pinned to the commit of ShieldCI `v1.14.0` (`ab5388255e0c2f860312ccc1b0ea8d9a025aafe9`) because the action receives a token that can write to the repository: update the pin on purpose, after reading the release, never to a moving tag.

Settings chosen for CodeWash: `language: node`, no Docker input and no Kubernetes, and Trivy off because at the date of the dry-run no image existed yet (the Dockerfile arrived afterwards, see `docs/DOCKER.md`; an image scan can be added), Gitleaks on, SAST on with `sast-tool: semgrep` because CodeQL needs GitHub Advanced Security on a private repository.

## Create the token

ShieldCI writes files under `.github/workflows/`, which the built-in `GITHUB_TOKEN` is not allowed to do. It needs a personal access token (PAT) stored as the secret `GH_TOKEN` of the mirror.

1. On GitHub, open Settings of your account, Developer settings, Personal access tokens, Fine-grained tokens, Generate new token.
2. Name: `shieldci-codewash`. Expiration: 7 days (the shortest that covers the work, renew if needed).
3. Resource owner: your account. Repository access: Only select repositories, then `ValentinBassot/CodeWash`. Nothing else.
4. Repository permissions: Contents Read and write, Pull requests Read and write, Workflows Read and write. Metadata Read-only is added automatically. Leave everything else on No access.
5. Generate the token and copy it once. Never paste it in a chat, a commit, an issue or a file of the project.
6. Store it as the secret, from a terminal, without the token appearing in the command: `gh secret set GH_TOKEN -R ValentinBassot/CodeWash` then paste the token at the prompt. Or in the browser: the mirror, Settings, Secrets and variables, Actions, New repository secret, name `GH_TOKEN`.
7. A classic token also works: scopes `repo` and `workflow`. It is wider (every repository of the account), so prefer the fine-grained one.

When the work is done, delete the token (Settings, Developer settings) and the secret.

## Run it

1. The workflow file must be on the default branch of the mirror for GitHub to list it. The default branch of the mirror is `develop`, which is already done.
2. Push the branch holding this file to the mirror and merge it into `develop` there.
3. Open the Actions tab, choose ShieldCI, Run workflow, keep `dry-run` ticked. The generated files appear in the job summary and nothing is written to the repository.
4. Read them against the hand-written `.github/workflows/ci.yml`: keep ShieldCI Gitleaks and Scorecard if they add something, drop what duplicates the existing jobs.
5. To let ShieldCI open the pull request, run it again with `dry-run` unticked. It creates the branch `shieldci/generated-workflows` and a pull request titled `[ShieldCI] Add CI/CD DevSecOps pipeline`. Review it like any pull request before merging.

## What the dry-run produced

The dry-run is run 45805872788 of the mirror (2026-11-26, branch `feature/ci-quality-gates`, ShieldCI `v1.14.0`). At the date of the dry-run, its log says `detected: language=node docker=false k8s=false buildTool=npm` and `generated 6 workflows file(s)`. The files themselves are printed in the job summary, which the GitHub API does not return, so this note rebuilt the list from the templates of the action at the pinned commit (`internal/generate/templates`, read on GitHub, nothing executed). With Docker and Kubernetes off, the six files are:

| Generated file | What it does |
|---|---|
| `ci.yml` | Orchestrator: calls `lint.yml`, `test.yml` and `security.yml` on pull requests and pushes to `main` |
| `lint.yml` | `npm ci`, then `npm run lint` on Node 20 |
| `test.yml` | `npm ci`, then `npm test -- --coverage` on Node 18, 20 and 22 |
| `security.yml` | Gitleaks (the Gitleaks action), Semgrep (`semgrep ci --config=auto` in the Semgrep container) and an OpenSSF Scorecard job with a SARIF upload, every Monday |
| `sbom.yml` | Software bill of materials with `anchore/sbom-action`, on pushes to `main` |
| `.semgrep/rules/example.yml` | A sample rule that flags a variable named like a password assigned a string |

## Kept and rejected

| Generated | Decision | Why |
|---|---|---|
| Secret scanning (Gitleaks) | Kept, rewritten as the `secrets` job of `security.yml` | Nothing in `ci.yml` looked for secrets. The 8.30.1 binary is chosen because it is pinned and its SHA-256 is checked, not because of a license (the action needs a license key for organization repositories only, and the mirror is a personal account) |
| OpenSSF Scorecard | Kept, rewritten as `scorecard.yml` | It is the only measure of the supply chain. The SARIF upload to code scanning was dropped (it needs a feature that may be off); the report is a job summary and an artifact |
| `ci.yml` orchestrator | Rejected | Duplicates our `ci.yml`, and has the same file name: the pull request of ShieldCI would replace ours |
| `lint.yml` | Rejected | Our `quality` job already runs `npm run lint`, plus the format check |
| `test.yml` | Rejected | Our `quality` job runs the tests with the coverage thresholds and the diff gate. The matrix includes Node 18, which is below `engines` (Node 20 or more), so it would fail |
| Semgrep job | Rejected | Our `sast` job already runs Semgrep with fixed rule packs. `--config=auto` requires sending metrics to Semgrep, and the job reads a `SEMGREP_APP_TOKEN` secret that this project does not have |
| `sbom.yml` | Rejected | Nobody consumes the SBOM; it can be added later if a deliverable asks for one |
| `.semgrep/rules/example.yml` | Rejected | An example rule, noisy on a game full of constants such as `token` and `secret` names, and its `languages: [node]` is not a Semgrep language id |
| Pins of the generated files | Rejected | They mix releases (checkout v4.2.2 and v6.0.2, Scorecard v2.4.1, CodeQL v3.28.16) and have a comment on each pin. The new workflows pin each action to the commit of a release older than two weeks |
| Not generated, added by hand | Added | `npm audit` of the runtime dependencies and the dependency review of pull requests (`security.yml`), see [QUALITY_GATES.md](QUALITY_GATES.md) |

Do not run ShieldCI with `dry-run` unticked: the pull request it opens (branch `shieldci/generated-workflows`) would replace `ci.yml` and `security.yml`. Nothing is overwritten on `develop` until that pull request is merged. The work of ShieldCI is done: the dry-run is the only run needed.

## Delete the token when finished

Once the dry-run has been read, nothing needs the token any more.

1. Delete the secret on the mirror: `gh secret delete GH_TOKEN -R ValentinBassot/CodeWash`, or the mirror, Settings, Secrets and variables, Actions, trash icon on `GH_TOKEN`. Check with `gh secret list -R ValentinBassot/CodeWash`: the list must be empty.
2. Revoke the token itself: your account, Settings, Developer settings, Personal access tokens, Fine-grained tokens, `shieldci-codewash`, Delete. A token that expires after 7 days is dead by itself, but delete it anyway.
3. Optional: remove `.github/workflows/shieldci.yml`, since it fails at the start without the secret. It is kept in the repository as the record of the run.

## Limits

- The action ran once, in dry-run. The generated files could not be read back from the API: the table above comes from the templates at the pinned commit, not from the job summary. If the summary of run 45805872788 is still available in the browser, check it against the table.
- A missing or expired `GH_TOKEN` makes the job fail at the start.
- Pull requests opened by the token do not trigger other workflows of the repository.
