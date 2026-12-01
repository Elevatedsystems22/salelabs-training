/* Starting values for the free AI allowance and purchased calls. The owner changes them on the Costs tab. */
export const ALLOWANCE_DEFAULTS = {
  freePerLead: 3, callPriceCents: 200, minCalls: 5, seatPriceCents: 7500,
  budgetLearn: 8, budgetPractice: 6, budgetExam: 16,
  dailyRoleplay: 15, dailyDrill: 8, dailyPractice: 2, dailyExamTele: 2, dailyExamZoom: 2,
  examTeleCalls: 1, examZoomCalls: 3, learnPackReps: 10,
  // what one free start is counted as (kept on the high side so the real cost stays under budget)
  estRoleplay: 0.15, estDrill: 0.25, estDial: 0.4, estCall: 1.2, estExamTele: 1.5, estExamZoom: 6,
  // Access: a seat lasts accessDays from the agent's first day. Extensions and the monthly plan are paid by the agent.
  accessDays: 15, extendDays: 7, extendPriceCents: 1500, extendBudget: 2,
  monthlyPriceCents: 2999, monthBudgetLearn: 3, monthBudgetPractice: 4, monthBudgetExam: 4,
  monthDailyRoleplay: 10, monthDailyDrill: 6, monthDailyPractice: 1, monthDailyExamTele: 1, monthDailyExamZoom: 1
};
/* Bump when the starting values change, so older saved settings don't override the new plan. */
export const ALLOWANCE_VERSION = 2;
