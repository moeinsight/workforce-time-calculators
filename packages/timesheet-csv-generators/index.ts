/**
 * CSV generators for tools #8, #9, #10, #13, #15.
 * Browser-safe string builders. No network.
 */

export function toCsv(headers: string[], rows: Array<Array<string | number>>): string {
  const esc = (v: string | number) => {
    const s = String(v);
    if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  };
  return [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n") + "\n";
}

export type TimesheetDay = {
  date: string;
  start: string;
  end: string;
  unpaidBreakMinutes: number;
};

export function weeklyTimesheetCsv(input: {
  employeeName: string;
  department?: string;
  hourlyRate?: number;
  overtimeMultiplier?: number;
  regularHoursThreshold?: number;
  days: TimesheetDay[];
}): { csv: string; totalRegularHours: number; totalOvertimeHours: number; grossPay: number } {
  const rate = input.hourlyRate ?? 0;
  const otMult = input.overtimeMultiplier ?? 1.5;
  const threshold = input.regularHoursThreshold ?? 40;
  let totalMinutes = 0;
  const rows: Array<Array<string | number>> = [];
  for (const day of input.days) {
    const start = parseHhmm(day.start);
    let end = parseHhmm(day.end);
    if (end < start) end += 24 * 60;
    const net = Math.max(0, end - start - Math.max(0, day.unpaidBreakMinutes));
    totalMinutes += net;
    rows.push([
      input.employeeName,
      input.department ?? "",
      day.date,
      day.start,
      day.end,
      day.unpaidBreakMinutes,
      (net / 60).toFixed(2),
    ]);
  }
  const totalHours = totalMinutes / 60;
  const regularHours = Math.min(totalHours, threshold);
  const overtimeHours = Math.max(0, totalHours - threshold);
  const grossPay = regularHours * rate + overtimeHours * rate * otMult;
  rows.push(["TOTAL", "", "", "", "", "", totalHours.toFixed(2)]);
  rows.push(["REGULAR", "", "", "", "", "", regularHours.toFixed(2)]);
  rows.push(["OVERTIME", "", "", "", "", "", overtimeHours.toFixed(2)]);
  rows.push(["GROSS_PAY_USD", "", "", "", "", "", grossPay.toFixed(2)]);
  return {
    csv: toCsv(
      ["employee", "department", "date", "start", "end", "unpaid_break_min", "hours"],
      rows,
    ),
    totalRegularHours: round(regularHours, 2),
    totalOvertimeHours: round(overtimeHours, 2),
    grossPay: round(grossPay, 2),
  };
}

export type PayrollRow = {
  name: string;
  regularHours: number;
  ot15Hours?: number;
  ot20Hours?: number;
  hourlyRate: number;
  bonus?: number;
  withholdingPercent?: number;
};

export function payrollCsv(rows: PayrollRow[]): {
  csv: string;
  companyGross: number;
  companyNetEstimate: number;
} {
  let companyGross = 0;
  let companyNet = 0;
  const out: Array<Array<string | number>> = [];
  for (const r of rows) {
    const gross =
      r.regularHours * r.hourlyRate +
      (r.ot15Hours ?? 0) * r.hourlyRate * 1.5 +
      (r.ot20Hours ?? 0) * r.hourlyRate * 2 +
      (r.bonus ?? 0);
    const withhold = Math.max(0, Math.min(100, r.withholdingPercent ?? 0)) / 100;
    const net = gross * (1 - withhold);
    companyGross += gross;
    companyNet += net;
    out.push([
      r.name,
      r.regularHours.toFixed(2),
      (r.ot15Hours ?? 0).toFixed(2),
      (r.ot20Hours ?? 0).toFixed(2),
      r.hourlyRate.toFixed(2),
      (r.bonus ?? 0).toFixed(2),
      gross.toFixed(2),
      net.toFixed(2),
    ]);
  }
  return {
    csv: toCsv(
      [
        "name",
        "regular_hours",
        "ot_1_5_hours",
        "ot_2_0_hours",
        "hourly_rate",
        "bonus",
        "gross_pay",
        "net_pay_estimate",
      ],
      out,
    ),
    companyGross: round(companyGross, 2),
    companyNetEstimate: round(companyNet, 2),
  };
}

export type PtoInput = {
  employeeName: string;
  hireDate: string;
  asOfDate: string;
  annualAllowanceHours: number;
  hoursUsed: number;
  /** hours | pay-period | annual-grant */
  accrualMode: "hours" | "pay-period" | "annual-grant";
  hoursWorked?: number;
  accrualPerHour?: number;
  payPeriodsElapsed?: number;
  hoursPerPayPeriod?: number;
};

export function ptoAccrualCsv(input: PtoInput): {
  csv: string;
  accruedHours: number;
  remainingHours: number;
} {
  let accrued = 0;
  if (input.accrualMode === "annual-grant") {
    accrued = input.annualAllowanceHours;
  } else if (input.accrualMode === "hours") {
    accrued = (input.hoursWorked ?? 0) * (input.accrualPerHour ?? 0);
  } else {
    accrued = (input.payPeriodsElapsed ?? 0) * (input.hoursPerPayPeriod ?? 0);
  }
  accrued = Math.min(accrued, input.annualAllowanceHours);
  const remaining = Math.max(0, accrued - input.hoursUsed);
  const csv = toCsv(
    [
      "employee",
      "hire_date",
      "as_of",
      "mode",
      "annual_allowance_hours",
      "accrued_hours",
      "hours_used",
      "remaining_hours",
    ],
    [
      [
        input.employeeName,
        input.hireDate,
        input.asOfDate,
        input.accrualMode,
        input.annualAllowanceHours,
        round(accrued, 2),
        input.hoursUsed,
        round(remaining, 2),
      ],
    ],
  );
  return { csv, accruedHours: round(accrued, 2), remainingHours: round(remaining, 2) };
}

export type ShiftAssignment = {
  employeeName: string;
  date: string;
  start: string;
  end: string;
};

export function shiftScheduleCsv(
  assignments: ShiftAssignment[],
  weeklyOvertimeThresholdHours = 40,
): { csv: string; overtimeWarnings: string[] } {
  const byEmployee = new Map<string, number>();
  const rows: Array<Array<string | number>> = [];
  for (const a of assignments) {
    const start = parseHhmm(a.start);
    let end = parseHhmm(a.end);
    if (end < start) end += 24 * 60;
    const hours = (end - start) / 60;
    byEmployee.set(a.employeeName, (byEmployee.get(a.employeeName) ?? 0) + hours);
    rows.push([a.employeeName, a.date, a.start, a.end, hours.toFixed(2)]);
  }
  const overtimeWarnings: string[] = [];
  for (const [name, hours] of byEmployee) {
    if (hours > weeklyOvertimeThresholdHours) {
      overtimeWarnings.push(
        name + " scheduled " + hours.toFixed(2) + "h over " + weeklyOvertimeThresholdHours + "h threshold",
      );
    }
  }
  return {
    csv: toCsv(["employee", "date", "start", "end", "hours"], rows),
    overtimeWarnings,
  };
}

/** Convert simple calendar event duration rows into a timesheet CSV. */
export function googleCalendarHoursCsv(
  events: Array<{ title: string; startIso: string; endIso: string }>,
): { csv: string; totalHours: number } {
  let totalMinutes = 0;
  const rows: Array<Array<string | number>> = [];
  for (const e of events) {
    const start = Date.parse(e.startIso);
    const end = Date.parse(e.endIso);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
      throw new Error("Invalid event times for: " + e.title);
    }
    const minutes = (end - start) / 60000;
    totalMinutes += minutes;
    rows.push([e.title, e.startIso, e.endIso, (minutes / 60).toFixed(4)]);
  }
  return {
    csv: toCsv(["title", "start", "end", "hours"], rows),
    totalHours: round(totalMinutes / 60, 4),
  };
}

function parseHhmm(value: string): number {
  const m = value.trim().match(/^(\d{1,2}):([0-5]\d)$/);
  if (!m) throw new Error("Invalid HH:MM: " + value);
  return Number(m[1]) * 60 + Number(m[2]);
}

function round(n: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round((n + Number.EPSILON) * f) / f;
}
