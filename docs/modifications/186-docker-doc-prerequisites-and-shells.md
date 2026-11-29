# 186 - The Docker document tells when Node is needed and how to use PowerShell

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none

## What

- `docs/DOCKER.md`: Node 20 or later and a checkout are needed only for the manual push. The commands are for a Bash or WSL shell, with the PowerShell form for the Grafana password and for the `curl` calls (`curl.exe`).

## Why

The first version said Node was not needed on the host, but the conversion of the exported file uses it. In PowerShell, `curl` is an alias and `VAR=value command` does not work.

## Proof

- Every command still matches `docker-compose.yml` and `docs/DOCKER.md` has no other change.
