# 181 - Prometheus, Pushgateway and Grafana for a local demo

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none

## What

- `docker-compose.yml`: three more services, `pushgateway` (9091), `prometheus` (9090) and `grafana` (3000), with pinned image tags, healthchecks, the named volumes `prometheus-data` and `grafana-data`, and every port bound to `127.0.0.1`.
- `docker/prometheus/prometheus.yml`: jobs `prometheus` and `pushgateway` (with `honor_labels`). Retention of 7 days and 500 MB set on the command line.
- `docker/grafana/provisioning/`: the Prometheus datasource and a dashboard provider.
- `docker/grafana/dashboards/codewash.json`: the dashboard "CodeWash health": errors by type, crashes, crashes per session, latency p50 and p95, FPS during battles, key moments, failed operations. It uses only the names produced by `toPrometheusText` (`src/monitoring/prometheus.js`).
- Grafana sign up, anonymous access, usage reports and update checks are turned off.

## Why

The game has no backend, and Prometheus pulls from a server, so the metrics go through a Pushgateway. The stack lets the team see the dashboard on a demo without hosting anything.

## Proof

- `docker compose config` passes.
- The dashboard is valid JSON and the compose files pass `prettier --check`.
- The Docker daemon was not running on the machine where this was written, so the services were not started there.
