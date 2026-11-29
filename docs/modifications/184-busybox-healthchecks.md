# 184 - The healthchecks use the short options of wget

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none

## What

- `docker-compose.yml` and the `HEALTHCHECK` of the `Dockerfile`: `wget -q --spider URL` becomes `wget -q -O /dev/null URL`.

## Why

The images use the busybox `wget`, which does not always take the long options.

## Proof

- `docker compose config` passes. The healthchecks were not run, the Docker daemon was not running on the machine where this was written.
