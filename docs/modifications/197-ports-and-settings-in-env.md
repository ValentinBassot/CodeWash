# 197 - The ports and the settings that were fixed in the code are variables of `.env`

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none (found while running the Docker stack for the first time)

## What

- `docker-compose.yml`: the four ports on the host (`GAME_PORT`, `PUSHGATEWAY_PORT`, `PROMETHEUS_PORT`, `GRAFANA_PORT`), the address they are published on (`BIND_ADDRESS`), the Grafana account (`GRAFANA_ADMIN_USER`, `GRAFANA_ADMIN_PASSWORD`), what Prometheus keeps (`PROMETHEUS_RETENTION_TIME`, `PROMETHEUS_RETENTION_SIZE`) and the image tags (`PROMETHEUS_VERSION`, `PUSHGATEWAY_VERSION`, `GRAFANA_VERSION`) are read from the environment, each with the value that was fixed before as its default. The ports inside the containers do not change.
- `scripts/run-browser.mjs`: the port of `npm run start:browser` was the constant 4173. `resolvePort` reads `CODEWASH_PORT` (a whole number from 1 to 65535, 4173 when empty) and the launcher refuses another value with a message that names the variable. `readEnvFile` reads `.env` with `util.parseEnv` and the environment wins over the file. Only the port is taken from the file: the other lines, the GitHub token among them, are never given to the browser that the launcher starts.
- `.env.example`, `README.md`, `docs/DOCKER.md` and `docs/RUNBOOK.md` list every variable and its default.
- `scripts/run-browser.test.mjs`: 14 tests (port variable, refusals, file and environment, absent file, a Node without `parseEnv`).

## Why

- Running the stack for the first time on Windows with Docker Desktop, another program already used port 3000. `docker compose up` ended without an error and every container was healthy, but Grafana was not published on the host. With the ports as variables the owner changes one line of `.env`.

## Limits

- The launcher does not load `.env` into the environment of the browser, on purpose: it gives the port only.
- Docker does not report a busy port: `docs/DOCKER.md` says to read the column "Ports" of `docker compose ps`.
- The base images of the `Dockerfile` (`node:22-alpine`, `nginx:1.27-alpine`) and the ports inside the containers are still written in the files.

## Proof

- `docker compose config` shows the defaults, and the values given by the environment.
- Run for real with `GRAFANA_PORT=3300` and `GAME_PORT=4180`: the game answers on 4180 and Grafana on 3300 (`docker compose ps`: `127.0.0.1:3300->3000/tcp`), the dashboard "CodeWash health" and the datasource Prometheus are provisioned, both targets of Prometheus are up. An export of the "App health" drawer of the game (two errors thrown in the page) was converted, pushed to the Pushgateway, and read back by Prometheus and through the datasource of Grafana (`codewash_errors_total` = 2). The three FPS panels stay empty until a battle is played.
- `npm run lint`, `npm run format:check`, `npm run test:coverage`: see the commit.
