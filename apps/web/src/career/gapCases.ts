import type { GapAnswer } from '@bloomlab/shared';

type Stage = { name: string; count: number; evidence: string; reason: string };
type Fix = { action: string; result: string };
export interface GapCase {
  id: string;
  name: string;
  title: string;
  request: string;
  agreement: string;
  stages: [Stage, Stage, Stage, Stage];
  gap: number;
  impact: number;
  proof: string;
  options: [Fix, Fix, Fix];
  safest: number;
  verify: string;
  partner: string;
}

export const gapCases: GapCase[] = [
  {
    id: 'access',
    name: 'Course access',
    title: 'Where did the new students go?',
    request:
      '“The launch ended yesterday. Several buyers can’t get in. Should I resend every welcome email?”',
    agreement:
      'Every paid student gets one course login within ten minutes. All orders below are at least an hour old.',
    stages: [
      {
        name: 'Viewed offer',
        count: 200,
        evidence:
          'The launch report counts 200 different visitors, including people who only wanted to see the price.',
        reason: 'A visit creates no obligation to buy.',
      },
      {
        name: 'Paid',
        count: 48,
        evidence:
          'The payment report lists 48 unique paid orders, one per student. No refunds or cancellations.',
        reason:
          'The large drop before payment is worth investigating separately. It does not explain access complaints.',
      },
      {
        name: 'Got access',
        count: 42,
        evidence:
          'The enrollment log lists 42 students. The six orders without an enrollment all used the new installment option. The access rule accepts only full payments.',
        reason: 'The first broken promise is the jump from payment to enrollment.',
      },
      {
        name: 'Opened lesson',
        count: 30,
        evidence:
          'Twelve enrolled students haven’t opened the course yet. All twelve have valid logins.',
        reason: 'Students can start later. An unopened lesson does not prove a login failed.',
      },
    ],
    gap: 2,
    impact: 6,
    proof:
      '48 paid students − 42 with access = 6 overdue enrollments. The 12 unopened accounts already have access.',
    options: [
      {
        action: 'Send a new welcome email to every buyer.',
        result: 'A second message cannot create an enrollment. The six buyers still lack access.',
      },
      {
        action:
          'Test the missing payment option in a copy, then request approval to restore only verified omissions.',
        result: 'In the test copy, both eligible payment options now grant access once.',
      },
      {
        action: 'Grant access as soon as anyone starts checkout.',
        result: 'An abandoned checkout now gives a visitor a paid course for free.',
      },
    ],
    safest: 1,
    verify:
      'Run one full payment, one installment, one failed payment and one duplicate notice. Expect one seat per eligible student and none for the failed payment. Stop if a duplicate creates another seat.',
    partner: 'Show where a buyer can get help while access is being restored.',
  },
  {
    id: 'mobile',
    name: 'Mobile booking',
    title: 'Do we need a new campaign?',
    request:
      '“People tap our class promo but barely anyone books. Can we fix this by making another video?”',
    agreement:
      'A tap on Book a trial should open this week’s booking page. Compare unique mobile visitors from one promotion.',
    stages: [
      {
        name: 'Tapped promo',
        count: 96,
        evidence:
          'The campaign records 96 visitors tapping Book a trial. Each tap has a matching destination log.',
        reason:
          'People reached the campaign link. These records say nothing about everyone who saw the video.',
      },
      {
        name: 'Reached booking',
        count: 72,
        evidence:
          '72 visitors landed on the trial calendar. Another 24 landed on the homepage through the older story link. A phone test reproduces that redirect.',
        reason: 'The first mismatch is the destination after the tap.',
      },
      {
        name: 'Chose a slot',
        count: 29,
        evidence:
          '29 visitors selected a time. We have no recordings or interviews explaining why others left.',
        reason: 'A large drop may be worth studying. It does not show a broken calendar.',
      },
      {
        name: 'Booked',
        count: 27,
        evidence:
          'Two visitors used the cancel button before confirming. The other 27 received a booking receipt.',
        reason: 'Both exits were voluntary. Look earlier in the journey.',
      },
    ],
    gap: 1,
    impact: 24,
    proof:
      '96 taps − 72 correct destinations = 24 misdirected visitors. You cannot call these 24 lost sales.',
    options: [
      {
        action:
          'Test a corrected story link on a phone and check the existing post link still works.',
        result:
          'Both links in the preview open the same trial calendar and preserve their different campaign labels.',
      },
      {
        action: 'Replace the video with a shorter edit and increase the budget.',
        result:
          'The old link still sends interested visitors to the homepage. More traffic would repeat the problem.',
      },
      {
        action: 'Remove the booking confirmation step.',
        result: 'Visitors can accidentally book a time. The wrong destination remains in place.',
      },
    ],
    safest: 0,
    verify:
      'Use a phone and a desktop. Check each link, the visible class date, campaign label and a test booking. Pause publication if a link opens the wrong class. Measure correct arrivals separately from bookings.',
    partner: 'Explain how you would distinguish a broken link from a visitor deciding not to book.',
  },
  {
    id: 'followup',
    name: 'Lead follow-up',
    title: 'Which inquiries need a reply?',
    request:
      '“The team says everyone was contacted. The inbox still shows people waiting. Should we send a bulk reminder?”',
    agreement:
      'Reply personally to every eligible inquiry within one business day. This snapshot excludes duplicates. Exclude withdrawals and requests still inside the deadline.',
    stages: [
      {
        name: 'Inquired',
        count: 40,
        evidence:
          '40 different people submitted the form this week. All submissions have a timestamp.',
        reason: 'The form received all 40 requests. Check what happened after intake.',
      },
      {
        name: 'Eligible',
        count: 36,
        evidence: 'Four people withdrew their requests. The other 36 want a response.',
        reason: 'The withdrawals must stay excluded. A smaller eligible group is expected.',
      },
      {
        name: 'Assigned',
        count: 36,
        evidence:
          'Each eligible request has an owner. Six came in this morning and are still inside the response window.',
        reason: 'All eligible requests have an owner. Assignment alone is not a personal reply.',
      },
      {
        name: 'Received reply',
        count: 25,
        evidence:
          'The 25 replies all went to older requests on time. Eleven have only an automatic receipt, including all six new ones. The queue hides any record with an outgoing message.',
        reason: 'An automatic receipt is being mistaken for personal follow-up.',
      },
    ],
    gap: 3,
    impact: 5,
    proof:
      '36 eligible − 6 still within the deadline − 25 personal replies = 5 overdue inquiries. Keep the six new ones on the upcoming list.',
    options: [
      {
        action: 'Mark every assigned request as answered.',
        result:
          'Assignments hide the five overdue requests again. There is still no evidence of a personal reply.',
      },
      {
        action: 'Send one reminder to all 40 contacts.',
        result:
          'This includes withdrawals and people who already received a reply. Stop before any send.',
      },
      {
        action:
          'Preview a queue that separates receipts from personal replies and sorts by deadline.',
        result: 'The preview shows five overdue, six upcoming and no withdrawn requests.',
      },
    ],
    safest: 2,
    verify:
      'Test one overdue, one new, one answered and one withdrawn request with fake records. Confirm each appears only where expected. Have the owner approve the queue before using it.',
    partner:
      'Sketch the inbox labels for overdue and upcoming replies. Explain why an automatic receipt is different.',
  },
];

export function checkGap(item: GapCase, answer: GapAnswer) {
  if (answer.stage !== item.gap) return item.stages[answer.stage]!.reason;
  if (answer.affected !== item.impact)
    return 'Count only people whose promised next step is already overdue or incorrect. Check the exclusions in the records.';
  if (answer.fix !== item.safest) return item.options[answer.fix]!.result;
  return null;
}
