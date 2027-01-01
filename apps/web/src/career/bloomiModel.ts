import {
  coachingPlan,
  finishedDeal,
  type CoachingPlan,
  type Measurement,
  type Desk,
} from '@bloomlab/shared';
import { lookup, today, type Course } from './course';
import { dailyPlan, type Move } from './dailyPlan';
import { due, pipelineRows, offerTests } from './pipelineModel';
import { gaps, records } from './evidenceModel';
import { results } from './businessResults';

export type Destination = Move['to'] | 'due' | 'pricing' | 'evidence';
export type Focus = {
  title: string;
  why: string;
  action: string;
  test: string;
  desk: Desk;
  to: Destination;
  button: string;
  day?: number;
};
export function journal(course: Course, team: boolean) {
  const field = team ? 'bloomi-team' : 'bloomi-mine';
  const saved = lookup(course, field, team ? 'team' : course.seat);
  const plan: CoachingPlan = coachingPlan(saved?.value) ?? {
    goal: '',
    action: '',
    date: '',
    minutes: 30,
    lead: course.seat,
    history: [],
  };
  return { field, saved, plan };
}

function practice(move: Move, systems: boolean): Focus {
  return {
    title: move.title,
    why:
      move.to === 'diagnostic'
        ? 'Your answers guide the next practice session.'
        : 'Your practice record determines this recommendation.',
    action: move.text,
    test:
      move.to === 'diagnostic'
        ? 'Complete all five decisions independently. Explain the choice you were least sure of.'
        : systems
          ? 'Reproduce the exception with a test record. Name the signal that shows the fix worked.'
          : 'Show both views to a reviewer. Can they complete the task without help?',
    desk: 'Delivery',
    to: move.to,
    button: move.action,
    day: move.day,
  };
}
function proof(course: Course): Focus {
  const projects = records(course);
  const missing = projects.find(
    ({ record }) => gaps(record).length || (record.result && !record.source),
  );
  const systems = course.seat === 'A';
  return {
    title: missing ? 'Finish one project record' : 'Make your work easier to verify',
    why: missing
      ? '“' + missing.record.title + '” needs more evidence.'
      : projects.length +
        ' private project records. Pick one example you have permission to discuss.',
    action:
      missing?.record.result && !missing?.record.source
        ? 'Verify the result against its source or leave the figure out.'
        : systems
          ? 'Trace one registration from form to access. Show the expected record, a failed case and the corrected result.'
          : 'Show the mobile page before and after your change. Ask someone to book without hints and record where they hesitate.',
    test: 'A reviewer can name your contribution, what you tested and which outcome is still unknown.',
    desk: 'Portfolio',
    to: 'evidence',
    button: 'Open evidence library',
  };
}
function sales(course: Course, team: boolean, move: Move): Focus {
  const rows = pipelineRows(course, team);
  const pending = rows.find(
    ({ deal: d }) => !finishedDeal(d.stage) && due(d) && d.lead === course.seat,
  );
  const tests = offerTests(rows);
  const declines = tests.find((t) => t.declined && !t.accepted);
  if (pending)
    return {
      title: 'A follow-up is due',
      why: pending.deal.label + ' · ' + pending.deal.date,
      action: pending.deal.action,
      test: 'Record the response or the next agreed date. Check who owns it before contacting anyone.',
      desk: 'Sales',
      to: 'due',
      button: 'Review due actions',
    };
  if (declines)
    return {
      title: 'Revisit one declined offer',
      why: declines.title + ' · ' + declines.declined + ' declined',
      action:
        'Read the buyer’s actual words. Separate a timing problem from a scope or price objection before changing the offer.',
      test: 'Write one question that would distinguish the two explanations.',
      desk: 'Offer',
      to: 'sales',
      button: 'Compare offer tests',
    };
  if (!team && !rows.length && move.title === 'Prepare one conversation')
    return {
      title: 'Find your first opportunity',
      why: 'Start with one public page and one observable problem.',
      action:
        course.seat === 'A'
          ? 'Find a workshop with a date. Check what the page promises after signup. Draft one question about how people get access.'
          : 'Open a service page on your phone. Sketch a clearer route from the first headline to the booking button. Explain one change.',
      test: 'Save one prospect with a specific question and a next step. Label assumptions until the buyer confirms them.',
      desk: 'Sales',
      to: 'sales',
      button: 'Open Win clients',
    };
  return {
    title: team ? 'Rehearse the handoff' : move.title,
    why: rows.length + ' opportunities in this workspace. ' + tests.length + ' offers tracked.',
    action: team
      ? 'One partner plays a buyer who lost a booking. The other traces the path from page to confirmation. Swap roles and compare what you missed.'
      : move.text,
    test: 'Explain who needs help, which step fails and the smallest paid test you could offer.',
    desk: 'Sales',
    to: 'sales',
    button: 'Open Win clients',
  };
}

export function coaching(course: Course, team: boolean, plan: CoachingPlan) {
  const { moves, week } = dailyPlan(course);
  const practiceMove = moves.find((m) => m.slot === 2)!;
  const next = sales(
    course,
    team,
    moves.find((m) => m.slot === 1)!,
  );
  const skill = practice(practiceMove, course.seat === 'A');
  const monthly = results(course, week);
  const [reach, replies, calls, quotes, wins] = [0, 1, 2, 3, 4].map((i) =>
    Number(lookup(course, 'activity-' + week + '-' + i, 'team')?.value ?? 0),
  );
  const review: Focus = {
    title: 'What changed in week ' + (week + 1) + '?',
    why:
      'Shared activity · ' +
      reach +
      ' approaches, ' +
      replies +
      ' replies, ' +
      calls +
      ' calls, ' +
      quotes +
      ' proposals, ' +
      wins +
      ' paid starts.',
    action: 'Based on the month so far, here’s the next check. ' + monthly.tip,
    test: 'Compare one win, one issue caught and the next priority. Give the next action one owner and a review date.',
    desk: 'Mentor',
    to: 'results',
    button: 'Review results',
  };
  const pricing: Focus = {
    title: 'Defend the scope',
    why: 'A buyer asks for an extra round of changes and a lower price.',
    action:
      'Try the original quote, then add the revision and discount. Check each person’s remaining time and payout.',
    test: 'Name the smallest scope you can deliver well and the fee you can defend. Use example amounts in AI practice.',
    desk: 'Pricing',
    to: 'pricing',
    button: 'Try pricing planner',
  };
  const first =
    team || next.to === 'due' || (!practiceMove.correction && practiceMove.to !== 'diagnostic')
      ? next
      : skill;
  const focus = plan.action
    ? {
        ...first,
        title:
          plan.date < today()
            ? 'Your check-in is overdue'
            : plan.date === today()
              ? 'Check in today'
              : 'Keep your commitment',
        why: 'Review on ' + plan.date + ' · Manila',
        action: plan.action,
        test: 'Describe what you actually observed. If you got stuck, record the obstacle and set a smaller next action.',
        desk: 'Mentor' as const,
      }
    : first;
  return {
    Today: focus,
    'Win work': next,
    Offer: {
      title: 'Would a buyer recognize the problem?',
      why: 'A list of tools leaves buyers guessing what they would hire you to do.',
      action:
        'Draft one line for a specific buyer. Name the step that fails, the work you can deliver and how the buyer can verify it.',
      test: 'Read the line to your partner. Can they name the buyer, problem and deliverable without hints?',
      desk: 'Offer',
      to: 'sales',
      button: 'Compare offer tests',
    } satisfies Focus,
    ...(team ? {} : { Practice: skill, Portfolio: proof(course) }),
    Pricing: pricing,
    'Weekly review': review,
  };
}

export function resultLine({ measure, before, after }: Measurement) {
  const delta = after - before;
  return (
    measure +
    ' · ' +
    before +
    ' → ' +
    after +
    ' (' +
    (delta === 0 ? 'no change' : Math.abs(delta) + (delta > 0 ? ' more' : ' fewer')) +
    ')'
  );
}
