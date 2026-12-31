import { lookup, monthOf, monthStarts, weeks, type Course } from './course';
import type { Capacity } from '@bloomlab/shared';

export const personalTarget = 2500;
export const measures = [
  'Approaches',
  'Useful replies',
  'Calls held',
  'Proposals',
  'Paid starts',
  'Sales hours',
];

export function results(course: Course, week: number) {
  const m = monthOf(week),
    first = monthStarts[m]!,
    end = monthStarts[m + 1]!;
  const pay = (i: number) => Number(lookup(course, 'income-' + m + '-' + i)?.value ?? 0);
  const sum = Math.round((pay(0) + pay(1)) * 100) / 100;
  const totals = measures.map((_, i) => {
    const total = weeks
      .slice(first, end)
      .reduce(
        (n, __, j) =>
          n + Number(lookup(course, 'activity-' + (first + j) + '-' + i, 'team')?.value ?? 0),
        0,
      );
    return Math.round(total * 100) / 100;
  });
  const [reach, replies, calls, quotes, wins] = totals;
  const tip = wins
    ? 'Compare delivery hours with your estimate and ask what recurs next month.'
    : quotes
      ? 'Check the decision date. Ask what is holding up the decision.'
      : calls
        ? 'Check budget, authority and timing before proposing a scope.'
        : replies
          ? 'Ask for a recent example. Offer a short call or an email exchange.'
          : Number(reach) >= 10
            ? 'Review your target buyers before sending more messages. Change one question and test again.'
            : 'Ask past buyers about their next round and approach complementary partners.';

  const received = [0, 1].some((i) => lookup(course, 'income-' + m + '-' + i));
  const gap = Math.max(0, personalTarget * 100 - Math.round(sum * 100)) / 100;
  return { m, first, end, sum, received, gap, totals, tip };
}

// Prices are the learner's own share. Never count the full project twice.
export function estimate(gap: number, input: Capacity) {
  const remaining = Math.round(gap * 100);
  const share = Math.round(input.share * 100);
  const hours = Math.round(input.available * 100);
  const slots = Math.floor(hours / Math.round(input.effort * 100));
  return {
    needed: Math.ceil(remaining / share),
    slots,
    minimum: slots ? Math.ceil(remaining / slots) / 100 : undefined,
    rate: hours ? Math.ceil((remaining * 100) / hours) / 100 : undefined,
    shortfall: Math.max(0, remaining - slots * share) / 100,
  };
}
