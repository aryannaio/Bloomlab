// A dated sample of role requirements. No prediction of hiring or pay.
export const roleExamples = [
  {
    role: 'HighLevel systems',
    source: 'Neon Link',
    updated: '9 Dec',
    url: 'https://neonlink.ai/careers/job/gohighlevel-ai-specialist/',
    skill: 'Show who owns a lead, how a workflow fails and where a teammate can find the fix.',
  },
  {
    role: 'Kajabi launches',
    source: 'The Mindset Specialists',
    updated: '3 Dec',
    url: 'https://www.onlinejobs.ph/jobseekers/job/PartTime-Kajabi-amp-Digital-Marketing-Specialist-1742274',
    skill:
      'Show a signup, purchase, message and student access check on both a phone and a computer.',
  },
  {
    role: 'Web operations',
    source: 'Digital Marketing & Web Operations Specialist',
    updated: '9 Dec',
    url: 'https://www.onlinejobs.ph/jobseekers/job/Digital-Marketing-amp-Web-Operations-Specialist-Remote-1777925',
    skill:
      'Connect the page to a real business decision. Explain which visits became qualified bookings and what you cannot attribute.',
  },
  {
    role: 'Campaign operations',
    source: 'Marketing Automation, CRM & Web Specialist',
    updated: '11 Dec',
    url: 'https://www.onlinejobs.ph/jobseekers/job/marketing-automation-crm-web-specialist-remote-1770564',
    skill:
      'Prove that you can segment, proofread, test integrations and hand work over. Experience in one CRM does not establish fluency in another.',
  },
  {
    role: 'Social content',
    source: 'Polaris',
    updated: '9 Dec',
    url: 'https://www.onlinejobs.ph/jobseekers/job/x-1770768',
    skill:
      'Show a short edit and a carousel with a clear opening, readable captions and evidence of review.',
  },
  {
    role: 'AI video editing',
    source: 'Neon Link',
    updated: '9 Dec',
    url: 'https://neonlink.ai/careers/job/ai-video-editor/',
    skill:
      'Show your own edits, variation choices, asset permissions and which parts AI contributed.',
  },
];

export const readings: Record<number, string[]> = {
  '7': [
    'Google Tag Manager',
    'Preview and debug',
    'In a test workspace, trace a form success and a validation error. Without access, annotate a mock event log and label it untested.',
    'https://support.google.com/tagmanager/answer/6107056?ctx=topic&hl=en&topic=2574304',
  ],
  '8': [
    'Gmail Help',
    'Sender guidelines',
    'Identify the sender, authentication owner and unsubscribe path. Separate a list check from a domain check. Never change live DNS as practice.',
    'https://support.google.com/mail/answer/81126',
  ],
  '11': [
    'Kajabi',
    'Grant an offer',
    'Compare a purchase and a manual grant. Write down who can approve a grant and how to verify what the student sees.',
    'https://help.kajabi.com/en/articles/17174722-grant-an-offer',
  ],
  '15': [
    'YouTube Help',
    'Audience retention',
    'Sketch one dip and one spike. List two possible explanations before recommending a new edit. Use a mock chart if you have no channel data.',
    'https://support.google.com/youtube/answer/9314415?co=GENIE.Platform%3DDesktop&hl=en',
  ],
  '18': [
    'Zapier',
    'Replay behavior',
    'Compare retrying one failed step with running the whole workflow again. Circle steps that would cause a duplicate side effect.',
    'https://help.zapier.com/hc/en-us/articles/19220226086797-What-is-replay',
  ],
  '19': [
    'n8n',
    'Handling errors',
    'Follow a failed execution from the run history to the error workflow. Define what details to keep out of a notification.',
    'https://docs.n8n.io/flow-logic/error-handling/',
  ],
  '21': [
    'OpenAI',
    'Evaluation best practices',
    'Make a small test set including a refusal, a missing field and an ambiguous request. Decide what should block a release.',
    'https://developers.openai.com/api/docs/guides/evaluation-best-practices',
  ],
  '25': [
    'Business.gov.au',
    'Pricing strategy',
    'Include coordination and revision time. Recalculate the floor when an additional launch overlaps the same week.',
    'https://business.gov.au/products-and-services/choose-a-pricing-strategy',
  ],
};

// All briefs use fictional data. The sequence matches the 26-week plan.
export const samples = [
  {
    role: 1,
    title: 'An enrollment review',
    scenario:
      'A teacher has 12 paid students and three login complaints. A second teacher wants more followers. Neither has shared records.',
    systems:
      'Make a four-column test sheet for a paid order, the product granted, the first lesson and the result. Fill one fictional row.',
    creative:
      'Sketch the receipt, login and first lesson on a phone. Label what a returning student needs at each step.',
    question: 'Which teacher would you approach about access, and what can you say?',
    check:
      'Start with the first. Ask whether the complaints involved three different buyers and when lessons should open. Do not claim a 25% failure rate.',
  },
  {
    role: 0,
    title: 'A discovery note',
    scenario:
      'A team says its CRM loses leads. Yesterday one inquiry waited until Monday, one appeared twice and one had no phone number.',
    systems:
      'Map each report to a different check. Ask who owns unassigned leads outside working hours.',
    creative:
      'Draw what the customer sees after submitting the form. Compare it with what the team promises about response time.',
    question: 'Which lead is definitively lost?',
    check:
      'None yet. Retrieve ownership and response history. Check whether email was allowed and whether the second record represents a second inquiry.',
  },
  {
    role: 3,
    title: 'A quote the buyer can approve',
    scenario:
      'A webinar is ten days away. The owner asks for two emails, a registration test and a page redesign on a review budget.',
    systems:
      'Cost setup, the review call and one retest in combined hours. State the dependency that starts the clock.',
    creative:
      'Show one annotated phone view with a single correction. List new layouts and extra edit rounds as separate work.',
    question: 'The client wants a lower fee. What can go?',
    check:
      'Reduce the number of assets or defer redesign. Keep the checks that support your promise. A screenshot review cannot verify message delivery.',
  },
  {
    role: 2,
    title: 'A launch decision',
    scenario:
      'The desktop button opens the correct form. On a phone the sticky footer covers it. A page-view event fires on both.',
    systems:
      'Record browser, width, expected action, observed event and release decision. Include a keyboard retest.',
    creative:
      'Show the overlap at 320 px and a corrected layout. Keep the offer and button visible at enlarged text sizes.',
    question: 'Are page views enough to approve launch?',
    check:
      'Hold the affected path. Verify a completed submission and the corresponding lead. Repeat on both screens before recommending release.',
  },
  {
    role: 1,
    title: 'A journey map',
    scenario:
      'A six-week course promises instant orientation. Existing learners see their old library. New students land on a password screen.',
    systems:
      'Draw both routes from paid order to the first available lesson. Add one decision for the wrong profile.',
    creative:
      'Create a phone storyboard with a sign-in hint for returning learners and a recovery route for either learner.',
    question: 'Where should you start if the receipt is right but the course is absent?',
    check:
      'Check which account owns the purchase, its offer and grant, then check release timing. Recreating the account could split the records.',
  },
  {
    role: 2,
    title: 'A mobile landing page',
    scenario:
      'A workshop has 20 seats, costs US$90 and runs online on May 12 at noon Manila time. The replay is extra.',
    systems:
      'Write acceptance checks for price, date, remaining capacity, the sold-out state and the next step after submission.',
    creative:
      'Build one narrow layout using long text. Include the replay condition beside the price and a clear sold-out alternative.',
    question: 'Can a new visitor explain the total and reserve a place without a mouse?',
    check:
      'Have a partner read back the terms in 30 seconds and tab to the action. Confirm that a full session cannot accept a new reservation.',
  },
  {
    role: 0,
    title: 'A routing test',
    scenario:
      'Two inquiry forms feed one team. The same person requests a consult and then asks about an existing booking.',
    systems:
      'Use two mock requests. Trace source, contact ID, request type, owner, due time and the rule for stopping reminders.',
    creative:
      'Design a confirmation for each request and an accessible recovery message for an invalid address.',
    question: 'Can a single contact have two real requests?',
    check:
      'Yes. Match the contact carefully, preserve each request and route support separately. Check the default queue when the assigned person is absent.',
  },
  {
    role: 3,
    title: 'An audience reconciliation',
    scenario:
      'Ten records include one duplicate pair, two distinct unsubscribed people and two distinct buyers. These groups do not overlap. All others opted in.',
    systems:
      'Build a ten-row sheet. Deduplicate by a confirmed identifier and apply exclusions. Record the reason for each exclusion.',
    creative:
      'Prepare a message preview with a missing-name fallback, accurate destination and an opt-out. Write a preflight checklist.',
    question: 'How many prospective recipients remain?',
    check:
      'Five. Ten rows become nine people, then seven and finally five. Reconcile the excluded IDs before any send. Keep this exercise offline.',
  },
  {
    role: 0,
    title: 'A reminder workflow',
    scenario:
      'A noon call moves to 3 p.m. after the 11 a.m. reminder. The client cancels at 1 p.m. A duplicate update arrives later.',
    systems:
      'Use Calendar Lab or a timeline. Record appointment ID, revision, pending reminders, status check and cancellation behavior.',
    creative:
      'Draft the original reminder, change notice and cancellation. Compare the displayed time and timezone across all three.',
    question: 'Should a 2 p.m. reminder still go out?',
    check:
      'No. The earlier reminder remains historical. Suppress pending reminders on cancellation and verify current status before processing a late update.',
  },
  {
    role: 1,
    title: 'A checkout audit',
    scenario:
      'A browser shows success twice. The processor shows one successful order and one failed retry. The buyer receives two receipts.',
    systems:
      'Create a ledger with order, attempt, payment status, grant and message IDs. Mark missing evidence explicitly.',
    creative:
      'Write distinct success, pending and failure screens. Include a way to ask for help without sharing card details.',
    question: 'Should the team refund the duplicate?',
    check:
      'First verify settled charges. Repeated receipts do not establish a duplicate charge. Trace both senders and prevent extra grants on replay.',
  },
  {
    role: 1,
    title: 'A student support guide',
    scenario:
      'A returning customer purchases an upgrade. Orientation opens immediately. Two advanced lessons open next week.',
    systems:
      'Compare the original entitlement with the upgrade for three fictional students. Preserve earlier purchases during a rollback.',
    creative:
      'Build a ten-lesson outline with dates, locked states and a first-login guide. Test the copy with a late entrant.',
    question: 'Is the upgrade broken if both advanced lessons are locked?',
    check:
      'Only if the release promise or entitlement disagrees. Check today’s available content, course timezone and future schedule independently.',
  },
  {
    role: 3,
    title: 'A timed campaign',
    scenario:
      'Early pricing ends at 17:00 Manila time. A buyer opens checkout at 16:59 and submits at 17:01. The old link still works.',
    systems:
      'Define which timestamp controls eligibility with the owner. Test one minute before, exactly at and one minute after the cutoff.',
    creative:
      'Draft the early, standard and closed states. Match every email link to its intended checkout and displayed price.',
    question: 'What if the owner has no cutoff rule?',
    check:
      'Pause pricing automation until the owner defines it. A countdown alone cannot control what checkout will charge. Show any price change before payment.',
  },
  {
    role: 1,
    title: 'A handoff report',
    scenario:
      'A partner can open the course on desktop. Phone access failed once. The latest fix was checked only in the editor.',
    systems:
      'Write a release table with test IDs, dependencies, evidence, owner and fallback. Mark the exact route still unverified.',
    creative:
      'Capture the buyer view using invented data. Include the mobile failure, correction and instructions for an independent retest.',
    question: 'Is the latest edit enough to mark the issue resolved?',
    check:
      'No. Repeat the original failure on the affected device using a test student, then check the unaffected route. State any remaining limits.',
  },
  {
    role: 2,
    title: 'A conversion report',
    scenario:
      'A page has 200 sessions, 30 successful form submissions, 24 distinct leads, eight appointments and six attendees. No customer IDs connect bookings to sessions.',
    systems:
      'Write a GA4 event plan and a Tag Manager preview checklist. Record a successful submission, an invalid attempt and a reload. Leave personal data out.',
    creative:
      'Sketch the report with counts beside rates. Show one mobile change you would test and keep the offer constant.',
    question: 'Which figures can the owner safely use?',
    check:
      'Six of eight booked people attended, assuming one booking each. There were 15 submissions per 100 sessions. Neither figure proves which channel caused a booking. Verify that one success fires once.',
  },
  {
    role: 4,
    title: 'A content experiment',
    scenario:
      'A founder wants a 20-second clip and four slides answering “Where is my login?” The only approved asset is a fictional screen recording.',
    systems:
      'Define one support action, tag each link with a different campaign content value and check the destination. Plan how to count repeated clicks.',
    creative:
      'Make two openings, one with the error and one with the outcome. Caption the clip, check it muted and adapt the steps into a carousel.',
    question: 'Which version wins if one gets more views?',
    check:
      'Choose the outcome first. Compare qualified actions per comparable exposure and inspect viewing drop-offs. Document unequal distribution and small samples. Keep both edits for review.',
  },
  {
    role: 3,
    title: 'A maintenance decision',
    scenario:
      'Three of the last four launches needed broken-link checks. The client asks for unlimited website edits and monthly reporting.',
    systems:
      'Separate recurring checks from new builds. Define an alert, who responds, the response window and a handoff if coverage ends.',
    creative:
      'Make a one-page handoff with a before-and-after example, the approved asset folder structure and a reusable layout.',
    question: 'Would you propose a retainer?',
    check:
      'Only after checking launch frequency and effort. A quarterly launch may need a per-launch review. Define what stops when the cap is reached.',
  },
  {
    role: 2,
    title: 'A reduced-scope proposal',
    scenario:
      'A buyer wants the same price for one landing page plus checkout, campaign attribution and ongoing ad management. Your evidence covers page work and QA.',
    systems:
      'Split page validation, analytics configuration and media buying. Explain the access and skill needed before you accept each part.',
    creative:
      'Present two priced options with a clear difference in page count, assets and revision rounds. Keep essential accessibility checks in both.',
    question: 'How do you respond to a request to guarantee bookings?',
    check:
      'Offer measurable acceptance criteria you control. Decline unsupported outcomes. Refer specialist work with permission or leave it outside the quote.',
  },
  {
    role: 0,
    title: 'An integration contract',
    scenario:
      'A workshop order feeds a registration tool, a sheet and a confirmation. Two attendees can share one order. Each needs a private join link.',
    systems:
      'Map order ID, attendee ID, session, registration status and link. Use six invented events including a missing link and repeated attendee.',
    creative:
      'Design pending and confirmed messages. Use placeholders and verify that each mock recipient sees only their own link.',
    question: 'Can the order number alone prevent duplicate registrations?',
    check:
      'No. Match the attendee and session to a stable registration record. Keep incomplete rows pending and prevent a second send after a retry.',
  },
  {
    role: 0,
    title: 'A recovery drill',
    scenario:
      'The first step registered a participant. The sheet write timed out. The next automated retry could register them again.',
    systems:
      'In a local mock, look up the prior registration, retry only missing work, and record an alert owner. Keep a change log and stop rule.',
    creative:
      'Draw the recovery path. Show what the buyer sees if the delay lasts ten minutes and how support checks status without asking them to pay again.',
    question: 'What evidence would make you stop a retry?',
    check:
      'Stop when a write may already have succeeded but cannot be checked. Reconcile the external ID and delivery history before resuming. Confirm one registration and one correct message.',
  },
  {
    role: 5,
    title: 'An AI-assisted edit',
    scenario:
      'An AI draft changes “may help” to “guarantees results” and adds an unapproved voice. The client owns the source footage only.',
    systems:
      'Mark approved facts, uncertain claims and permission gaps. Give the editing tool a narrow task and compare the output to the source line by line.',
    creative:
      'Use original screen footage and captions to create a silent version. Keep a shot list naming the source and every AI-assisted change.',
    question: 'What is safe to present?',
    check:
      'Keep the original qualified claim, remove unauthorized audio and review every caption. Document rights and human edits. Share only with the approved reviewer.',
  },
  {
    role: 0,
    title: 'A quality scorecard',
    scenario:
      'Out of ten fictional support messages the draft tool answers eight correctly. One bad answer promises a refund and one guesses a login link.',
    systems:
      'Write an escalation rule, two new edge cases and an expected answer for each. Compare manual time with generation plus correction and review.',
    creative:
      'Label the two errors in a reviewer guide. Design a draft state that cannot be mistaken for a sent message.',
    question: 'Would you turn on automatic replies?',
    check:
      'No. Eight of ten hides two serious mistakes. Keep review mandatory, require escalation on uncertain refunds and access, and retest with new messages.',
  },
  {
    role: 1,
    title: 'A buyer comparison',
    scenario:
      'Two course owners mention late access after a launch. Six creators like a design sample. Only one course owner has given a launch date.',
    systems:
      'Rank signals by specific pain, urgency, access and ability to buy. Write the next question for the dated launch.',
    creative:
      'Create two versions of a proof card. One shows the student journey and the other shows the underlying fix. Ask what decision each helps make.',
    question: 'Do the likes establish the stronger market?',
    check:
      'No. The dated launch is a stronger interview lead. Ask about the last incident, budget and decision maker. A conversation still does not establish a sale.',
  },
  {
    role: 3,
    title: 'A launch rehearsal',
    scenario:
      'A practice campaign has a copied checkout link, a stale reminder and a sender inherited from another account.',
    systems:
      'Build a clean setup checklist. Put sends on hold, replace sample IDs, test a buyer and an excluded record and define who can release.',
    creative:
      'Create a handoff folder with a mobile page, confirmation and three dated message previews. Highlight account-specific fields.',
    question: 'Can a partner run this from a blank setup?',
    check:
      'Have the partner rehearse without coaching. Stop on old account data or an unknown sender. Require a repeatable result, evidence and a fallback before sign-off.',
  },
  {
    role: 4,
    title: 'A credible portfolio piece',
    scenario:
      'A fictional test campaign delivered 800 emails, recorded 40 distinct clickers and produced five orders. No source is attached to the orders.',
    systems:
      'Write the measurement note. Separate delivery events, people and orders. State what would let you attribute purchases next time.',
    creative:
      'Turn the problem, your contribution and one verified result into three slides. Add a written version and mark the example as simulated.',
    question: 'Can you claim the emails sold five places?',
    check:
      'No. Forty distinct clickers and five orders are separate observations. A matching customer journey or agreed attribution rule is missing. Avoid presenting test results as client wins.',
  },
  {
    role: 3,
    title: 'A support plan',
    scenario:
      'A client requests eight hours per month. Six are already allocated, two more are needed for reporting and the next launch could take another five.',
    systems:
      'Build a capacity sheet with task owner, effort, trigger and overage approval. Calculate the effect on each person’s own income.',
    creative:
      'Prepare the monthly update and an asset handover option. Show how a new campaign changes the production schedule.',
    question: 'How many hours remain for launch work?',
    check:
      'Zero. Quote the additional five hours separately or renegotiate priorities in writing. Count received income only once, even on joint jobs.',
  },
  {
    role: 5,
    title: 'A portfolio defense',
    scenario:
      'A buyer asks to see a workflow failure, a creative revision and a measurable result. Your strongest example contains private information.',
    systems:
      'Recreate the fault with fictional data, explain the first mismatch, show a passing retest and say what still needs verification.',
    creative:
      'Make a silent 45-second walkthrough or a five-frame storyboard. Show your edits, permission boundaries and one rejected option.',
    question: 'Can your partner tell what you personally delivered?',
    check:
      'They should identify your decision, evidence, collaborators, AI contribution and limits without guessing. Label reconstructed work. Close by asking about the buyer’s next deadline.',
  },
];
