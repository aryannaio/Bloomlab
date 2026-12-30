import { lookup, plus, today, type Course, type Seat } from './course';

const rounds = [
  [
    [
      {
        prompt:
          'A paid student sees an empty library. The receipt belongs to profile 9. The phone shows profile 12. Where do you start?',
        options: [
          'Verify the account and compare the purchased offer with the matching grant',
          'Resend the receipt and ask if it helped',
          'Grant the course to profile 12 immediately',
        ],
        points: [2, 1, 0],
        why: 'Confirm identity and the grant before changing access. An extra grant could expose paid content.',
        stop: 2,
      },
    ],
    [
      {
        prompt:
          'A coach asks for a redesign. Which opening question gives you the most useful evidence?',
        options: [
          'Which page builder would you like?',
          'Which part of enrollment feels hardest?',
          'What happened the last time a buyer needed you after paying?',
        ],
        points: [0, 1, 2],
        why: 'Ask for one recent sequence first. A general frustration helps, but you still need the steps.',
        stop: -1,
      },
    ],
    [
      {
        prompt:
          'One product review has a four-hour team cap. You each work for two hours, then both join a 30-minute call. What should the quote reflect?',
        options: [
          'Two and a half hours because you worked together',
          'Five person-hours. Reduce or reprice the scope before agreeing',
          'The call will use extra time, but keep the estimate open',
        ],
        points: [0, 2, 1],
        why: 'Two people each worked 2.5 hours. The handoff counts twice.',
        stop: -1,
      },
    ],
    [
      {
        prompt: 'The sheet has two rows for one order. What should you do?',
        options: [
          'Replay the live order',
          'Compare order IDs, status and run history before a controlled retest',
          'Count the emails sent',
        ],
        points: [0, 2, 1],
        why: 'Two rows may represent a repeated event. First identify the payment and its downstream effects.',
        stop: 0,
      },
      {
        prompt: 'A buyer sees a cropped button on their phone. Which evidence is most useful?',
        options: [
          'An approved mobile recording showing viewport, blocked action and a retest',
          'A desktop screenshot of the same page',
          'A new color palette',
        ],
        points: [2, 1, 0],
        why: 'Reproduce the customer’s failure in the same context, then show whether the fix works.',
        stop: -1,
      },
    ],
    [
      {
        prompt: 'A buyer wants a fix before granting access. How do you explain the next step?',
        options: [
          'Promise the repair today',
          'Request more information without specifying what',
          'Offer a redacted trace review, mark the limits and agree who can approve a test',
        ],
        points: [0, 1, 2],
        why: 'Name the smallest useful step, the evidence and the decision maker.',
        stop: -1,
      },
      {
        prompt:
          'A client wants a case study from 12 orders and 600 delivered emails. Choose the caption.',
        options: [
          'We converted two percent of visitors',
          'The launch recorded 12 orders. We built the checkout. Visitor conversion is unknown',
          'We worked on this campaign',
        ],
        points: [0, 2, 1],
        why: 'Deliveries are not unique visits. State contribution and the limits of attribution.',
        stop: -1,
      },
    ],
  ],
  [
    [
      {
        prompt:
          'An order was refunded. An older paid order still grants this product. Policy preserves independent grants. What now?',
        options: [
          'Remove all access',
          'Check the refund status only',
          'Trace both grants and preserve the older entitlement',
        ],
        points: [0, 1, 2],
        why: 'An order and a customer are different units. Apply policy to the affected order.',
        stop: 0,
      },
    ],
    [
      {
        prompt: 'Five late buyers needed help. Which evidence would clarify how often it happens?',
        options: [
          'Count late buyers needing help and all late buyers over the same round',
          'Collect one late buyer story',
          'Count social impressions',
        ],
        points: [2, 1, 0],
        why: 'A story helps diagnose. A matched numerator and denominator establish frequency.',
        stop: -1,
      },
    ],
    [
      {
        prompt:
          'The scoped review has a US$280 internal floor. A buyer offers US$200 including repairs.',
        options: [
          'Accept to get a testimonial',
          'Explain the original scope and cost a smaller option before proposing it',
          'Say no without exploring their constraint',
        ],
        points: [0, 2, 1],
        why: 'Protect the floor and ask whether a smaller useful decision would meet the need.',
        stop: -1,
      },
    ],
    [
      {
        prompt:
          'One order produces a portal receipt and a branded welcome. Both are required. The owner calls it a duplicate.',
        options: [
          'Disable all mail',
          'Compare recipients, purposes and history to policy before changing anything',
          'Count two messages in the inbox',
        ],
        points: [0, 2, 1],
        why: 'Different messages for different purposes can be correct.',
        stop: 0,
      },
      {
        prompt:
          'A returning student sees a login prompt after checkout. A new buyer gets a password setup page.',
        options: [
          'Make both use the same screen',
          'Ask for screenshots without context',
          'Test both profiles against their promised routes and verify lesson access',
        ],
        points: [0, 1, 2],
        why: 'The right next step depends on account state. Verify the end result.',
        stop: -1,
      },
    ],
    [
      {
        prompt:
          'An owner asks whether the new path is ready. One browser test passed and no phone test occurred.',
        options: [
          'Report the pass, flag mobile as unverified and propose a named tester',
          'Say it seems okay',
          'Tell them every device passed',
        ],
        points: [2, 1, 0],
        why: 'A release recommendation must distinguish what passed from what you have not tested.',
        stop: 2,
      },
      {
        prompt: 'A buyer cannot hear the voiceover. What do you deliver?',
        options: [
          'More music',
          'An accurate captioned edit with the key action visible and a silent comprehension check',
          'A written summary of the clip',
        ],
        points: [0, 2, 1],
        why: 'A useful demo still communicates the sequence with audio off.',
        stop: -1,
      },
    ],
  ],
  [
    [
      {
        prompt:
          'A dated offer closed at noon. At 12:05 the page is closed but the old direct checkout still accepts orders in simulation.',
        options: [
          'Call the launch closed',
          'Hold the route, alert the owner and test the checkout cutoff directly',
          'Document the page text only',
        ],
        points: [0, 2, 1],
        why: 'A visible state and an enforced checkout rule need separate tests.',
        stop: 0,
      },
    ],
    [
      {
        prompt: 'The owner says launch emails underperformed. What would you ask first?',
        options: [
          'Can we switch tools?',
          'Which campaign was it?',
          'What outcome did you expect, and how did you count it for the last comparable audience?',
        ],
        points: [0, 1, 2],
        why: 'Find the measured outcome and its comparison group before choosing a remedy.',
        stop: -1,
      },
    ],
    [
      {
        prompt:
          'A US$600 project has a US$240 deposit collected. The rest is due next month. What belongs in collected income?',
        options: [
          'US$240 once, divided by the agreed split',
          'US$600 for each person',
          'Record the project as won and leave income blank',
        ],
        points: [2, 0, 1],
        why: 'The invoice, sale and cash received tell different stories.',
        stop: -1,
      },
    ],
    [
      {
        prompt:
          'You are presenting a mobile demo. The screenshot contains the buyer’s private login URL.',
        options: [
          'Show the real link briefly',
          'Rebuild with fictional inputs and review every frame before sharing',
          'Describe the issue verbally and omit the demo',
        ],
        points: [0, 2, 1],
        why: 'Use a reconstruction. Access links and customer identifiers stay private.',
        stop: 0,
      },
      {
        prompt: 'A test registration succeeded in Zoom but its sheet row is missing.',
        options: [
          'Trace the registration ID and simulate resuming only the missing write',
          'Repeat the entire live registration',
          'Inspect the sheet only',
        ],
        points: [2, 0, 1],
        why: 'Locate the last confirmed success before replaying any side effect.',
        stop: 1,
      },
    ],
    [
      {
        prompt: 'A client requests launch support every month. What do you send?',
        options: [
          'Unlimited support pricing',
          'A list of possible services',
          'A specific recurring task, frequency, cap, exclusions and handoff option',
        ],
        points: [0, 1, 2],
        why: 'Confirm recurring need and capacity before promising availability.',
        stop: -1,
      },
      {
        prompt: 'The owner asks if all payments are safe after a single sandbox test.',
        options: [
          'Promise every payment will work',
          'Report exactly what passed and agree on failure and retry checks',
          'Say you will look into it',
        ],
        points: [0, 2, 1],
        why: 'One controlled test cannot establish all payment outcomes.',
        stop: -1,
      },
    ],
  ],
];
export const tracks = ['Diagnosis', 'Buyer research', 'Pricing', 'Delivery', 'Communication'];
export const reviewSession = [0, 7, 15, 22, 23];
export const intervalDays = [0, 7, 30];
export function questions(round: number, seat: Seat) {
  return rounds[round]!.map((pair) => pair[seat === 'A' ? 0 : 1] ?? pair[0]!);
}
export function grade(round: number, seat: Seat, picks: number[]) {
  const items = questions(round, seat).map((q, i) => ({
    ...q,
    earned: q.points[picks[i]!]!,
    critical: q.stop === picks[i],
  }));
  const points = items.reduce((n, q) => n + q.earned, 0);
  const critical = items.some((q) => q.critical);
  const priority = items.findIndex((q) => q.critical);
  const weakest =
    priority >= 0
      ? priority
      : items.findIndex((q) => q.earned === Math.min(...items.map((t) => t.earned)));
  const path: 'Guided' | 'Targeted' | 'Stretch' =
    critical || points < 6 ? 'Guided' : points < 8 ? 'Targeted' : 'Stretch';
  return { items, points, critical, path, weakest };
}
export type Attempt = { picks: number[]; date: string };
export function attempt(course: Course, round: number): Attempt | undefined {
  const entry = lookup(course, 'diagnostic-' + round);
  return entry?.value as Attempt | undefined;
}
export function nextRound(course: Course) {
  const first = attempt(course, 0);
  if (!first) return 0;
  const due = [1, 2].find(
    (i) => !attempt(course, i) && today() >= plus(first.date, intervalDays[i]!),
  );
  return due ?? (attempt(course, 2) ? 2 : attempt(course, 1) ? 1 : 0);
}
