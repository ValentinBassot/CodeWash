# Docker

One command runs the game, a Pushgateway, Prometheus and Grafana on your machine. This is a **local demo**: it is not a deployment, and nothing in the game sends data to it (see "Privacy").

## Prerequisites

- Docker with the Compose plugin (Docker Desktop on Windows or macOS, Docker Engine on Linux). Check with `docker --version` and `docker compose version`.
- On Windows, Docker Desktop must be running. From WSL, turn on the WSL integration of the distro in the Docker Desktop settings.
- Free ports 4173, 9090, 9091 and 3000 on the machine, or other ports chosen in `.env` (see "Change a port").
- Nothing else to run the stack: the build runs inside the image. Node 20 or later and a checkout of this repository are needed only for the section "Pushing the monitoring of the game by hand".
- The commands of this document are for a Bash or WSL shell. The PowerShell form is given where it differs.

## Start and stop

```bash
docker compose up
```

The first run builds the game image (`npm ci` and `npm run build` inside the build stage) and downloads the other images. Add `-d` to keep the terminal free, and `--build` to rebuild the game after a change.

```bash
docker compose ps
docker compose logs -f grafana
docker compose down
```

`docker compose down` stops and removes the containers and keeps the data. The services start in order: Pushgateway, then Prometheus, then Grafana, each one waiting for the healthcheck of the previous one.

## Services and ports

Every port is published on `127.0.0.1` only (`BIND_ADDRESS`): the services cannot be reached from another machine of the network. The ports below are the defaults; each one is a variable.

| Service | Port (variable) | Image | What it is |
|---|---|---|---|
| `game` | 4173 (`GAME_PORT`) | built from `Dockerfile` (nginx 1.27) | The built game, same address as `npm run start:browser`, so the browser keeps the same origin and the saves |
| `pushgateway` | 9091 (`PUSHGATEWAY_PORT`) | `prom/pushgateway:v1.10.0` | Receives the metrics pushed by hand |
| `prometheus` | 9090 (`PROMETHEUS_PORT`) | `prom/prometheus:v3.0.1` | Scrapes the Pushgateway every 15 s, keeps 7 days or 500 MB |
| `grafana` | 3000 (`GRAFANA_PORT`) | `grafana/grafana:11.4.0` | Dashboard "CodeWash health" |

## Change a port or a setting

Docker Compose reads the `.env` file of the repository (`cp .env.example .env`) and uses the same defaults when a variable is missing. Everything that was fixed in `docker-compose.yml` is a variable:

| Variable | Default | What it sets |
|---|---|---|
| `BIND_ADDRESS` | `127.0.0.1` | The address on which the ports are published. `0.0.0.0` opens them to the network: do not, with the default Grafana password |
| `GAME_PORT`, `PUSHGATEWAY_PORT`, `PROMETHEUS_PORT`, `GRAFANA_PORT` | 4173, 9091, 9090, 3000 | The port on your machine (the port inside the container does not change) |
| `GRAFANA_ADMIN_USER`, `GRAFANA_ADMIN_PASSWORD` | `admin`, `admin` | The Grafana account. Only used when the volume is created: see below |
| `PROMETHEUS_RETENTION_TIME`, `PROMETHEUS_RETENTION_SIZE` | `7d`, `500MB` | How long and how much Prometheus keeps |
| `PROMETHEUS_VERSION`, `PUSHGATEWAY_VERSION`, `GRAFANA_VERSION` | `v3.0.1`, `v1.10.0`, `11.4.0` | The image tags |

`docker compose config` prints the file with the values it will use: run it after a change.

**A busy port is not reported by Docker.** On the machine used for the check (Docker Desktop on Windows, commands run from WSL), another program already listened on port 3000. `docker compose up` ended with no error, every container was healthy, but Grafana was not published on the host (`docker compose ps` showed `3000/tcp` instead of `127.0.0.1:3000->3000/tcp`) and `http://localhost:3000` answered the other program. Look at the column "Ports" of `docker compose ps`, and set `GRAFANA_PORT` (or another port variable) when a port is taken.

`CODEWASH_PORT` is not a Docker variable: it is the port of `npm run start:browser` (default 4173), read from the environment or from `.env`.

## Where to see what

- The game: http://localhost:4173. The game must be used in Chrome or Edge for voice recognition, see [MICROPHONE_FEATURE.md](MICROPHONE_FEATURE.md).
- Pushgateway: http://localhost:9091 lists the groups of metrics received.
- Prometheus: http://localhost:9090. The targets are on the page Status, Targets (`prometheus` and `pushgateway`). Try the query `codewash_errors_total`.
- Grafana: http://localhost:3000, user `admin`, password `admin` unless `GRAFANA_ADMIN_PASSWORD` is set. The datasource Prometheus and the dashboard "CodeWash health" are provisioned from `docker/grafana`: nothing to click. The dashboard shows errors by type, crashes and crashes per session, latency p50 and p95 by operation, FPS during battles (average and lowest second), key moments and failed operations.

`admin` / `admin` is the default account of this demo and is safe only because the port is bound to `127.0.0.1`. To choose another password:

```bash
GRAFANA_ADMIN_PASSWORD='something-else' docker compose up -d
```

In PowerShell:

```powershell
$env:GRAFANA_ADMIN_PASSWORD='something-else'; docker compose up -d
```

The password of an existing Grafana volume is not changed by this variable: reset the volume (see below) or change it in Grafana.

## Pushing the monitoring of the game by hand

The "App health" drawer of the game has an export button. It downloads `codewash-health-YYYY-MM-DD.json` (schema, `summary`, `events`). The Pushgateway wants the Prometheus text format, which `toPrometheusText` (`src/monitoring/prometheus.js`) writes from the `summary` of that file. Nothing in the game calls it yet, so the conversion is done with a one-line Node command from the root of the repository:

```bash
node --input-type=module -e "import { readFileSync } from 'node:fs'; import { toPrometheusText } from './src/monitoring/prometheus.js'; process.stdout.write(toPrometheusText(JSON.parse(readFileSync(process.argv[1], 'utf8')).summary));" codewash-health-2026-11-29.json > codewash.prom
```

Then send the text to the Pushgateway:

```bash
curl --data-binary @codewash.prom http://localhost:9091/metrics/job/codewash
```

In PowerShell, use `curl.exe` (`curl` is an alias of another command there) and the same file:

```powershell
curl.exe --data-binary '@codewash.prom' http://localhost:9091/metrics/job/codewash
```

Within about 30 seconds the dashboard shows the values. Pushing again with the same job replaces the metrics of the same names. To remove the group:

```bash
curl -X DELETE http://localhost:9091/metrics/job/codewash
```

In PowerShell: `curl.exe -X DELETE http://localhost:9091/metrics/job/codewash`.

The metric names come from `toPrometheusText`: `codewash_events`, `codewash_errors_total{error_type}`, `codewash_crashes_total`, `codewash_crash_rate`, `codewash_operation_calls_total{operation}`, `codewash_operation_failures_total{operation}`, `codewash_operation_latency_ms{operation,quantile}` (quantiles `0.5` and `0.95`), `codewash_fps_average`, `codewash_fps_min` and `codewash_flow_events_total{flow}`. A metric with no sample is not written, for example the FPS without a battle, and its panel stays empty.

## Privacy

The players are children, and the conclusion of the monitoring work is that nothing leaves the device by default (see [MONITORING.md](MONITORING.md)).

- **There is no automatic sending.** The game never contacts the Pushgateway, Prometheus or Grafana. The only way data gets in is a person running the commands above on an exported file.
- Read the exported file before pushing it: the cleaning of the error messages is best-effort.
- A future sender (the game pushing by itself) would need the explicit consent of the player (or of the parent), an opt-in that is off by default, and no profile name or any identifier of a person in the labels. It would also need a hosted and secured gateway, which this stack is not.

## Reset

`down` keeps the data in two named volumes, `codewash_prometheus-data` and `codewash_grafana-data`. The metrics held by the Pushgateway live in memory and are lost when it stops.

```bash
docker compose down -v
```

removes the containers and both volumes: history of Prometheus and the state of Grafana (password, edits) start again from zero. The saves of the game are in the browser (localStorage of `localhost:4173`), not in a volume: `down -v` does not touch them.

## Limits

- Local demo only: no TLS, no real authentication (a default `admin` password), no backup, a single instance of each service.
- Not a deployment of the game for players: the Electron application and `npm run start:browser` stay the ways to play.
- The Pushgateway keeps no data across a restart, and a pushed value stays until it is replaced or deleted, with no notion of session.
- The dashboard is read-only (`allowUiUpdates: false`); edit `docker/grafana/dashboards/codewash.json` and wait for the next refresh of the provider (30 s).
- The image tags are pinned, so an update is a deliberate change of `docker-compose.yml`.
- The build with `npm ci --ignore-scripts` skips the Electron download, since the container only builds the web app.
