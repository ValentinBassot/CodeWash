# 183 - The nginx rules are valid and send one cache header

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none

## What

- `docker/nginx/default.conf`: the regex of the hashed files is quoted, because the unquoted `{8}` breaks the nginx tokenizer. Each static location now sets only `Cache-Control` (no `expires`), so there is a single header. `gif` is added to the static extensions (the game has gif files).

## Why

The first version of the file would not load in nginx and the container would not start. Two cache directives on a location give two `Cache-Control` headers.

## Proof

- The syntax rule was checked by reading the nginx documentation; `nginx -t` was not run because the Docker daemon was not running on the machine where this was written.
