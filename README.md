# Appointment Reservation

A local reservation tool with time-slot conflict checks.

## Overview

Each local slot may be reserved once and can be cancelled. No external booking or payment system.

## Architecture

The frontend consists of semantic HTML, responsive CSS, and a JavaScript model. Pure state-management or validation functions are exported for automated tests. Browser event handlers interact directly with the rendered interface.

## Getting started

From the repository root:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000 in a modern browser. The app does not require npm dependencies.

## Project layout

| File | Purpose |
|---|---|
| index.html | Application layout |
| style.css | Responsive styling |
| reservation_store.js | Core logic and interface handlers |
| test_reservation_store.js | Automated model tests |

## Testing

```sh
node test_reservation_store.js
```

The test suite validates the core domain logic independently of the browser. Browser interaction requires manual smoke testing.

## Limitations and extensions

Each local slot may be reserved once and can be cancelled. No external booking or payment system. Potential extensions include improved accessibility, end-to-end browser tests and a production backend when relevant.

## Advanced reporting dashboard

Generate bookable slots for a selected date, flag conflicts, list occupied slots and display scheduling utilization.

The additional report panel reads the application's current local state, processes it through an independent data analysis module, and offers an explicit JSON export. No external network requests are required by this feature.

Run both test suites:

    node test_reservation_store.js
    node test_availability_report.js

The advanced logic lives in availability_report.js, the reproducible input in examples/scenario.json, and the independent verification in test_availability_report.js.

The browser-side reporting events can additionally be verified with node test_ui.js. This test exercises the report generation and export controls through a minimal DOM adapter; real browser/device compatibility still requires manual testing.

## Domain-specific architecture

**Time interval occupancy and maximum contiguous availability.** The independent `interval_planner.js` analysis runs on the browser's current state and on the sample fixture, with results included under `engineeringAnalysis` in the reporting panel. No external services or dependencies are needed.

| Module | Responsibility |
|---|---|
| `reservation_store.js` | Domain model and interactive application |
| `availability_report.js` | JSON reporting and export orchestration |
| `interval_planner.js` | Time interval occupancy and maximum contiguous availability |
| `test_reservation_store.js`, `test_availability_report.js` | Core and report checks |
| `test_interval_planner.js` | Domain behavior, integration and input immutability |
| `test_ui.js` | Browser report-controller verification |

Run the new analysis suite with `node test_interval_planner.js`. The report panel exercises the same function directly in the browser.

## Local preview and report comparisons

Run `node preview_server.js 8000` and open http://127.0.0.1:8000. The loopback preview server serves an explicit asset allowlist and a health endpoint; it does not expose the repository directory. Report generation also maintains an in-memory, bounded history in `report_history.js`. Generate two reports to inspect added, removed and changed fields, including numerical deltas. The history is discarded on reload. `test_preview_server.js` exercises real HTTP requests and `test_report_history.js` verifies snapshot and diff behavior.
