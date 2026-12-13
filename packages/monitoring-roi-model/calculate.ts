/**
 * Pure front-end math for the Employee Monitoring ROI & Idle Loss Calculator.
 * Kept in sync with RemoteTeamOps web/src/lib/tools/roi-idle-loss/calculate.ts.
 * All values are estimates based on user assumptions — not guaranteed savings.
 */

export type RoiInputs = {
  teamSize: number;
  hourlyWage: number;
  idleHoursPerDay: number;
  workDaysPerMonth: number;
  /** Recovery rate as a fraction, e.g. 0.30 for 30%. */
  recoveryRate: number;
};

export type RoiResults = {
  monthlyLoss: number;
  annualLoss: number;
  monthlyRecovered: number;
  annualRecovered: number;
  /** Reference tool cost at $3 / seat / month (planning assumption). */
  lowToolCostMonthly: number;
  /** Reference tool cost at $10 / seat / month (planning assumption). */
  highToolCostMonthly: number;
  lowToolCostAnnual: number;
  highToolCostAnnual: number;
  /** monthlyRecovered / lowToolCostMonthly when cost > 0. */
  roiAtLowCost: number | null;
  /** monthlyRecovered / highToolCostMonthly when cost > 0. */
  roiAtHighCost: number | null;
};

export const DEFAULT_ROI_INPUTS: RoiInputs = {
  teamSize: 15,
  hourlyWage: 28,
  idleHoursPerDay: 1.5,
  workDaysPerMonth: 22,
  recoveryRate: 0.3,
};

/** Planning reference range from the tools production table — not a verified market quote. */
export const REFERENCE_TOOL_COST_PER_SEAT = {
  low: 3,
  high: 10,
} as const;

export const RECOVERY_RATE_MIN = 0.1;
export const RECOVERY_RATE_MAX = 0.5;

export function clampRecoveryRate(rate: number): number {
  if (!Number.isFinite(rate)) return DEFAULT_ROI_INPUTS.recoveryRate;
  return Math.min(RECOVERY_RATE_MAX, Math.max(RECOVERY_RATE_MIN, rate));
}

export function sanitizePositive(value: number, fallback: number): number {
  if (!Number.isFinite(value) || value < 0) return fallback;
  return value;
}

export function calculateRoi(raw: RoiInputs): RoiResults {
  const teamSize = sanitizePositive(raw.teamSize, DEFAULT_ROI_INPUTS.teamSize);
  const hourlyWage = sanitizePositive(raw.hourlyWage, DEFAULT_ROI_INPUTS.hourlyWage);
  const idleHoursPerDay = sanitizePositive(
    raw.idleHoursPerDay,
    DEFAULT_ROI_INPUTS.idleHoursPerDay,
  );
  const workDaysPerMonth = sanitizePositive(
    raw.workDaysPerMonth,
    DEFAULT_ROI_INPUTS.workDaysPerMonth,
  );
  const recoveryRate = clampRecoveryRate(raw.recoveryRate);

  const monthlyLoss = teamSize * hourlyWage * idleHoursPerDay * workDaysPerMonth;
  const annualLoss = monthlyLoss * 12;
  const monthlyRecovered = monthlyLoss * recoveryRate;
  const annualRecovered = annualLoss * recoveryRate;

  const lowToolCostMonthly = teamSize * REFERENCE_TOOL_COST_PER_SEAT.low;
  const highToolCostMonthly = teamSize * REFERENCE_TOOL_COST_PER_SEAT.high;
  const lowToolCostAnnual = lowToolCostMonthly * 12;
  const highToolCostAnnual = highToolCostMonthly * 12;

  return {
    monthlyLoss,
    annualLoss,
    monthlyRecovered,
    annualRecovered,
    lowToolCostMonthly,
    highToolCostMonthly,
    lowToolCostAnnual,
    highToolCostAnnual,
    roiAtLowCost: lowToolCostMonthly > 0 ? monthlyRecovered / lowToolCostMonthly : null,
    roiAtHighCost: highToolCostMonthly > 0 ? monthlyRecovered / highToolCostMonthly : null,
  };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export function formatRoiMultiple(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toFixed(1) + "x";
}

export function formatPercent(rate: number): string {
  return Math.round(rate * 100) + "%";
}

export const ROI_TOOL_PATH = "/tools/employee-monitoring-roi-calculator/" as const;
