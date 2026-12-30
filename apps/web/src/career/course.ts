import weeks from '../../../../packages/shared/src/career-schedule.json';
export { weeks };
export const monthStarts = [0, 4, 8, 13, 17, 21, 26];
export const months = [
  'Find a paying problem',
  'Build the student journey',
  'Run a paid launch',
  'Explain the value',
  'Use AI with judgment',
  'Sell and deliver independently',
];
export const monthOf = (w: number) => monthStarts.findIndex((i) => i > w) - 1;
export const today = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Manila' }).format(new Date());
export const at = (s: string) => new Date(s + 'T12:00Z');
export const plus = (s: string, days: number) =>
  new Date(+at(s) + 86400000 * days).toISOString().slice(0, 10);
export const firstMonday = () => plus(today(), (8 - at(today()).getUTCDay()) % 7);
export const stamp = (start: string, i: number) =>
  at(plus(start, i)).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
export function currentDay(start: string) {
  return Math.min(181, Math.max(0, Math.round((+at(today()) - +at(start)) / 86400000)));
}
export type Seat = 'A' | 'B';
export type Member = {
  seat: Seat;
  name: string;
  units: string[];
  attempts: string[];
  assessed?: boolean;
  practices?: number;
};
export type Entry = {
  owner: Seat | 'team';
  field: string;
  revision: number;
  value: string | number | boolean | Record<string, unknown>;
};
export interface Course {
  seat: Seat;
  start: string;
  members: Member[];
  entries: Entry[];
}
export type Command = Record<string, unknown>;
export type Update = (command: Command) => Promise<boolean>;
export function lookup(course: Course, field: string, owner: Entry['owner'] = course.seat) {
  return course.entries.find((item) => item.owner === owner && item.field === field);
}
export function done(course: Course, seat: Seat, day: number) {
  return (
    lookup(course, 'task-' + day, seat)?.value === true &&
    lookup(course, 'joint-' + day, 'team')?.value === true
  );
}
export function total(course: Course, seat: Seat, week?: number) {
  let n = 0;
  const start = week === undefined ? 0 : week * 7;
  for (let i = start; i < (week === undefined ? 182 : start + 7); i++)
    if (i % 7 < 5 && done(course, seat, i)) n++;
  return n;
}
export const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
export const nameOf = (seat: Seat, course: Course) =>
  course.members.find((person) => person.seat === seat)?.name ??
  (seat === 'A' ? 'Systems partner' : 'Creative partner');
export interface Context {
  course: Course;
  busy: boolean;
  update: Update;
}
export function command(field: string, value: Entry['value'], old?: Entry) {
  return { action: 'set', field, value, revision: old?.revision ?? 0 };
}

export const studyDays = weeks.flatMap((week, w) => week.days.map((_, d) => w * 7 + d));
export const sessionNumber = (day: number) => Math.floor(day / 7) * 5 + (day % 7) + 1;

// Each learner can keep working while a shared step waits for their partner.
export function studyPlan(course: Course) {
  const complete = new Set(
    course.entries
      .filter((e) => e.value === true && (e.owner === course.seat || e.owner === 'team'))
      .map((e) => e.field),
  );
  const own = studyDays.find((day) => !complete.has('task-' + day));
  const shared = studyDays.filter(
    (day) => complete.has('task-' + day) && !complete.has('joint-' + day),
  );
  return { next: own ?? shared[0], shared };
}
