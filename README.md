# Workforce time calculators

Open formulas, reference tables, and reusable TypeScript modules behind the RemoteTeamOps workforce tools.

**Tools Hub (all live calculators):** [RemoteTeamOps Free Payroll & Time Card Calculators](https://remoteteamops.com/tools/)

**Live calculators:**
- [Employee Monitoring ROI & Idle Loss Calculator](https://remoteteamops.com/tools/employee-monitoring-roi-calculator/)
- [Hours to Decimal Calculator](https://remoteteamops.com/tools/hours-to-decimal-calculator/)
- [Time Card Calculator (with Lunch Breaks)](https://remoteteamops.com/tools/time-card-calculator/)
- [Biweekly Time Card Calculator (2 Weeks)](https://remoteteamops.com/tools/biweekly-time-card-calculator/)

[RemoteTeamOps.com](https://remoteteamops.com) publishes browser-based calculators for payroll timekeeping, time card math, and employee monitoring ROI. This repository is the public record of the formulas and static reference tables those pages use. No affiliate links. No account required to read the math.

Checked against the live calculator implementations and CSV tables on **2026-12-19** (Asia/Shanghai).

## What is in this repo

| Path | Role |
| --- | --- |
| [packages/monitoring-roi-model](packages/monitoring-roi-model) | Base ROI / idle-loss math (matches the live page) |
| [packages/decimal-time-math](packages/decimal-time-math) | Tools T-01, T-02, T-03, T-06 decimal time, lunch break & duration helpers |
| [packages/timesheet-csv-generators](packages/timesheet-csv-generators) | Tools T-04, T-05, T-07, T-08 rate, PTO/FMLA, gross pay & salary helpers |
| [reference-tables/minutes-to-decimal-chart.csv](reference-tables/minutes-to-decimal-chart.csv) | 1–60 minute decimal chart |
| [reference-tables/us-state-monitoring-laws.csv](reference-tables/us-state-monitoring-laws.csv) | 50 states + DC monitoring notice quick reference |

## Online tools (9)

Only paths that currently return HTTP 200 are marked **Live** with full links. Planned paths (T-04 through T-08) are listed for the current production roadmap; they are not online demos yet.

| ID | Tool | Module | Status | URL |
| --- | --- | --- | --- | --- |
| Base | Employee Monitoring ROI & Idle Loss Calculator | monitoring-roi-model | **Live** | https://remoteteamops.com/tools/employee-monitoring-roi-calculator/ |
| T-01 | Hours to Decimal Calculator | decimal-time-math | **Live** | https://remoteteamops.com/tools/hours-to-decimal-calculator/ |
| T-02 | Time Card Calculator (with Lunch Breaks) | decimal-time-math | **Live** | https://remoteteamops.com/tools/time-card-calculator/ |
| T-03 | Biweekly Time Card Calculator (2 Weeks) | decimal-time-math | **Live** | https://remoteteamops.com/tools/biweekly-time-card-calculator/ |
| T-04 | Billable Hours & 1099 Rate Calculator | timesheet-csv-generators | Planned | `/tools/billable-hours-calculator/` |
| T-05 | PTO & Vacation Hours Calculator | timesheet-csv-generators | Planned | `/tools/pto-hours-calculator/` |
| T-06 | Hours + Hours (Time Adder) Calculator | decimal-time-math | Planned | `/tools/hours-and-minutes-calculator/` |
| T-07 | Hours & Gross Pay Calculator | timesheet-csv-generators | Planned | `/tools/hours-and-pay-calculator/` |
| T-08 | Salary to Hourly Rate Converter | timesheet-csv-generators | Planned | `/tools/salary-to-hourly-calculator/` |

## Formulas

### Base Tool — Monitoring ROI / idle loss

Matches the live calculator defaults: 15 people, $28/hr, 1.5 idle hours/day, 22 workdays/month, 30% recovery.

- Monthly idle loss = teamSize × hourlyWage × idleHoursPerDay × workDaysPerMonth
- Annual idle loss = monthlyLoss × 12
- Monthly recovered = monthlyLoss × recoveryRate (clamped to 10%–50%)
- Reference tool cost = teamSize × {$3, $10} per seat per month (planning range, not a market quote)
- ROI multiple = monthlyRecovered ÷ monthly tool cost

Default scenario: monthly loss **$13,860**, recovered **$4,158**, about **92.4×** at $3/seat and **27.7×** at $10/seat.

### Tool T-01 — Decimal hours

For minutes `m` in 0–60 (see `reference-tables/minutes-to-decimal-chart.csv` for every row):

- Exact 4 dp = round(m / 60, 4)
- Payroll 2 dp = round(m / 60, 2)
- Quarter-hour nearest = round(round(m / 15) × 0.25, 2)

Decimal → clock time uses totalMinutes = round(decimal × 60), then hours and minutes.

### Tools T-02 / T-03 — Weekly & Biweekly Time Card (with lunch breaks)

- Daily net minutes = end − start − unpaid lunch minutes (if end < start, add 24 hours for overnight shifts)
- Weekly / biweekly totals reported in both `HH:MM` and decimal hours (`round(totalMinutes / 60, 2)`)
- Biweekly mode (T-03) tracks 14 days and flags weekly hours exceeding the overtime threshold (default 40h/week)

### Tool T-04 — Billable hours & 1099 hourly rate

- Gross billable revenue = billableHours × hourlyRate
- Target hourly rate = (targetNetIncome + annualOverhead) ÷ (billableWeeks × billableHoursPerWeek), adjusted for estimated self-employment tax

**General information, not tax or accounting advice.**

### Tool T-05 — PTO accrual & FMLA 1,250-hour check

- PTO days equivalent = accruedPtoHours ÷ standardWorkdayHours (default 8h)
- FMLA eligibility check compares trailing 12-month worked hours against the 1,250-hour threshold

**General information, not legal advice.** Confirm current statutes and employer policies before relying on any entry.

### Tool T-06 — Hours + hours (time adder)

Sums or subtracts multiple `HH:MM` entries into total minutes, formatted as `HH:MM` and decimal hours.

### Tool T-07 — Hours & gross pay

- Regular pay = min(weeklyHours, otThreshold) × hourlyRate
- Overtime pay = max(0, weeklyHours − otThreshold) × hourlyRate × 1.5
- Gross pay = regularPay + overtimePay (pre-tax only; federal, state, and local tax withholdings are excluded)

### Tool T-08 — Salary to hourly rate

- Hourly rate = annualSalary ÷ (weeksPerYear × hoursPerWeek) (default 52 weeks × 40 hours = 2,080 hours/year)
- Supports bidirectional conversion across annual, monthly, biweekly, weekly, and hourly rates

## Run the tests

Node 22+:

```bash
npm test
