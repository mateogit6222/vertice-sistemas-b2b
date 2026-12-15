export interface RoiInputs {
  hoursPerWeek: number;
  teamSize: number;
  hourlyCost: number;
}

export interface RoiResults {
  monthlySavings: number;
  annualSavings: number;
  weeklySavings: number;
  paybackWeeks: number;
}

export const AUTOMATED_FACTOR = 0.65;
export const CORE_PLAN_COST = 2900;