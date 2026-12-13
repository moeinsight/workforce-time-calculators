# Workforce time calculators

Open formulas, reference tables, and reusable TypeScript modules behind the RemoteTeamOps workforce tools.

**Live demo (tool #1):** [Employee Monitoring ROI & Idle Loss Calculator](https://remoteteamops.com/tools/employee-monitoring-roi-calculator/)

[RemoteTeamOps.com](https://remoteteamops.com) publishes browser-based calculators for timekeeping, monitoring ROI, and US monitoring notice lookups. This repository is the public record of the formulas and static tables those pages use. No affiliate links. No account required to read the math.

Checked against the live ROI implementation and the CSV tables in this repo on **2026-12-13** (Asia/Shanghai).

## What is in this repo

| Path | Role |
| --- | --- |
| [packages/monitoring-roi-model](packages/monitoring-roi-model) | Tool #1 ROI / idle-loss math (matches the live page) |
| [packages/decimal-time-math](packages/decimal-time-math) | Tools #2, #3, #4, #11, #12, #14 decimal time helpers |
| [packages/us-monitoring-compliance](packages/us-monitoring-compliance) | Tools #5, #6, #7, #16 state lookup + draft text helpers |
| [packages/timesheet-csv-generators](packages/timesheet-csv-generators) | Tools #8, #9, #10, #13, #15 CSV builders |
| [reference-tables/minutes-to-decimal-chart.csv](reference-tables/minutes-to-decimal-chart.csv) | 1–60 minute decimal chart |
| [reference-tables/us-state-monitoring-laws.csv](reference-tables/us-state-monitoring-laws.csv) | 50 states + DC monitoring notice quick reference |

## Online tools (16)

Only paths that currently return HTTP 200 are marked **Live**. Planned paths are listed for the roadmap; they are not online demos yet.

| # | Tool | Package | Status | URL |
| --- | --- | --- | --- | --- |
| 1 | Employee Monitoring ROI & Idle Loss Calculator | monitoring-roi-model | **Live** | https://remoteteamops.com/tools/employee-monitoring-roi-calculator/ |
| 2 | Hours to Decimal Calculator & Timesheet Converter | decimal-time-math | Planned | `/tools/hours-to-decimal-calculator/` |
| 3 | Time Elapsed & Work Duration Calculator | decimal-time-math | Planned | `/tools/time-duration-calculator/` |
| 4 | Decimal to Hours & Minutes Converter | decimal-time-math | Planned | `/tools/decimal-to-hours-calculator/` |
| 5 | US Employee Monitoring Law & Notice Checker | us-monitoring-compliance | Planned | `/tools/employee-monitoring-law-checker/` |
| 6 | Employee Electronic Monitoring Notice Generator | us-monitoring-compliance | Planned | `/tools/electronic-monitoring-notice-generator/` |
| 7 | Employee Monitoring Consent Form Builder | us-monitoring-compliance | Planned | `/tools/employee-monitoring-consent-form-generator/` |
| 8 | Custom Weekly & Bi-Weekly Timesheet Builder | timesheet-csv-generators | Planned | `/tools/weekly-timesheet-generator/` |
| 9 | Free Payroll & Hourly Wage Calculator + Sheet | timesheet-csv-generators | Planned | `/tools/free-payroll-calculator/` |
| 10 | PTO & Paid Time Off Accrual Tracker | timesheet-csv-generators | Planned | `/tools/pto-accrual-calculator/` |
| 11 | Time Average & Shift Mean Calculator | decimal-time-math | Planned | `/tools/time-average-calculator/` |
| 12 | Break Time & Meal Deduction Calculator | decimal-time-math | Planned | `/tools/break-time-calculator/` |
| 13 | Employee Shift & Rotating Schedule Builder | timesheet-csv-generators | Planned | `/tools/shift-schedule-generator/` |
| 14 | 6-Minute Increment Legal Billing Calculator | decimal-time-math | Planned | `/tools/legal-billing-increment-calculator/` |
| 15 | Google Calendar to Timesheet CSV Converter | timesheet-csv-generators | Planned | `/tools/google-calendar-hours-calculator/` |
| 16 | Remote & Hybrid Work Monitoring Policy Generator | us-monitoring-compliance | Planned | `/tools/remote-work-monitoring-policy-generator/` |

## Formulas

### Tool #1 — Monitoring ROI / idle loss

Matches the live calculator defaults: 15 people, $28/hr, 1.5 idle hours/day, 22 workdays/month, 30% recovery.

- Monthly idle loss = teamSize × hourlyWage × idleHoursPerDay × workDaysPerMonth
- Annual idle loss = monthlyLoss × 12
- Monthly recovered = monthlyLoss × recoveryRate (clamped to 10%–50%)
- Reference tool cost = teamSize × {$3, $10} per seat per month (planning range, not a market quote)
- ROI multiple = monthlyRecovered ÷ monthly tool cost

Default scenario: monthly loss **$13,860**, recovered **$4,158**, about **92.4×** at $3/seat and **27.7×** at $10/seat.

### Tools #2 / #4 / #14 — Decimal hours

For minutes `m` in 0–60 (see the CSV for every row):

- Exact 4 dp = round(m / 60, 4)
- Payroll 2 dp = round(m / 60, 2)
- Quarter-hour nearest = round(round(m / 15) × 0.25, 2)
- Legal 6-minute round up = round(ceil(m / 6) × 0.1, 1)

Decimal → clock time uses totalMinutes = round(decimal × 60), then hours and minutes.

### Tool #3 — Duration

Net minutes = end − start − unpaid break. If end < start, add 24 hours (overnight). Report HH:MM and decimal hours.

### Tool #11 — Average

Average minutes across HH:MM, HH:MM:SS, or raw minute samples; also total, min, max, and count.

### Tool #12 — Break deduction

Payable minutes = shift minutes − unpaid meal minutes. Paid rest breaks stay inside payable time.

### Tools #8–#10 / #13 / #15 — CSV helpers

String builders only. Weekly timesheet splits regular vs overtime at a configurable threshold (default 40h). Payroll estimates gross and a simple withholding %. PTO accrual supports annual grant, per-hour, or per-pay-period modes. Shift schedules flag weekly hours over the OT threshold. Calendar rows sum ISO start/end durations.

### Tools #5–#7 / #16 — Compliance helpers

JSON under `packages/us-monitoring-compliance/data/` is generated from `reference-tables/us-state-monitoring-laws.csv` (50 states + DC). Draft notice / consent / policy helpers only fill plain-text templates from that table.

**General information, not legal advice.** Confirm current statutes before relying on any entry.

## Run the tests

Node 22+:

```bash
npm test
```

## License

MIT © 2026 moeinsight. See [LICENSE](LICENSE).

Sources and update notes: [SOURCES.md](SOURCES.md).
