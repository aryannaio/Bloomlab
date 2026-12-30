import { type Desk, validSheet } from '@bloomlab/shared';
const examples = [
  {
    who: 'coaches launching a paid workshop',
    work: 'registration, checkout, confirmation and access',
    result: 'a buyer can pay and receive the right access instructions',
    timing: 'before enrollment opens',
    issue: 'manually sending each buyer their next steps',
    first: 'Agree on one workshop offer and name who owns each step.',
    demo: 'Review the mobile page, receipt and access email together.',
    test: 'A buyer gets the correct access once, even after a duplicate event.',
    proof: 'Draw a sample checkout-to-access flow and label who built each step.',
    coach: 'Choose one shared launch service to test.',
  },
  {
    who: 'course creators and coaching teams',
    work: 'workshop registration, reminders and individual meeting links',
    result: 'each registrant receives the right link and reminders',
    timing: 'before the first session',
    issue: 'matching Zoom links to buyers by hand',
    first: 'Choose one operations role and identify its most important handoff.',
    demo: 'Test two fictional registrations and verify the correct links.',
    test: 'Each person gets only their own meeting link.',
    proof: 'Write a redacted example of the registration flow you built.',
    coach: 'Prepare a weekly project review.',
  },
  {
    who: 'service businesses promoting a new offer',
    work: 'a short promotional video, mobile landing page and inquiry form',
    result: 'visitors can find the offer and request a booking from their phone',
    timing: 'before the promotion goes live',
    issue: 'sending interested visitors to a generic homepage',
    first: 'Choose a real project you can show or label a demo as practice.',
    demo: 'Check the video link, mobile layout and form confirmation.',
    test: 'The post opens the correct mobile page and the form confirms receipt.',
    proof: 'Capture a before-and-after comparison and explain your design choice.',
    coach: 'Choose one example that shows your own design decisions.',
  },
];
export function example(shared: boolean, seat: 'A' | 'B') {
  return examples[shared ? 0 : seat === 'A' ? 1 : 2]!;
}
export function formFor(
  desk: Desk,
  shared: boolean,
  seat: 'A' | 'B',
  name: string,
): [string, string][] {
  const s = example(shared, seat);
  const video = !shared && seat === 'B';
  switch (desk) {
    case 'Offer':
      return [
        ['Audience', s.who],
        ['What you handle', s.work],
        ['What changes for the buyer', s.result],
        ['When it’s ready', s.timing],
        ['Manual step to replace', s.issue],
      ];
    case 'Sales':
      return [
        ['Buyer', s.who],
        ['What you noticed', ''],
        ['What you need to confirm', s.issue],
        ['Possible next step', 'Review one example together'],
      ];
    case 'Pricing':
      return [
        ['Delivery hours', '10'],
        ['QA and revision hours', '3'],
        ['Hourly target in USD', '30'],
        ['Direct costs in USD', '0'],
        ['Proposed fee in USD', '500'],
        ['Upfront percent', '50'],
      ];
    case 'Delivery':
      return [
        ['Starting event', video ? 'Visitor opens the post' : 'Buyer registers'],
        ['Responsible person', shared ? '' : name],
        ['Expected behavior', s.test],
        ['Exception to test', video ? 'Invalid form entry' : 'Repeated registration'],
        ['What actually happened', ''],
      ];
    case 'Portfolio':
      return [
        ['Problem to solve', s.issue],
        ['My own contribution', ''],
        ['How I checked it', ''],
        ['Observed result, if verified', ''],
        ['Evidence I can share', ''],
      ];
    case 'Mentor':
      return [
        ['Current priority', s.coach],
        ['Delivered this week', ''],
        ['Issue caught or check completed', ''],
        ['Decision needed', ''],
        ['Next priority', ''],
      ];
  }
}
const usd = (v: number) => v.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
function estimate(values: string[]) {
  if (!validSheet('Pricing', { fields: values }))
    return 'Check hours, rate and fee. Use up to two decimal places. Upfront percent must be 0 to 100.';
  const [delivery = 0, qa = 0, rate = 0, cost = 0, fee = 0, percent = 0] = values.map(Number);
  const total = delivery + qa,
    floor = total * rate + cost,
    deposit = Math.round(fee * percent) / 100;
  return (
    'Total effort   ' +
    total +
    ' person-hours\nMinimum fee   ' +
    usd(floor) +
    '\nProposed fee   ' +
    usd(fee) +
    '\n' +
    (fee === floor
      ? 'At your minimum'
      : fee > floor
        ? 'Above floor by   ' + usd(fee - floor)
        : 'Below floor by   ' + usd(floor - fee)) +
    '\nUpfront   ' +
    usd(deposit) +
    '   /   Balance   ' +
    usd(fee - deposit) +
    '\n\nAfter direct costs, this pays ' +
    usd((fee - cost) / total) +
    ' per person-hour before taxes and overhead. Use the combined hours of everyone assigned. Use this as a planning estimate.'
  );
}
export function draft(desk: Desk, values: string[], shared: boolean) {
  const [a, b, c, d, e] = values.map((v) => String(v).trim());
  const who = shared ? 'We' : 'I';
  switch (desk) {
    case 'Offer':
      return (
        who +
        ' help ' +
        (a || '[audience]') +
        ' with ' +
        (b || '[work]') +
        ' so ' +
        (c || '[outcome]') +
        '. ' +
        who +
        ' aim to have this ready ' +
        (d || '[milestone]') +
        '.\n\nTest with a buyer\nHow much time do you spend ' +
        (e || '[problem]') +
        ', if any? What happens if it goes wrong?'
      );
    case 'Sales':
      return (
        'Discovery outline for ' +
        (a || '[buyer]') +
        '\n\n' +
        (b
          ? 'Observation to verify — ' + b
          : 'Start with one specific observation you can verify.') +
        '\n\nHow does this work today?\nWhere does ' +
        (c || '[possible friction]') +
        ' come up, if at all?\nHow often does that happen, and who fixes it?\nHow would you know the change worked?\n\nPossible next step — ' +
        (d || '[agree on a small next step]')
      );
    case 'Pricing':
      return estimate(values);
    case 'Delivery':
      return (
        (a || '[event]') +
        ' → ' +
        (c || '[expected behavior]') +
        '\n\nOwner — ' +
        (b || '[unassigned]') +
        '\nAlso test — ' +
        (d || '[exception]') +
        '\nObserved — ' +
        (e || 'No test recorded yet.') +
        '\n\nCheck the normal path and the exception with fictional data. Ask a reviewer to compare both results before release.'
      );
    case 'Portfolio':
      return (
        'Private evidence notes\n\nProblem — ' +
        (a || '[define the problem]') +
        '\nMy contribution — ' +
        (b || '[add your own work]') +
        '\nVerified by — ' +
        (c || '[record a check]') +
        '\nResult — ' +
        (d || 'Leave unverified benefits out of public copy.') +
        '\nProof — ' +
        (e || 'No shareable evidence recorded.') +
        '\n\n' +
        (b && c
          ? 'Draft for review\n' + b + ' ' + c + (d ? ' ' + d : '')
          : 'Record your work and verification before drafting a case study.') +
        '\nCheck permission and remove identifying details before sharing.'
      );
    case 'Mentor':
      return (
        'Weekly review · ' +
        (a || '[focus]') +
        '\n\nCompleted — ' +
        (b || '[add one outcome]') +
        '\nChecked — ' +
        (c || '[name a real check]') +
        '\nDecision — ' +
        (d || 'None recorded') +
        '\nNext — ' +
        (e || '[choose one priority]') +
        '\n\n' +
        (!b
          ? 'Start with the last deliverable you can show.'
          : !c
            ? 'Take five minutes to reproduce the result.'
            : d
              ? 'Bring the open decision to your next meeting.'
              : !e
                ? 'Pick the next action and its owner.'
                : 'Agree on a review date and log the outcome.')
      );
  }
}
export const hints = [
  'Describe one service you can deliver. Test the wording in real conversations before promising the result.',
  'Separate something you can observe from what only the owner can tell you. No outreach is sent.',
  'Illustrative numbers only. Count briefing, delivery, testing and revisions. Edit the figures to compare a quote with your floor.',
  'Trace one handoff. This makes a test plan. A human still runs the checks and signs off.',
  'Collect proof of your part of the work. Keep client details and unapproved numbers out of your draft.',
  'Use your regular check-in for this conversation. Record progress once and leave with a decision or next step.',
];
export const prompts = [
  'Critique the offer for specificity, evidence, buyer urgency and realistic scope. Give two natural alternatives. Identify one assumption and a real buyer test with a clear pass criterion. Never invent a deadline.',
  'Role-play the buyer. Ask one question at a time, wait for my response and challenge vague answers. Finish with feedback on my questions, scope and next step.',
  'Check the math. List missing effort, scope risks and exclusions. Propose one smaller scope if the fee is too low. Do not present estimates as market evidence.',
  'Review this handoff and give three concrete tests with expected outcomes. Include one failure, one recovery and a human approval point. Never claim the checks ran.',
  'Separate my contribution, the team contribution and observed results. Identify unsupported claims. Give one short portfolio paragraph and one résumé bullet using only verified facts, in plain professional English.',
  'Mentor me through my next working session. Pick the most important decision, one 20-minute action, its owner and how to prove it worked. Ask one question if information is missing.',
];
