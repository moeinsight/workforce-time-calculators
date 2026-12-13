/**
 * Decimal time math used by RemoteTeamOps tools #2, #3, #4, #11, #12, #14.
 * Pure functions. No network. Values match reference-tables/minutes-to-decimal-chart.csv.
 */

export type DecimalHours = {
  exact4: number;
  payroll2: number;
  quarterHourNearest: number;
  legal6MinRoundUp: number;
};

export function minutesToDecimal(minutes: number): DecimalHours {
  const m = Math.max(0, Math.floor(minutes));
  const exact = m / 60;
  return {
    exact4: round(exact, 4),
    payroll2: round(exact, 2),
    quarterHourNearest: round(Math.round(m / 15) * 0.25, 2),
    legal6MinRoundUp: round(Math.ceil(m / 6) * 0.1, 1),
  };
}

export function hoursMinutesToDecimal(hours: number, minutes: number): DecimalHours {
  const totalMinutes = Math.max(0, hours) * 60 + Math.max(0, minutes);
  const wholeHours = Math.floor(totalMinutes / 60);
  const rem = minutesToDecimal(totalMinutes % 60);
  return {
    exact4: round(wholeHours + rem.exact4, 4),
    payroll2: round(wholeHours + rem.payroll2, 2),
    quarterHourNearest: round(wholeHours + rem.quarterHourNearest, 2),
    legal6MinRoundUp: round(wholeHours + rem.legal6MinRoundUp, 1),
  };
}

export function hhmmToMinutes(value: string): number {
  const trimmed = value.trim();
  const m = trimmed.match(/^(\d{1,3}):([0-5]\d)(?::([0-5]\d))?$/);
  if (!m) {
    throw new Error("Invalid HH:MM value: " + value);
  }
  const h = Number(m[1]);
  const min = Number(m[2]);
  const sec = m[3] ? Number(m[3]) : 0;
  return h * 60 + min + sec / 60;
}

export function decimalToHoursMinutes(decimalHours: number): {
  hours: number;
  minutes: number;
  totalMinutes: number;
  hhmm: string;
  nearest5Minutes: string;
  nearest15Minutes: string;
} {
  if (!Number.isFinite(decimalHours) || decimalHours < 0) {
    throw new Error("decimalHours must be a non-negative finite number");
  }
  const totalMinutes = Math.round(decimalHours * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const nearest5 = Math.round(totalMinutes / 5) * 5;
  const nearest15 = Math.round(totalMinutes / 15) * 15;
  return {
    hours,
    minutes,
    totalMinutes,
    hhmm: hours + ":" + String(minutes).padStart(2, "0"),
    nearest5Minutes: formatMinutesAsHhmm(nearest5),
    nearest15Minutes: formatMinutesAsHhmm(nearest15),
  };
}

export type DurationResult = {
  grossMinutes: number;
  unpaidBreakMinutes: number;
  netMinutes: number;
  netHhmm: string;
  netDecimalExact4: number;
  netDecimalPayroll2: number;
  crossedMidnight: boolean;
};

/** Duration between two clock times. End before start is treated as overnight. */
export function durationBetween(
  startHhmm: string,
  endHhmm: string,
  unpaidBreakMinutes = 0,
): DurationResult {
  const start = hhmmToMinutes(startHhmm);
  let end = hhmmToMinutes(endHhmm);
  let crossedMidnight = false;
  if (end < start) {
    end += 24 * 60;
    crossedMidnight = true;
  }
  const grossMinutes = end - start;
  const breakMins = Math.max(0, unpaidBreakMinutes);
  const netMinutes = Math.max(0, Math.round(grossMinutes - breakMins));
  return {
    grossMinutes,
    unpaidBreakMinutes: breakMins,
    netMinutes,
    netHhmm: formatMinutesAsHhmm(netMinutes),
    netDecimalExact4: round(netMinutes / 60, 4),
    netDecimalPayroll2: round(netMinutes / 60, 2),
    crossedMidnight,
  };
}

export type TimeAverageResult = {
  count: number;
  totalMinutes: number;
  averageMinutes: number;
  averageHhmmss: string;
  averageDecimalExact4: number;
  minMinutes: number;
  maxMinutes: number;
};

export function averageTimes(values: string[]): TimeAverageResult {
  if (!values.length) throw new Error("at least one time value is required");
  const minutes = values.map((v) => {
    if (/^\d+(\.\d+)?$/.test(v.trim())) return Number(v.trim());
    return hhmmToMinutes(v);
  });
  const totalMinutes = minutes.reduce((a, b) => a + b, 0);
  const averageMinutes = totalMinutes / minutes.length;
  return {
    count: minutes.length,
    totalMinutes: round(totalMinutes, 4),
    averageMinutes: round(averageMinutes, 4),
    averageHhmmss: formatMinutesAsHhmmss(averageMinutes),
    averageDecimalExact4: round(averageMinutes / 60, 4),
    minMinutes: Math.min(...minutes),
    maxMinutes: Math.max(...minutes),
  };
}

export type BreakDeductionResult = {
  shiftMinutes: number;
  unpaidMealMinutes: number;
  paidRestMinutes: number;
  payableMinutes: number;
  payableHhmm: string;
  payableDecimalExact4: number;
  unpaidDeductionMinutes: number;
};

export function breakDeduction(input: {
  shiftMinutes: number;
  unpaidMealMinutes?: number;
  paidRestCount?: number;
  paidRestMinutesEach?: number;
}): BreakDeductionResult {
  const shiftMinutes = Math.max(0, input.shiftMinutes);
  const unpaidMealMinutes = Math.max(0, input.unpaidMealMinutes ?? 0);
  const paidRestMinutes =
    Math.max(0, input.paidRestCount ?? 0) * Math.max(0, input.paidRestMinutesEach ?? 0);
  const unpaidDeductionMinutes = unpaidMealMinutes;
  const payableMinutes = Math.max(0, shiftMinutes - unpaidDeductionMinutes);
  return {
    shiftMinutes,
    unpaidMealMinutes,
    paidRestMinutes,
    payableMinutes,
    payableHhmm: formatMinutesAsHhmm(payableMinutes),
    payableDecimalExact4: round(payableMinutes / 60, 4),
    unpaidDeductionMinutes,
  };
}

/** 6-minute (0.1 hour) legal/billing increment, round up. */
export function legalBillingIncrement(minutes: number): {
  minutes: number;
  billedDecimalHours: number;
  billedUnits: number;
} {
  const m = Math.max(0, minutes);
  const billedUnits = Math.ceil(m / 6);
  return {
    minutes: m,
    billedUnits,
    billedDecimalHours: round(billedUnits * 0.1, 1),
  };
}

function round(n: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round((n + Number.EPSILON) * f) / f;
}

function formatMinutesAsHhmm(totalMinutes: number): string {
  const m = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(m / 60);
  const min = m % 60;
  return h + ":" + String(min).padStart(2, "0");
}

function formatMinutesAsHhmmss(totalMinutes: number): string {
  const totalSeconds = Math.round(totalMinutes * 60);
  const h = Math.floor(totalSeconds / 3600);
  const min = Math.floor((totalSeconds % 3600) / 60);
  const sec = totalSeconds % 60;
  return h + ":" + String(min).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
}
