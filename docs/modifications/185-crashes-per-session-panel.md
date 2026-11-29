# 185 - The crash panel shows crashes per session

- **Date:** 2026-11-29
- **Commit(s):** `see git log`
- **Debt item:** none

## What

- `docker/grafana/dashboards/codewash.json`: the panel "Crash rate" becomes "Crashes per session", with the unit `none` and the thresholds orange at 0.1 and red at 0.5.

## Why

`codewash_crash_rate` is the number of crashes divided by the sessions started, rounded to 0.1 (`src/monitoring/analysis.js`). It is not a ratio, so a percent unit was wrong.

## Proof

- The dashboard is valid JSON and passes `prettier --check`.
