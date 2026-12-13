import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  draftElectronicMonitoringNotice,
  loadStateLaws,
  lookupState,
  statesRequiringPriorNotice,
} from "./index.ts";

describe("us-monitoring-compliance", () => {
  it("loads 50 states + DC from the generated JSON", () => {
    const data = loadStateLaws();
    assert.equal(data.states.length, 51);
    assert.match(data.disclaimer, /not legal advice/i);
  });

  it("looks up New York notice requirements", () => {
    const ny = lookupState("ny");
    assert.ok(ny);
    assert.equal(ny!.abbreviation, "NY");
    assert.match(ny!.priorElectronicMonitoringNoticeRequired, /Yes/i);
  });

  it("lists states with prior-notice language", () => {
    const list = statesRequiringPriorNotice();
    assert.ok(list.some((s) => s.abbreviation === "NY"));
    assert.ok(list.some((s) => s.abbreviation === "CT"));
    assert.ok(list.some((s) => s.abbreviation === "DE"));
  });

  it("drafts a notice that cites the CSV statute line", () => {
    const text = draftElectronicMonitoringNotice({
      companyName: "Example Co",
      effectiveDate: "2026-12-13",
      stateAbbreviation: "CT",
      monitoringScope: ["Email", "Internet browsing"],
      contactEmail: "hr@example.com",
    });
    assert.match(text, /Conn\. Gen\. Stat/);
    assert.match(text, /not legal advice/i);
  });
});
