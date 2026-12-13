/**
 * US employee monitoring compliance helpers for tools #5, #6, #7, #16.
 * Data is generated from reference-tables/us-state-monitoring-laws.csv.
 * General information, not legal advice.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export type StateMonitoringLaw = {
  state: string;
  abbreviation: string;
  priorElectronicMonitoringNoticeRequired: string;
  primaryStatuteCitation: string;
  statutoryCivilPenalty: string;
  callAudioConsentRule: string;
  keyEmployerComplianceNote2026: string;
};

export type StateLawsPayload = {
  version: string;
  sourceCsv: string;
  disclaimer: string;
  states: StateMonitoringLaw[];
};

const here = dirname(fileURLToPath(import.meta.url));

export function loadStateLaws(
  jsonPath = join(here, "data", "us-state-monitoring-laws.json"),
): StateLawsPayload {
  const raw = readFileSync(jsonPath, "utf8");
  return JSON.parse(raw) as StateLawsPayload;
}

export function lookupState(
  abbreviation: string,
  payload?: StateLawsPayload,
): StateMonitoringLaw | undefined {
  const data = payload ?? loadStateLaws();
  const key = abbreviation.trim().toUpperCase();
  return data.states.find((s) => s.abbreviation === key);
}

export function statesRequiringPriorNotice(payload?: StateLawsPayload): StateMonitoringLaw[] {
  const data = payload ?? loadStateLaws();
  return data.states.filter((s) => {
    const v = s.priorElectronicMonitoringNoticeRequired.toLowerCase();
    return v.startsWith("yes") || v.includes("mandatory") || v.includes("conditional");
  });
}

export type NoticeDraftInput = {
  companyName: string;
  effectiveDate: string;
  stateAbbreviation: string;
  monitoringScope: string[];
  contactEmail?: string;
};

/** Plain-text draft notice. Not a substitute for counsel review. */
export function draftElectronicMonitoringNotice(
  input: NoticeDraftInput,
  payload?: StateLawsPayload,
): string {
  const law = lookupState(input.stateAbbreviation, payload);
  const scope = input.monitoringScope.length
    ? input.monitoringScope.map((s) => "- " + s).join("\n")
    : "- Computer use, internet, email, and related systems as described in company policy";
  const statute = law?.primaryStatuteCitation ?? "Applicable federal and state law";
  const note = law?.keyEmployerComplianceNote2026 ?? "Confirm local notice and consent requirements.";
  const lines = [
    "EMPLOYEE ELECTRONIC MONITORING NOTICE",
    "",
    "Company: " + input.companyName,
    "Effective date: " + input.effectiveDate,
    "State: " + (law?.state ?? input.stateAbbreviation),
    "",
    "This notice is general information, not legal advice.",
    "",
    "Reference: " + statute,
    "Compliance note: " + note,
    "",
    "Types of electronic monitoring that may be used:",
    scope,
    "",
    "Questions: " + (input.contactEmail ?? "[contact email]"),
    "",
    "Employee acknowledgement (signature / date): ______________________",
  ];
  return lines.join("\n");
}

export type ConsentDraftInput = {
  companyName: string;
  employeeType: "employee" | "contractor";
  deviceType: "company" | "byod";
  screenshotsEnabled: boolean;
};

export function draftMonitoringConsentForm(input: ConsentDraftInput): string {
  const device =
    input.deviceType === "byod"
      ? "personally owned (BYOD) devices used for work"
      : "company-issued devices";
  const shot = input.screenshotsEnabled
    ? "Screen capture or blurred screenshot features may be enabled."
    : "Screen capture features are not enabled under this acknowledgement.";
  return [
    "EMPLOYEE MONITORING ACKNOWLEDGEMENT",
    "",
    "Company: " + input.companyName,
    "Worker type: " + input.employeeType,
    "Devices covered: " + device,
    shot,
    "",
    "I acknowledge that I have received notice of electronic monitoring practices.",
    "This form is general information, not legal advice.",
    "",
    "Printed name: ______________________",
    "Signature: ______________________",
    "Date: ______________________",
  ].join("\n");
}

export type PolicyDraftInput = {
  companyName: string;
  workModel: "remote" | "hybrid" | "office";
  stateAbbreviation?: string;
};

export function draftRemoteMonitoringPolicy(
  input: PolicyDraftInput,
  payload?: StateLawsPayload,
): string {
  const law = input.stateAbbreviation ? lookupState(input.stateAbbreviation, payload) : undefined;
  return [
    "REMOTE / HYBRID WORK MONITORING POLICY (DRAFT)",
    "",
    "Company: " + input.companyName,
    "Work model: " + input.workModel,
    law ? "Primary state reference: " + law.state + " — " + law.primaryStatuteCitation : "",
    "",
    "1. Purpose. Monitoring is limited to legitimate business needs such as security, timekeeping, and productivity operations.",
    "2. Notice. Employees receive written notice before monitoring begins where required.",
    "3. Scope. Company systems, accounts, and approved work devices are in scope. Personal non-work activity should stay off work systems.",
    "4. Sensitive spaces. Audio/video capture is not used in restrooms, locker rooms, or similar private areas.",
    "5. Access. Monitoring records are limited to authorized personnel.",
    "",
    "General information, not legal advice. Have counsel review before adoption.",
  ]
    .filter(Boolean)
    .join("\n");
}
