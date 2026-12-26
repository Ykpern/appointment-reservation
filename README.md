# Appointment Reservation

[![Tests](https://github.com/Ykpern/appointment-reservation/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/appointment-reservation/actions/workflows/tests.yml)

An appointment list is easier to use when occupied slots and contiguous free time are visible. This local application demonstrates fixed-slot scheduling and basic conflict checks.

## How it works

The reservation store prevents duplicate times in the browser's data. The availability report builds a sequence of slots for a selected day. The interval module counts occupied slots and finds the longest consecutive free run, using minutes from midnight.

### Contiguous slot availability

The interval planner represents times as minutes from midnight and scans the selected fixed-size slot grid.

```mermaid
flowchart TD
    A["Selected day, start/end and duration step"] --> B["Validate interval and parse reservations"]
    B --> C["Build occupied minute set for selected date"]
    C --> D{"Next slot before end?"}
    D -->|No| K["Return occupied slots, available slots and longest free run"]
    D -->|Yes| E{"Slot start reserved?"}
    E -->|Yes| F["Increment occupied and reset free run"]
    E -->|No| G["Add free slot"]
    G --> H["Extend free run and update maximum"]
    F --> I["Advance by slot step"]
    H --> I
    I --> D
```

## Getting started

**Requirements:** Node.js 22 and a modern browser. The repository has no third-party package installation step.

```sh
git clone https://github.com/Ykpern/appointment-reservation.git
cd appointment-reservation
```

Start the local preview server:

```sh
node preview_server.js 8000
```

Visit <http://127.0.0.1:8000>. Use the application controls or sample data as appropriate, select **Generate report** in the reporting panel and export the report as JSON. Generate a second report to inspect field-level changes.

The reporting function can also run directly against the fixture without a browser:

```sh
node -e "const {analyze}=require('./availability_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## Input and sample results

`items` contains date, time and name; `date`, `start`, `end` and `step` configure the selected day and slot grid.

| Field | Shape in the fixture |
| --- | --- |
| `items` | array (2 items; object) |
| `date` | string |
| `start` | integer |
| `end` | integer |
| `step` | integer |

The shipped input in `examples/scenario.json` is reproduced below.

```json
{
  "items": [
    {
      "date": "2026-01-01",
      "time": "09:00",
      "name": "A"
    },
    {
      "date": "2026-01-01",
      "time": "09:30",
      "name": "B"
    }
  ],
  "date": "2026-01-01",
  "start": 9,
  "end": 10,
  "step": 30
}
```

### What to look for in the report

The values below come from an actual local run of the shipped fixture. Arrays and long objects are summarized where necessary; the full command output contains every field. Timings, random IDs or platform-dependent measurements can vary.

| Result field | Meaning | Sample result |
| --- | --- | --- |
| `totalSlots` | Number of generated slots | `2` |
| `available` | Main available slot count | `0` |
| `engineeringAnalysis.longestFreeMinutes` | Longest contiguous free interval | `0` |

The `engineeringAnalysis` section comes from `interval_planner.js`. It uses the assumptions described in the implementation notes above.

### Experiment

Reserve one slot, leave two free and reserve another, then generate a report for that date.

## Repository map

| File or directory | Responsibility |
| --- | --- |
| [`reservation_store.js`](reservation_store.js) | Check reserved fixed slots. |
| [`availability_report.js`](availability_report.js) | Parse the current scenario and assemble the primary and independent reports. |
| [`interval_planner.js`](interval_planner.js) | Calculate contiguous free time. |
| [`examples/scenario.json`](examples/scenario.json) | Reproducible input used by the report and tests. |
| `index.html` / `style.css` | Browser interface and responsive styling. |
| `report_history.js` | Bounded in-memory report snapshots and field-level diff. |
| `preview_server.js` | Loopback preview with a static asset allowlist and health endpoint. |
| `test_*` | Standalone core tests plus scenario, analysis and integration verification. |
| `.github/workflows/tests.yml` | CI commands for the repository. |

## Preview and report history

The preview server binds to loopback and serves a fixed set of application files. `GET /api/health` provides a simple local health response. The application runs in the browser, where the reporter keeps a bounded history of up to ten snapshots in memory and computes added, removed or changed fields (including numeric deltas). The history is discarded on page reload.

## Tests

The scenario and `interval_planner.js` tests check sample-specific behavior, the merged report and preservation of the input. The report-controller test uses a minimal DOM adapter, while the preview-server test makes real loopback HTTP requests. Report-history tests verify snapshots and field differences.

A regression check from [`test_interval_planner.js`](test_interval_planner.js) pins the following sample expectations (excerpt):

```javascript
assert.equal(result.occupied,2);
assert.equal(result.longestFreeMinutes,0);
```

Run the same standalone test scripts configured in GitHub Actions:

```sh
node test_reservation_store.js
node test_availability_report.js
node test_ui.js
node test_interval_planner.js
node test_preview_server.js
node test_report_history.js
```

## Scope and trade-offs

No server-side locking, timezone conversion, payment or appointment confirmation is implemented. Use non-sensitive example names.
