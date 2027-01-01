import { followUp } from './businessPlan';

export const assignmentLimit = 450;
export const coachingHistoryLimit = 6;
export type Reflection = { action: string; outcome: string; date: string; lead: 'A' | 'B' };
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
      Object.keys(row).length !== 4 ||
      !seat(row.lead) ||
      typeof row.outcome !== 'string' ||
      !row.outcome.trim() ||
      row.outcome.length > 300
    )
      return;
    checked.push({ ...item, lead: row.lead, outcome: row.outcome.trim() });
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
