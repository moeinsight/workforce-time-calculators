import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  averageTimes,
  breakDeduction,
  decimalToHoursMinutes,
  durationBetween,
  hoursMinutesToDecimal,
  legalBillingIncrement,
  minutesToDecimal,
} from "./index.ts";

describe("minutesToDecimal", () => {
  it("matches the CSV row for 45 minutes", () => {
    const r = minutesToDecimal(45);
    assert.equal(r.exact4, 0.75);
    assert.equal(r.payroll2, 0.75);
    assert.equal(r.quarterHourNearest, 0.75);
    assert.equal(r.legal6MinRoundUp, 0.8);
  });

  it("matches the CSV row for 1 minute", () => {
    const r = minutesToDecimal(1);
    assert.equal(r.exact4, 0.0167);
    assert.equal(r.payroll2, 0.02);
    assert.equal(r.quarterHourNearest, 0);
    assert.equal(r.legal6MinRoundUp, 0.1);
  });
});

describe("hoursMinutesToDecimal", () => {
  it("converts 7h 45m", () => {
    const r = hoursMinutesToDecimal(7, 45);
    assert.equal(r.exact4, 7.75);
    assert.equal(r.payroll2, 7.75);
  });
});

describe("decimalToHoursMinutes", () => {
  it("converts 7.85", () => {
    const r = decimalToHoursMinutes(7.85);
    assert.equal(r.hours, 7);
    assert.equal(r.minutes, 51);
    assert.equal(r.hhmm, "7:51");
  });
});

describe("durationBetween", () => {
  it("handles overnight shifts and unpaid breaks", () => {
    const r = durationBetween("22:00", "06:30", 30);
    assert.equal(r.crossedMidnight, true);
    assert.equal(r.grossMinutes, 510);
    assert.equal(r.netMinutes, 480);
    assert.equal(r.netHhmm, "8:00");
    assert.equal(r.netDecimalPayroll2, 8);
  });
});

describe("averageTimes", () => {
  it("averages HH:MM samples", () => {
    const r = averageTimes(["0:30", "1:00", "1:30"]);
    assert.equal(r.count, 3);
    assert.equal(r.averageMinutes, 60);
    assert.equal(r.averageDecimalExact4, 1);
  });
});

describe("breakDeduction", () => {
  it("deducts unpaid meal only", () => {
    const r = breakDeduction({
      shiftMinutes: 480,
      unpaidMealMinutes: 30,
      paidRestCount: 2,
      paidRestMinutesEach: 10,
    });
    assert.equal(r.payableMinutes, 450);
    assert.equal(r.paidRestMinutes, 20);
  });
});

describe("legalBillingIncrement", () => {
  it("rounds 7 minutes up to 0.2 hours", () => {
    const r = legalBillingIncrement(7);
    assert.equal(r.billedUnits, 2);
    assert.equal(r.billedDecimalHours, 0.2);
  });
});
