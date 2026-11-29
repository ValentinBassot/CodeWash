# 182 - Documentation of the Docker stack

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none

## What

- `docs/DOCKER.md`: prerequisites, start and stop, ports, where to see what, how to push an exported monitoring file to the local Pushgateway, how to reset the volumes, and the limits.
- `README.md`: a line in the documentation list.

## Why

The stack is only a local demo. The document says clearly that nothing is sent automatically, that Grafana keeps the default `admin` account and is reachable from this machine only, and what a future sender would need (explicit consent of the player, no profile name).

## Proof

- Every command and address of the document matches `docker-compose.yml`.
