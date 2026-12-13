import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_ROI_INPUTS,
  calculateRoi,
  clampRecoveryRate,
  formatPercent,
  formatRoiMultiple,
  formatUsd,
} from "./calculate.ts";

describe("calculateRoi", () => {
  it("matches the default production-table scenario", () => {
    const result = calculateRoi(DEFAULT_ROI_INPUTS);
    assert.equal(result.monthlyLoss, 13860);
    assert.equal(result.annualLoss, 166320);
    assert.equal(result.monthlyRecovered, 4158);
    assert.equal(result.annualRecovered, 49896);
    assert.equal(result.lowToolCostMonthly, 45);
    assert.equal(result.highToolCostMonthly, 150);
    assert.ok(Math.abs((result.roiAtLowCost ?? 0) - 92.4) < 1e-5);
    assert.ok(Math.abs((result.roiAtHighCost ?? 0) - 27.72) < 1e-5);
  });

  it("scales linearly when team size doubles", () => {
    const base = calculateRoi(DEFAULT_ROI_INPUTS);
    const doubled = calculateRoi({ ...DEFAULT_ROI_INPUTS, teamSize: 30 });
    assert.equal(doubled.monthlyLoss, base.monthlyLoss * 2);
    assert.equal(doubled.annualRecovered, base.annualRecovered * 2);
    assert.equal(doubled.lowToolCostMonthly, 90);
  });

  it("uses a 10% floor and 50% ceiling for recovery rate", () => {
    assert.equal(clampRecoveryRate(0.05), 0.1);
    assert.equal(clampRecoveryRate(0.9), 0.5);
    const low = calculateRoi({ ...DEFAULT_ROI_INPUTS, recoveryRate: 0.05 });
    const high = calculateRoi({ ...DEFAULT_ROI_INPUTS, recoveryRate: 0.9 });
    assert.ok(Math.abs(low.monthlyRecovered - 1386) < 1e-5);
    assert.ok(Math.abs(high.monthlyRecovered - 6930) < 1e-5);
  });

  it("formats money and multiples for the UI", () => {
    assert.equal(formatUsd(13860), "$13,860");
    assert.equal(formatRoiMultiple(92.4), "92.4x");
    assert.equal(formatPercent(0.3), "30%");
  });
});
