export const objections = [
  {
    label: 'Lower bid',
    buyer: 'Another freelancer offered half your price. Can you match it?',
    moves: [
      'Cut the fee and skip QA',
      'Compare deliverables before discussing price',
      'Insist the other offer must be inferior',
    ],
    best: 1,
    push: 'Their price includes setup. I don’t know about testing. What do I lose if we skip that?',
    risk: 'The lower bid might cover fewer paths. Skipping checks leaves the buyer carrying an unknown risk.',
    close:
      'Keep one checkout and its confirmation test. Defer the extra page. Ask whether the buyer wants the smaller written scope.',
    example:
      'Could we compare what’s included? I can quote just the checkout and confirmation test, then leave the second page for later.',
  },
  {
    label: 'Launch tomorrow',
    buyer: 'We open tomorrow. Can you promise everything will be ready?',
    moves: [
      'Ask which path must work and who approves it',
      'Promise the entire build',
      'Start sending before the test purchase',
    ],
    best: 0,
    push: 'The owner is offline until launch. Can you just turn it on?',
    risk: 'Without assets, a test and a release owner, the deadline cannot establish readiness.',
    close:
      'Offer a rehearsal and a written go or hold recommendation. Keep the live switch with the owner.',
    example:
      'I can test the paid path today and show you where it stops. Who can approve the release once we’ve seen the result?',
  },
  {
    label: 'Revenue promise',
    buyer: 'If I spend $4,000, will you guarantee 40 orders?',
    moves: [
      'Guarantee the orders',
      'Quote another buyer’s best week',
      'Separate measurable delivery from demand',
    ],
    best: 2,
    push: 'Then how will I know the work was worth it?',
    risk: 'Conversion depends on the audience, offer and sales activity as well as the implementation.',
    close:
      'Offer an agreed baseline, a tested buyer path and a review date. Never attribute every order to the build.',
    example:
      'I can show you how we’ll verify checkout, access and follow-up. Which numbers did you track last time so we can compare the next launch?',
  },
  {
    label: 'Free audit',
    buyer: 'Can you audit the whole account for free before I choose?',
    moves: [
      'Offer one public observation and define the paid check',
      'Request full access now',
      'Build the solution as a sample',
    ],
    best: 0,
    push: 'I only have a screenshot. Can you tell me exactly what broke?',
    risk: 'A screenshot shows a symptom. It rarely proves which record or automation caused it.',
    close:
      'State one observation, one hypothesis and the smallest authorized test. Name the limit of free advice.',
    example:
      'I can see the confirmation page, but I can’t tell if the email was sent. I’d check one test order against its message history and report what happened.',
  },
  {
    label: 'Extra work',
    buyer: 'Could you add the second course and three emails at the same price?',
    moves: [
      'Agree now and bill later',
      'Offer a swap or a priced change',
      'Drop the mobile check without mentioning it',
    ],
    best: 1,
    push: 'Which part can we move to next month without risking the launch?',
    risk: 'An unapproved trade can create a missed deliverable or an unpaid obligation.',
    close:
      'Identify the nonessential asset, retain the core test and get written agreement on the revised handoff.',
    example:
      'We can keep the first course on schedule. Would you like me to estimate the second course separately or move the optional redesign to next month?',
  },
  {
    label: 'Prior contact',
    buyer: 'The prospect already answered in my inbox. Why is a first email still queued?',
    moves: [
      'Send it so the tracker stays consistent',
      'Erase the prospect',
      'Pause the first email and verify the thread',
    ],
    best: 2,
    push: 'Two people on our team know the buyer. Who follows up?',
    risk: 'An empty campaign history cannot prove there was no earlier conversation. A second introduction can confuse the buyer.',
    close:
      'Check the authorized contact history, assign one owner and respect any refusal. Discuss the next step in the existing conversation if invited.',
    example:
      'I’d pause the introduction and check the last reply first. Who’s already handling that conversation, and did they agree on a next step?',
  },
  {
    label: 'AI shortcut',
    buyer: 'Why pay you when AI can generate the whole campaign?',
    moves: [
      'Show an approved draft, its error and a verified correction',
      'Promise fully autonomous sends',
      'Claim AI never helps',
    ],
    best: 0,
    push: 'What would you still check personally before sending?',
    risk: 'Generating copy cannot verify audience exclusions, ownership or whether a purchase unlocks the right product.',
    close:
      'Describe one useful automation, one human approval and one repeatable test using fictional records.',
    example:
      'I use AI for a first draft. I still check the offer against the approved copy, test the links and make sure people who already bought are excluded.',
  },
  {
    label: 'Always available',
    buyer: 'For a monthly fee, can you be available any time a student has trouble?',
    moves: [
      'Offer unlimited coverage',
      'Clarify hours, escalation and the monthly cap',
      'Ignore urgent cases until renewal',
    ],
    best: 1,
    push: 'What happens if the checkout fails on Saturday?',
    risk: 'A response promise needs a named owner, a time zone and funded coverage.',
    close:
      'Distinguish acknowledgement from resolution. Define the weekend contact and a separately approved coverage window.',
    example:
      'Let’s agree on the support window and who takes urgent issues outside it. Which launch dates need weekend coverage?',
  },
];
