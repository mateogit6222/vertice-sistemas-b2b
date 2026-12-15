import type { RoiInputs, RoiResults } from './types';
import { AUTOMATED_FACTOR, CORE_PLAN_COST } from './types';

export function calculateRoi(inputs: RoiInputs): RoiResults {
  const { hoursPerWeek, teamSize, hourlyCost } = inputs;

  const monthlySavings = Math.round(hoursPerWeek * teamSize * 4.33 * hourlyCost * AUTOMATED_FACTOR);
  const annualSavings = monthlySavings * 12;
  const weeklySavings = monthlySavings / 4.33;
  const paybackWeeks = Math.max(1, Math.ceil(CORE_PLAN_COST / Math.max(weeklySavings, 1)));

  return {
    monthlySavings,
    annualSavings,
    weeklySavings,
    paybackWeeks,
  };
}

export const ROI_SLIDER_CONFIG = {
  hoursPerWeek: { min: 2, max: 30, step: 1, default: 8 },
  teamSize: { min: 1, max: 20, step: 1, default: 3 },
  hourlyCost: { min: 15, max: 75, step: 1, default: 28 },
} as const;