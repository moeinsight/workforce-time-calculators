import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  googleCalendarHoursCsv,
  payrollCsv,
  ptoAccrualCsv,
  shiftScheduleCsv,
  weeklyTimesheetCsv,
} from "./index.ts";

describe("timesheet-csv-generators", () => {
  it("builds a weekly timesheet with OT", () => {
    const days = Array.from({ length: 5 }, (_, i) => ({
      date: "2026-12-" + String(8 + i).padStart(2, "0"),
      start: "09:00",
      end: "18:00",
      unpaidBreakMinutes: 60,
    }));
    const r = weeklyTimesheetCsv({
      employeeName: "Alex",
      department: "Ops",
      hourlyRate: 20,
      days,
    });
    assert.equal(r.totalRegularHours, 40);
    assert.equal(r.totalOvertimeHours, 0);
    assert.match(r.csv, /Alex/);
  });

  it("estimates payroll gross and net", () => {
    const r = payrollCsv([
      { name: "Alex", regularHours: 40, ot15Hours: 2, hourlyRate: 25, withholdingPercent: 20 },
    ]);
    assert.equal(r.companyGross, 1075);
    assert.equal(r.companyNetEstimate, 860);
  });

  it("tracks PTO remaining hours", () => {
    const r = ptoAccrualCsv({
      employeeName: "Alex",
      hireDate: "2026-01-01",
      asOfDate: "2026-12-13",
      annualAllowanceHours: 80,
      hoursUsed: 16,
      accrualMode: "annual-grant",
    });
    assert.equal(r.accruedHours, 80);
    assert.equal(r.remainingHours, 64);
  });

  it("warns on overtime in shift schedules", () => {
    const r = shiftScheduleCsv([
      { employeeName: "Alex", date: "2026-12-08", start: "09:00", end: "21:00" },
      { employeeName: "Alex", date: "2026-12-09", start: "09:00", end: "21:00" },
      { employeeName: "Alex", date: "2026-12-10", start: "09:00", end: "21:00" },
      { employeeName: "Alex", date: "2026-12-11", start: "09:00", end: "21:00" },
    ]);
    assert.ok(r.overtimeWarnings.length >= 1);
  });

  it("sums Google Calendar-style events", () => {
    const r = googleCalendarHoursCsv([
      {
        title: "Client A",
        startIso: "2026-12-13T09:00:00.000Z",
        endIso: "2026-12-13T11:00:00.000Z",
      },
      {
        title: "Client B",
        startIso: "2026-12-13T13:00:00.000Z",
        endIso: "2026-12-13T14:30:00.000Z",
      },
    ]);
    assert.equal(r.totalHours, 3.5);
  });
});
