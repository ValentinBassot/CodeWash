# 180 - The game can be served from a container

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none

## What

- `Dockerfile`: two stages. The first runs `npm ci` and `npm run build` inside the image (nothing is installed in the repo), the second is a light nginx that serves `dist`.
- `docker/nginx/default.conf`: port 4173 like `npm run start:browser`, so the browser keeps the same origin and the saves. Fallback to `index.html`, gzip, a one year `immutable` cache for the hashed files of `assets/`, a one hour cache for the other static files, no cache for `index.html`.
- `.dockerignore`: `node_modules`, `dist`, `coverage`, `.git`, `docs`, `screenshots` and the local files stay out of the build context.
- `docker-compose.yml`: the `game` service with a healthcheck, published on `127.0.0.1:4173` only.

## Why

One command (`docker compose up`) runs the game without installing Node on the machine, with the same address as the browser launcher.

## Proof

- `docker compose config` passes.
- `npx vite build` produces hashed files of 8 characters in `assets/`, which is what the cache rule matches.
- The Docker daemon was not running on the machine where this was written, so the image was not built there.
