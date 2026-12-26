# Appointment Reservation

An appointment list is easier to use when occupied slots and contiguous free time are visible. This local application demonstrates fixed-slot scheduling and basic conflict checks.

[![Tests](https://github.com/Ykpern/appointment-reservation/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/appointment-reservation/actions/workflows/tests.yml)

## Run the application

**Runtime:** Node.js 22 and a modern browser; no npm installation required.

```sh
git clone https://github.com/Ykpern/appointment-reservation.git
cd appointment-reservation
node preview_server.js 8000
```

Open <http://127.0.0.1:8000>, use the application controls and select **Generate report** in the reporting panel. For a direct terminal run of the sample:

```sh
node -e "const {analyze}=require('./availability_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## The morning is fully booked

The fixture reserves 09:00 and 09:30 within a one-hour window of 30-minute slots. No slots remain available and the independent interval analysis finds zero consecutive free minutes.

- Number of generated slots: `2` (`totalSlots`)
- Main available slot count: `0` (`available`)
- Longest contiguous free interval: `0` (`engineeringAnalysis.longestFreeMinutes`)

Input from [`examples/scenario.json`](examples/scenario.json):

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

`items` contains date, time and name; `date`, `start`, `end` and `step` configure the selected day and slot grid.

## Try it yourself

Reserve one slot, leave two free and reserve another, then generate a report for that date.

## Count free slots and continuous time separately

The reservation store prevents duplicate times in the browser's data. The availability report builds a sequence of slots for a selected day. The interval module counts occupied slots and finds the longest consecutive free run, using minutes from midnight.

Individual openings do not necessarily form a long appointment interval. The minute-based scan joins consecutive free slots and resets at a reservation; storage is local to the browser.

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

## Implementation entry points

- [`reservation_store.js`](reservation_store.js) — Check reserved fixed slots. Code: `reserve`, `sortedReservations`, `initialize`, `render`.
- [`availability_report.js`](availability_report.js) — Appointment availability report (scenario orchestration). Code: `baseAnalyze`, `analyze`, `readData`.
- [`interval_planner.js`](interval_planner.js) — Calculate contiguous free time. Code: `minutes`, `inspect`.

## Report snapshots

Generate another report after editing a scenario. [`report_history.js`](report_history.js) compares changed, added and removed fields, including numeric deltas. Ten in-memory snapshots maximum; reload clears them. [`preview_server.js`](preview_server.js) serves [`index.html`](index.html), [`style.css`](style.css) and `GET /api/health`.

## What this prototype does not provide

No server-side locking, timezone conversion, payment or appointment confirmation is implemented. Use non-sensitive example names.

## Automated checks

Commands in [GitHub Actions](.github/workflows/tests.yml):

```sh
node test_reservation_store.js
node test_availability_report.js
node test_ui.js
node test_interval_planner.js
node test_preview_server.js
node test_report_history.js
```

[`test_interval_planner.js`](test_interval_planner.js) checks the sample invariants, including:

```javascript
assert.equal(result.occupied,2);
assert.equal(result.longestFreeMinutes,0);
```
