import { followUp } from './businessPlan';

export const coachingModes = ['buyer', 'review'] as const;
export type CoachingMode = (typeof coachingModes)[number];
export const assignmentLimit = 450;
export const coachingHistoryLimit = 6;
export const outcomeMeasures = [
  'Minutes per task',
  'Errors per test run',
  'Useful replies',
  'Paid starts',
] as const;
export type Measurement = {
  measure: (typeof outcomeMeasures)[number];
  before: number;
  after: number;
};
export function validMeasurement(value: unknown): value is Measurement {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.keys(value).length !== 3
  )
    return false;
  const { measure, before, after } = value as Measurement;
  return (
    outcomeMeasures.includes(measure) &&
    [before, after].every((n) => Number.isSafeInteger(n) && n >= 0)
  );
}
export type Reflection = {
  measurement?: Measurement;
  action: string;
  outcome: string;
  date: string;
  lead: 'A' | 'B';
};
export type CoachingPlan = {
  goal: string;
  skills?: string;
  decisions?: string;
  minutes: 15 | 30 | 60;
  action: string;
  date: string;
  lead: 'A' | 'B';
  history: Reflection[];
};
function seat(value: unknown) {
  return value === 'A' || value === 'B';
}
export function coachingPlan(raw: unknown): CoachingPlan | undefined {
  if (
    !raw ||
    typeof raw !== 'object' ||
    Array.isArray(raw) ||
    Object.keys(raw).some(
      (key) =>
        !['goal', 'minutes', 'action', 'date', 'lead', 'history', 'skills', 'decisions'].includes(
          key,
        ),
    )
  )
    return;
  const { goal, minutes, action, date, lead, history, skills, decisions } = raw as CoachingPlan;
  const step = followUp({ action, date }, assignmentLimit);
  if (
    !step ||
    !seat(lead) ||
    typeof goal !== 'string' ||
    goal.length > 160 ||
    [skills, decisions].some(
      (note) => note !== undefined && (typeof note !== 'string' || note.length > 300),
    ) ||
    ![15, 30, 60].includes(minutes) ||
    !Array.isArray(history) ||
    history.length > coachingHistoryLimit
  )
    return;
  const checked: Reflection[] = [];
  for (const row of history) {
    const item = followUp(row, assignmentLimit);
    if (
      !item?.date ||
      Object.keys(row).length !== (row.measurement === undefined ? 4 : 5) ||
      (row.measurement !== undefined && !validMeasurement(row.measurement)) ||
      !seat(row.lead) ||
      typeof row.outcome !== 'string' ||
      !row.outcome.trim() ||
      row.outcome.length > 300
    )
      return;
    checked.push({
      ...item,
      lead: row.lead,
      outcome: row.outcome.trim(),
      ...(row.measurement ? { measurement: { ...row.measurement } } : {}),
    });
  }
  return {
    ...step,
    goal: goal.trim(),
    minutes,
    lead,
    history: checked,
    ...(skills?.trim() ? { skills: skills.trim() } : {}),
    ...(decisions?.trim() ? { decisions: decisions.trim() } : {}),
  };
}
