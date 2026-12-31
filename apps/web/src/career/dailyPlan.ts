import { followUp } from '@bloomlab/shared';
import { attempt, nextRound } from './assessment';
import { results } from './businessResults';
import { recommend } from './recommend';
import {
  at,
  currentDay,
  lookup,
  sessionNumber,
  studyPlan,
  today,
  weeks,
  type Course,
} from './course';

export interface Move {
  slot: number;
  title: string;
  text: string;
  action: string;
  to: 'session' | 'sales' | 'diagnostic' | 'portfolio' | 'results' | 'roleplay';
  day?: number;
  correction?: boolean;
}

export function checklist(course: Course, shared: boolean) {
  const field = shared ? 'office-day-team' : 'office-day-mine';
  const entry = lookup(course, field, shared ? 'team' : course.seat);
  const date = today();
  const mask =
    typeof entry?.value === 'object' && entry.value.date === date ? Number(entry.value.mask) : 0;
  return { field, entry, date, mask };
}

const salesSteps = [
  [
    'Check the paid work',
    'Compare actual design and revision hours with your estimate. Note one change for the next brief.',
  ],
  [
    'Check the proposal status',
    'Check whether a buyer still needs an example. Pick one relevant page to show if requested.',
  ],
  [
    'Qualify the project',
    'List which copy, photos and approvals the buyer can provide before you quote the page.',
  ],
  [
    'Turn a reply into a conversation',
    'Ask which step visitors find confusing and whether the buyer can show a recent example.',
  ],
] as const;

function clientMove(course: Course, week: number, weekday: number): Move {
  const {
    totals: [reach, replies, calls, quotes, wins],
    tip,
  } = results(course, week);
  const next = followUp(lookup(course, 'next-followup')?.value);
  const systems = course.seat === 'A';
  const base = { slot: 1, to: 'sales' as const, action: 'Win clients' };
  if (next?.date && next.date <= today())
    return { ...base, title: 'Follow up as agreed', text: next.action };
  // Monthly totals are signals, not a list of open deals. Rotate in new prospects too.
  const step = salesSteps[[wins, quotes, calls, replies].findIndex(Boolean)];
  if ((weekday === 1 || weekday === 3) && step)
    return { ...base, title: step[0], text: systems ? tip : step[1] };
  const prompts = systems
    ? [
        'Practise explaining a checkout review in two sentences.',
        'Pick a past launch. Write one question about where buyers needed manual help.',
        'Identify a course creator with an enrollment date. Check how they describe access after payment.',
        'Ask a launch designer who usually connects checkout to course access.',
        'Find a public workshop page. Note one unclear registration step and draft a question about it.',
        'Review previous replies. Only follow up where you agreed on a date.',
        'Compare two inquiries. Which one had a real deadline and a buyer ready to decide?',
      ]
    : [
        'Practise explaining a mobile landing page review in two sentences.',
        'Pick a promotion you can discuss. Draft one question about how mobile visitors book.',
        'Find a service business with a current offer. Trace the public path from a post to a booking.',
        'Ask a copywriter who builds the landing page once the copy is approved.',
        'Find a video promoting a real event. Check whether the next step is obvious on a phone.',
        'Review any agreed follow-ups. Prepare one visual example for a buyer who requested it.',
        'Compare two promotions. Which one makes it easiest to find the offer and book?',
      ];
  return {
    ...base,
    title: 'Prepare one conversation',
    text: Number(reach) >= 10 && !step && weekday === 1 ? tip : prompts[weekday]!,
  };
}

function practiceMove(course: Course): Move {
  const round = nextRound(course);
  if (!attempt(course, round))
    return {
      slot: 2,
      title: round ? 'Retake your diagnostic' : 'Find your starting point',
      text: 'Answer five questions on your own. Your answers guide your next practice and stay private.',
      action: 'Start diagnostic',
      to: 'diagnostic',
    };
  const focus = recommend(course);
  return {
    slot: 2,
    title: focus.why,
    text: focus.task,
    action: 'Practise in session ' + sessionNumber(focus.day),
    day: focus.day,
    to: 'session',
    correction: !!focus.correction,
  };
}

export function dailyPlan(course: Course) {
  const { next, shared } = studyPlan(course);
  const week = Math.floor(currentDay(course.start) / 7);
  const weekday = at(today()).getUTCDay();
  const systems = course.seat === 'A';
  const row = next === undefined ? undefined : weeks[Math.floor(next / 7)]!.days[next % 7]!;
  const client = clientMove(course, week, weekday);
  const practice = practiceMove(course);
  const build: Move =
    row && next !== undefined
      ? {
          slot: 0,
          title: row[0]!,
          text: row[shared.includes(next) ? 3 : systems ? 1 : 2]!,
          action: 'Session ' + sessionNumber(next),
          to: 'session',
          day: next,
        }
      : {
          slot: 0,
          title: 'Defend one completed project',
          text: 'Explain the client problem, your decision and the evidence. Ask your partner what is still unclear.',
          to: 'roleplay',
          action: 'Rehearse',
        };
  const proof: Move = {
    slot: 3,
    title: 'Save one piece of proof',
    text: systems
      ? 'Record a test, what you expected and what happened. Remove customer details.'
      : 'Save a before-and-after comparison. Explain one design choice and what you checked on mobile.',
    to: 'portfolio',
    action: 'Work sample',
    day: next,
  };
  const review: Move = {
    slot: 4,
    title: weekday === 5 ? 'Close the week together' : 'Update the team numbers',
    text:
      weekday === 5
        ? 'Compare replies, calls and paid starts. Choose one change for next week.'
        : 'Log real conversations and payments once. Keep practice separate and agree on the next owner.',
    to: 'results',
    action: 'Results',
  };
  // Stable slots keep the Office checkmarks intact when priorities change.
  const needsReview = practice.to === 'diagnostic' || practice.correction;
  const moves = needsReview
    ? [practice, client, build, proof, review]
    : [client, build, practice, proof, review];
  return { moves, week, shared: shared[0], weekend: weekday === 0 || weekday === 6 };
}
