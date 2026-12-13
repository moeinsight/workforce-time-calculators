import {
  DEFAULT_ROI_INPUTS,
  calculateRoi,
  type RoiInputs,
  type RoiResults,
} from "./calculate.ts";

export type RoiPresetScenario = {
  id: string;
  name: string;
  teamSize: number;
  hourlyWage: number;
  idleHoursPerDay: number;
};

/**
 * Example team scenarios for the preset lookup table.
 * Every row uses the calculator defaults for workdays (22) and recovery (30%).
 * These are illustrative assumptions, not measured results.
 */
export const ROI_PRESET_SCENARIOS: RoiPresetScenario[] = [
  {
    id: "small-remote-team",
    name: "Small remote team (10 people)",
    teamSize: 10,
    hourlyWage: 25,
    idleHoursPerDay: 1,
  },
  {
    id: "growing-agency-ops",
    name: "Growing agency / ops team (25 people)",
    teamSize: 25,
    hourlyWage: 32,
    idleHoursPerDay: 1.5,
  },
  {
    id: "midsize-support-sales",
    name: "Mid-size support / sales team (50 people)",
    teamSize: 50,
    hourlyWage: 24,
    idleHoursPerDay: 1.5,
  },
  {
    id: "tech-engineering-org",
    name: "Tech / engineering org (100 people)",
    teamSize: 100,
    hourlyWage: 55,
    idleHoursPerDay: 1,
  },
];

export const ROI_PRESET_WORKDAYS = DEFAULT_ROI_INPUTS.workDaysPerMonth;
export const ROI_PRESET_RECOVERY_RATE = DEFAULT_ROI_INPUTS.recoveryRate;

export function presetToInputs(preset: RoiPresetScenario): RoiInputs {
  return {
    teamSize: preset.teamSize,
    hourlyWage: preset.hourlyWage,
    idleHoursPerDay: preset.idleHoursPerDay,
    workDaysPerMonth: ROI_PRESET_WORKDAYS,
    recoveryRate: ROI_PRESET_RECOVERY_RATE,
  };
}

export function calculatePreset(preset: RoiPresetScenario): RoiResults {
  return calculateRoi(presetToInputs(preset));
}
