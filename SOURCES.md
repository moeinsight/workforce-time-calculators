# Sources

This repository records open formulas and static reference tables used by [RemoteTeamOps](https://remoteteamops.com) workforce tools. Numbers below were checked on **2026-12-13** (Asia/Shanghai).

No affiliate links were used as the source of a formula or table cell.

## Monitoring ROI model

- Live implementation: RemoteTeamOps `web/src/lib/tools/roi-idle-loss/calculate.ts` (public behavior of https://remoteteamops.com/tools/employee-monitoring-roi-calculator/).
- Default inputs and the $3–$10 / seat planning band come from the RemoteTeamOps tools production table. They are planning assumptions, not measured savings or a verified market survey.

## Minutes → decimal chart

- Generated locally with the same rounding rules published in `reference-tables/minutes-to-decimal-chart.csv` (1–60 minutes).
- Package `packages/decimal-time-math` is tested against selected CSV rows (1 and 45 minutes) plus the overnight duration example used by the duration tool brief.

## US state monitoring laws table

- `reference-tables/us-state-monitoring-laws.csv` and the generated JSON under `packages/us-monitoring-compliance/data/`.
- The CSV is a quick-reference compilation for product tooling. It is **general information, not legal advice**. Statute text, penalties, and effective dates can change; verify against official sources before compliance decisions.

## Timesheet / payroll / PTO / schedule CSV helpers

- Derived from the RemoteTeamOps tools production briefs for tools #8, #9, #10, #13, and #15.
- Withholding % and overtime multipliers are user inputs for estimation only.
