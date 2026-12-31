import { attempt, grade, reviewSession, tracks } from './assessment';
import { lookup, studyPlan, sessionNumber, type Course } from './course';
import { labs } from './labs';
import type { Trial } from './FieldLab';

const goals = [
  'Explain the first mismatch and one other possible cause.',
  'Trace a claim to a specific record or buyer statement.',
  'Name the test, one exception and when to stop.',
  'Separate what you can deliver from what needs approval.',
  'Give your partner a decision and one next step.',
];
const scores = ['Diagnosis', 'Evidence', 'Safe testing', 'Scope', 'Communication'];
type Suggestion = { day: number; why: string; task: string; correction?: boolean };
export function recommend(course: Course): Suggestion {
  const checks = Array.from({ length: 20 }, (_, i) => ({
    day: Math.floor(i / 5) * 7 + (i % 5),
    review: lookup(course, 'review-' + i)?.value as
      { marks: number[]; blocked: boolean } | undefined,
  }));
  const unsafe = checks.find((c) => c.review?.blocked);
  if (unsafe)
    return {
      day: unsafe.day,
      correction: true,
      why: 'Your review flagged a safety issue.',
      task: 'Correct the risk with fictional data. Repeat the check and revise your self-review.',
    };
  const round = attempt(course, 2) ? 2 : attempt(course, 1) ? 1 : 0;
  const baseline = attempt(course, round);
  const result = baseline && grade(round, course.seat, baseline.picks);
  const critical = result?.items.findIndex(
    (item, i) =>
      item.critical && !lookup(course, 'review-' + (sessionNumber(reviewSession[i]!) - 1)),
  );
  if (critical !== undefined && critical >= 0)
    return {
      day: reviewSession[critical]!,
      correction: true,
      why: 'Safety flag in ' + tracks[critical]?.toLowerCase() + '.',
      task: 'Explain why the risky choice fails, then run the practice case and record a safe correction.',
    };
  const failed = labs.findIndex((lab, i) => {
    const choice = lookup(course, 'lab-' + (i + 4))?.value as Trial | undefined;
    return choice && (choice.pick !== lab.fault || choice.repair !== lab.fix);
  });
  if (failed >= 0)
    return {
      day: (failed + 4) * 7,
      correction: true,
      why: 'Your saved case needs another look.',
      task: labs[failed]!.title + ' Trace the first mismatch and save a corrected decision.',
    };
  const weak = checks
    .filter((c) => c.review && c.review.marks.reduce((a, b) => a + b, 0) < 8)
    .at(-1);
  if (weak?.review) {
    const marks = weak.review.marks;
    const i = marks.indexOf(Math.min(...marks));
    return {
      day: weak.day,
      correction: true,
      why: scores[i] + ' was a low score in your self-review.',
      task: goals[i] + ' Retest and update your rating.',
    };
  }
  if (result && result.points < 10) {
    const focus = result.items
      .map((item, i) => ({ i, score: item.earned }))
      .filter((t) => t.score < 2 && !lookup(course, 'review-' + [0, 5, 11, 16, 17][t.i]!))
      .sort((a, b) => a.score - b.score)[0];
    if (focus)
      return {
        day: reviewSession[focus.i]!,
        correction: true,
        why: tracks[focus.i] + ' needs practice based on your latest diagnostic.',
        task: result.items[focus.i]!.why,
      };
  }
  const next = studyPlan(course).next;
  return {
    day: next ?? 179,
    why:
      next === undefined
        ? 'All sessions checked.'
        : result?.path === 'Stretch'
          ? 'Ready for a harder example.'
          : 'Continue your own plan.',
    task:
      next === undefined
        ? 'Defend one sample and name what you still cannot prove.'
        : course.seat === 'A'
          ? 'Predict the failure, then show the record that proves or disproves it.'
          : 'Show the customer’s next step without narrating. Ask your partner where they hesitate.',
  };
}
