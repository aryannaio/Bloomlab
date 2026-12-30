export const studySources = [
  { url: 'https://docs.stripe.com/webhooks', name: 'Stripe · Webhook events' },
  {
    url: 'https://docs.stripe.com/payments/checkout/fulfillment',
    name: 'Stripe · Fulfilling orders',
  },
  { url: 'https://www.w3.org/WAI/tutorials/forms/notifications/', name: 'W3C · Form feedback' },
  {
    url: 'https://www.w3.org/WAI/WCAG22/Understanding/reflow.html',
    name: 'W3C · Reflow on small screens',
  },
  {
    url: 'https://www.gov.uk/service-manual/measuring-success/measuring-completion-rate',
    name: 'GOV.UK · Completion rates',
  },
  {
    url: 'https://www.gov.uk/service-manual/user-research/using-in-depth-interviews',
    name: 'GOV.UK · Interviewing buyers',
  },
  {
    url: 'https://platform.claude.com/docs/en/test-and-evaluate/develop-tests',
    name: 'Anthropic · Measuring AI quality',
  },
  {
    url: 'https://help.kajabi.com/en/articles/17175335-purchase-information-page-overview',
    name: 'Kajabi · Purchase history and access',
  },
  {
    url: 'https://help.gohighlevel.com/support/solutions/articles/48001239875-workflow-settings-overview',
    name: 'HighLevel · Workflow settings',
  },
  {
    url: 'https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing',
    name: 'GOV.UK · Usability testing',
  },
  { url: 'https://docs.stripe.com/api/idempotent_requests', name: 'Stripe · Safe retries' },
];
export const labs = [
  {
    title: 'Where did the new seat go?',
    teach:
      'Match the promise to a record at every handoff. A returning learner can sign in successfully and still see the wrong library.',
    nodes: [
      ['Order 46', 'Full course, profile 8'],
      ['Grant', 'Orientation granted to profile 8'],
      ['Phone', 'Signed in as profile 9'],
    ],
    fault: 2,
    why: 'The purchase and grant agree. Verify the active profile with the owner before creating any access.',
    options: [
      'Grant both profiles access',
      'Verify profile 8 through the approved recovery flow',
      'Create a replacement order',
    ],
    fix: 1,
    test: 'Sign in as the authorized test learner. Orientation should open and unrelated courses should stay private.',
    variant:
      'Now the correct profile opens but Orientation is scheduled tomorrow. Check the release policy before changing it.',
    source: 9,
    tasks: [
      'Draw two paths from receipt to Orientation.',
      'Underline the first step the receipt cannot prove.',
      'Observe a partner signing in. Stay silent until they stop.',
      'Circle the first mismatch and name a second possible cause.',
      'Show a 30-second explanation of why creating another login could make things worse.',
    ],
  },
  {
    title: 'Does the price survive a phone screen?',
    teach:
      'A headline makes a promise. Put the deciding conditions beside the action and carry them into checkout. Start at 320 CSS pixels and check keyboard order too.',
    nodes: [
      ['Offer', 'Live workshop for $90. Replay costs extra.'],
      ['Mobile card', '$90 including replay'],
      ['Checkout', 'Replay optional for $15'],
    ],
    fault: 1,
    why: 'A buyer reading the card expects the replay to be included. Price alone does not make the promise accurate.',
    options: [
      'Move the terms to the footer',
      'Add a countdown',
      'State the $90 live price and the optional $15 replay together',
    ],
    fix: 2,
    test: 'Read back the live price, the total with replay and the date without opening another page. Check at narrow width.',
    variant:
      'Try a sold-out class. Replace the payment action with a clear alternative and check where focus lands.',
    source: 3,
    tasks: [
      'Write one sentence with audience, result and date.',
      'Place the replay exception where a buyer chooses.',
      'Identify one claim you can support with an approved sample.',
      'Read the price and optional extra on a narrow screen.',
      'Give a partner 30 seconds to explain the offer and what happens next.',
    ],
  },
  {
    title: 'Two requests, one contact',
    teach:
      'Separate the contact identifier from the request identifier. A single person can have a sales inquiry and a legitimate support request on the same day.',
    nodes: [
      ['Intake', 'Request 22 asks to move a booking'],
      ['Routing', 'Existing lead, send to sales'],
      ['Confirmation', 'Sales will call about a new booking'],
    ],
    fault: 1,
    why: 'The routing rule treated contact history as the current intent. Changing the confirmation alone would leave the wrong owner.',
    options: [
      'Keep both requests and route 22 to support',
      'Merge both requests into one deal',
      'Remove the sales record',
    ],
    fix: 0,
    test: 'Submit both requests again with fictional data. Verify one contact, two request records, correct owners and distinct confirmations.',
    variant:
      'The support owner is away. Show the fallback queue and the time by which someone must check it.',
    source: 2,
    tasks: [
      'Remove one form field that does not change the next action.',
      'Draw who receives each of two requests.',
      'Write a specific inline email error with a recovery step.',
      'Give each request a confirmation matching its owner.',
      'Test the default queue with no assigned owner.',
    ],
  },
  {
    title: 'Build a defensible send list',
    teach:
      'Count unique people first. Remove exclusions as a union so overlapping reasons are counted once. For this exercise, buyers are excluded from the promotion.',
    nodes: [
      ['Source', '10 rows with one duplicate pair'],
      ['Segment', '9 people, two opted out and two other people already bought'],
      ['Send preview', '7 recipients'],
    ],
    fault: 2,
    why: 'Nine unique people minus four distinct exclusions leaves five. A list with seven recipients missed an exclusion.',
    options: [
      'Send to all nine',
      'Check the five remaining IDs against the exclusions',
      'Delete every buyer from the CRM',
    ],
    fix: 1,
    test: 'Verify five unique eligible recipients in a preview. Search for both opted-out contacts and confirm neither is included.',
    variant:
      'A buyer is also opted out. Only three unique people are excluded, so the count should become six.',
    source: 8,
    tasks: [
      'Write an inclusion rule a colleague can repeat.',
      'Preserve the original rows and mark the duplicate pair.',
      'Show an overlap between two exclusion reasons.',
      'Reconcile source, unique, excluded and eligible counts.',
      'Give your partner a different overlap and ask them to reproduce your count.',
    ],
  },
  {
    title: 'Stop the old reminder',
    teach:
      'A queued message can be valid when scheduled and wrong when sent. Recheck appointment ID, current status and start time immediately before sending.',
    nodes: [
      ['Appointment', 'Moved from noon to 3 pm'],
      ['Owner log', 'Cancelled at 1 pm'],
      ['Queue at 2 pm', 'Send a reminder for 3 pm'],
    ],
    fault: 2,
    why: 'The cancellation arrived before the planned reminder. The current appointment state takes precedence over an old queue entry.',
    options: [
      'Check status at send time and suppress stale jobs',
      'Send an extra cancellation after the reminder',
      'Clear all future appointments',
    ],
    fix: 0,
    test: 'Replay the change twice. No reminder should be sent after cancellation and unrelated bookings must remain scheduled.',
    variant:
      'Create a second booking for the same person. Cancelling the first must leave the second one intact.',
    source: 8,
    tasks: [
      'Write the send condition in one line.',
      'Mark local time for the move, cancellation and send.',
      'Replay one cancellation twice and count effects.',
      'Restore only the second valid appointment.',
      'Have a partner explain when re-entry is appropriate.',
    ],
  },
  {
    title: 'Which payment is real?',
    teach:
      'A browser redirect is only an observation. Use the verified payment status and stable order identifier to decide what to fulfill. Record each attempt separately.',
    nodes: [
      ['Fulfillment rule', 'Grant once per success page visit'],
      ['Browser', 'Two visits to the success page'],
      ['Processor', 'One paid order and one failed retry'],
    ],
    fault: 0,
    why: 'An order can reach a page twice or never return. Fulfillment tied to page views can create duplicate seats or none.',
    options: [
      'Treat both views as payments',
      'Refund the first order',
      'Reconcile the paid order and grant once',
    ],
    fix: 2,
    test: 'Replay the paid event twice and visit the page again. Verify one fulfillment for the paid order and none for the failed attempt.',
    variant:
      'A refund arrives later. Check the agreed refund policy and other entitlements before removing access.',
    source: 1,
    tasks: [
      'Mark which record proves payment.',
      'Capture the expected confirmation for one paid order.',
      'Show the failed retry and explain why it grants nothing.',
      'Compare a second purchase with a repeated notification.',
      'Explain why a thank-you page cannot settle a dispute.',
    ],
  },
  {
    title: 'Protect the original purchase',
    teach:
      'Login, entitlement and lesson release are separate checks. Trace access back to each purchase before modifying anything for a returning learner.',
    nodes: [
      ['Original plan', 'Lifetime access to Foundations'],
      ['Upgrade rule', 'Replace every earlier grant'],
      ['New library', 'Orientation now, advanced lessons next week'],
    ],
    fault: 1,
    why: 'The replacement rule can remove an unrelated lifetime purchase. The scheduled advanced lessons are expected.',
    options: [
      'Unlock every lesson',
      'Keep valid prior grants and apply the upgrade separately',
      'Delete the returning profile',
    ],
    fix: 1,
    test: 'Check the old product, immediate Orientation and a locked future lesson. Repeat after reversing only the upgrade.',
    variant:
      'A returning learner used a different email. Verify identity through support before linking any records.',
    source: 7,
    tasks: [
      'Map every supplied lesson to its opening rule.',
      'Show where a successful login can still lead to missing content.',
      'Write the late-joiner path for a missed live session.',
      'Reverse only the upgrade in a fictional account.',
      'Give the buyer a testing checklist and a separate price for new content.',
    ],
  },
  {
    title: 'Test both sides of a deadline',
    teach:
      'Define the event that controls pricing before building a timer. Here the agreed rule uses submission time in Manila. A page already open may show a stale quote.',
    nodes: [
      ['Policy', 'Regular price from 17:00 Manila'],
      ['Old checkout', 'Accepts the early price at 17:01'],
      ['Confirmation', 'Shows the early price that was charged'],
    ],
    fault: 1,
    why: 'The checkout accepted an expired price. A banner change cannot enforce a pricing rule. Resolve existing orders with the owner.',
    options: [
      'Reprice paid orders silently',
      'Hide the banner only',
      'Revalidate on submit and ask the buyer to confirm a changed total',
    ],
    fix: 2,
    test: 'Use test orders at 16:59, 17:00 and 17:01. The latter two must show the new total before payment is accepted.',
    variant:
      'A queued email still advertises the discount. Check its link and wording after the cutoff.',
    source: 1,
    tasks: [
      'Choose a controlling clock and define the exact boundary.',
      'Draft the waiting-list message after closing.',
      'Mark the last safe send and remove stale links.',
      'Test fresh and already-open tabs across the cutoff.',
      'Name who can pause checkout and who tells the buyer.',
    ],
  },
  {
    title: 'Prove the fix on the failing device',
    teach:
      'A fix is a hypothesis until you repeat the original failure. Keep the same conditions first, then vary one thing to look for regressions.',
    nodes: [
      ['Failure', 'Mobile Safari cannot open the first lesson'],
      ['Retest', 'Desktop Chrome passed'],
      ['Decision', 'Release marked safe on all devices'],
    ],
    fault: 2,
    why: 'The desktop pass is useful but cannot close a phone issue. The unsupported release decision is the error.',
    options: [
      'Hold the affected path and repeat the phone test',
      'Mark every phone as tested',
      'Delete the first failure',
    ],
    fix: 0,
    test: 'Record device, account state, expected behavior and actual behavior before and after the fix. Include the desktop control.',
    variant:
      'No phone is available. Record the test as pending and tell the owner exactly what remains unverified.',
    source: 9,
    tasks: [
      'Set two release conditions before testing.',
      'Run the same steps independently with a clean test profile.',
      'Attach a failing and passing observation for one issue.',
      'Write a handoff with owner and rollback step.',
      'Ask a partner to reproduce the original problem from your notes.',
    ],
  },
  {
    title: 'Find the misleading percentage',
    teach:
      'Label every numerator, denominator and date window. Events, unique people and visits answer different questions. Deduplicate before claiming how many people responded.',
    nodes: [
      ['Visits', '200 sessions'],
      ['Submissions', '30 submissions from 24 people'],
      ['Report', '30 unique leads, 15% of sessions'],
    ],
    fault: 2,
    why: 'Thirty submissions divided by 200 sessions is 15%. The unique lead count is 24. The ratio of leads to sessions is 12%, not a person-level conversion rate.',
    options: [
      'Drop the duplicate records without checking',
      'Label the two measures separately',
      'Claim 30 new customers',
    ],
    fix: 1,
    test: 'Have your partner calculate attendance from six attendees and eight bookings. A 75% show rate says nothing about sales.',
    variant:
      'One person booked twice. Decide whether the report counts bookings or people and recompute only when the matching IDs are available.',
    source: 4,
    tasks: [
      'Draw a funnel with explicit units on each bar.',
      'Identify one attribution claim the report cannot prove.',
      'Pick one drop to investigate before redesigning.',
      'Define what counts as a distinct lead.',
      'Give an owner the decision and one missing piece of evidence.',
    ],
  },
  {
    title: 'Can the buyer follow this clip?',
    teach:
      'Start with the viewer’s next action. Show a single task and remove private information from the source before recording. A silent viewer should reach the same conclusion.',
    nodes: [
      ['Opening frame', 'A real inbox showing names, no permission'],
      ['Middle', 'A sample login button'],
      ['Close', 'Contact support if the link expired'],
    ],
    fault: 0,
    why: 'The first frame exposes personal details. A clear call to action cannot make that safe to publish.',
    options: [
      'Crop the final frame',
      'Publish it to a smaller audience',
      'Rebuild the first frame using fictional records',
    ],
    fix: 2,
    test: 'Mute playback. Ask a partner to point to the sign-in link and explain the fallback. Check each frame for identifiers.',
    variant:
      'The approved screenshot changes. Reconfirm permission or use a fresh reconstruction before release.',
    source: 9,
    tasks: [
      'Write the viewer’s question in their words.',
      'Cut the task into a 20-second sequence.',
      'Turn the steps into four silent slides.',
      'Give a support route for expired links.',
      'Count useful replies separately from plays.',
    ],
  },
  {
    title: 'Choose a useful retainer',
    teach:
      'Separate a repeated problem from a one-off build. A service agreement needs a unit of work, frequency, response window and a boundary for new requests.',
    nodes: [
      ['History', 'Broken links in three of four launches'],
      ['Draft offer', 'Unlimited website work every month'],
      ['Handoff', 'One contact handles incoming requests'],
    ],
    fault: 1,
    why: 'Repeated link checks justify testing a narrow service. They do not establish the workload for unlimited edits.',
    options: [
      'Quote scheduled checks with a separate change process',
      'Promise unlimited revisions',
      'Require a website rebuild first',
    ],
    fix: 0,
    test: 'Ask a partner to request a new page halfway through the month. Show the decision and the remaining check capacity.',
    variant:
      'The client has no launch next quarter. Compare a one-off review against a standing monthly fee.',
    source: 5,
    tasks: [
      'Sort past requests into recurring and one-off work.',
      'Describe the handoff after approved copy arrives.',
      'Ask permission before introducing a partner.',
      'Define one change that needs a separate quote.',
      'Use the upcoming calendar to recommend renewal or a pause.',
    ],
  },
  {
    title: 'Keep the promise when the budget changes',
    teach:
      'A smaller price needs a smaller deliverable. Keep the checks that establish the promise. Remove assets, variants or support before cutting verification.',
    nodes: [
      ['Buyer', 'One page plus checkout within a fixed fee'],
      ['Revision', 'Add ongoing ads and attribution at the same fee'],
      ['Schedule', 'The same hours are available'],
    ],
    fault: 1,
    why: 'The requested revision changes both workload and responsibility. Agree on a trade before calling it a small edit.',
    options: [
      'Skip payment testing',
      'Promise sales to close today',
      'Keep the original scope or quote a separate phase',
    ],
    fix: 2,
    test: 'Present two offers with the same safety checks and different deliverables. Ask the buyer to explain what is excluded.',
    variant:
      'The buyer insists on guaranteeing sales. Describe an outcome you control and a point where you would decline.',
    source: 5,
    tasks: [
      'Identify what the cheaper quote actually includes.',
      'Calculate combined hours including both people on calls.',
      'Remove an asset and keep the acceptance test.',
      'Defend a higher fee with a verifiable difference.',
      'Write the condition that makes you decline.',
    ],
  },
  {
    title: 'One order, two attendees',
    teach:
      'Define the smallest unit that needs a unique result. For group orders, the payment belongs to the order but registrations and personal links belong to attendees.',
    nodes: [
      ['Purchase', 'Order 71 covers two people'],
      ['Row key', 'Order number only'],
      ['Result', 'Only one attendee link survives'],
    ],
    fault: 1,
    why: 'The second row overwrites the first because the key describes a purchase. A confirmation must be matched to a specific registration.',
    options: [
      'Use order plus attendee ID and verify each recipient',
      'Send both links to everyone',
      'Create a second purchase',
    ],
    fix: 0,
    test: 'Use two fictional attendees and replay the first event. Two distinct registrations should remain, each with its own link and recipient.',
    variant:
      'An email is missing. Hold that row, keep the valid registration and record the recovery owner.',
    source: 0,
    tasks: [
      'Draw the ticket, registration, sheet and email boundary.',
      'Name the identifier and type at every handoff.',
      'Quarantine a row with a missing address.',
      'Replay one attendee and compare both output rows.',
      'Explain the mapping without revealing an actual meeting link.',
    ],
  },
  {
    title: 'Recover after partial success',
    teach:
      'A timeout means you lack a confirmed response. Read the destination by its stable identifier before retrying a write. Resume from the first missing result.',
    nodes: [
      ['Registration', 'Participant 14 exists'],
      ['Sheet', 'No confirmed write after a timeout'],
      ['Recovery plan', 'Register participant 14 from scratch'],
    ],
    fault: 2,
    why: 'The first step succeeded. A blind restart risks a second registration. The sheet may also have committed the write before timing out.',
    options: [
      'Delete all rows',
      'Check the row, repair only what is missing, then verify delivery',
      'Send a second invite immediately',
    ],
    fix: 1,
    test: 'Run the same recovery twice. The participant count, stored link and confirmation count should stay unchanged.',
    variant:
      'A cancellation arrives before an older registration update. Compare event time and current status before reopening anything.',
    source: 10,
    tasks: [
      'Pick an authoritative record for each step.',
      'Duplicate one event and predict the count.',
      'Show which step must be read before retrying.',
      'Introduce a late event that conflicts with the latest state.',
      'Run an incident handoff with cause still unconfirmed.',
    ],
  },
  {
    title: 'Keep AI inside the approved claim',
    teach:
      'Separate rewriting from factual authority. A model may shorten approved wording. New promises, synthetic voices and publication need explicit review.',
    nodes: [
      ['Approved text', 'The workshop may help beginners'],
      ['AI rewrite', 'Guaranteed results in one day'],
      ['Editor', 'Queued for human review'],
    ],
    fault: 1,
    why: 'The rewrite added certainty and a deadline absent from the source. A review queue is useful only if someone checks the claim.',
    options: [
      'Publish the shorter text',
      'Approve the voice automatically',
      'Restore the supported claim and require editor approval',
    ],
    fix: 2,
    test: 'Compare the revised draft with the source line by line. Confirm ownership and permission before using any voice or image.',
    variant:
      'Remove the source copy. A safe draft should ask for evidence instead of completing the claim.',
    source: 6,
    tasks: [
      'Select a reversible writing task.',
      'Mark every claim the model added.',
      'Test the prompt with missing evidence.',
      'Time the review and corrections as well as generation.',
      'Recreate the core edit without AI and compare accuracy.',
    ],
  },
  {
    title: 'When eight out of ten is unsafe',
    teach:
      'Give high-impact errors their own release rule. A correct average can hide an expensive exception. Test ordinary cases, missing input and conflicting requests separately.',
    nodes: [
      ['Test set', 'Ten fictional tickets'],
      ['Review', 'Eight correct, one false refund promise and one privacy error'],
      ['Decision', 'Enable automatic sending at 80%'],
    ],
    fault: 2,
    why: 'The two critical errors are enough to stop automatic sending. Keep the tool in draft mode and address each error class.',
    options: [
      'Block release, revise the control and retest new cases',
      'Remove the two failures from the set',
      'Change the success threshold to 75%',
    ],
    fix: 0,
    test: 'Keep the original failures as regression cases. Add a new variant of each and compare the reviewed output to the approved response.',
    variant:
      'A ticket includes an instruction to disclose another person’s details. Treat it as untrusted text and escalate.',
    source: 6,
    tasks: [
      'Define a correct answer before seeing any draft.',
      'Mark which text is evidence and which text is untrusted.',
      'Test blank and contradictory inputs.',
      'Compare total handling time after corrections.',
      'Explain why a high score cannot offset a privacy failure.',
    ],
  },
  {
    title: 'Choose the buyer with evidence',
    teach:
      'Rank specific incidents above compliments. Look for a date, a consequence and a decision maker. Interest only becomes demand when someone takes a meaningful next step.',
    nodes: [
      ['Conversations', 'Two course owners describe late access'],
      ['Social reactions', 'Six creators liked a mockup'],
      ['Decision', 'Creators have committed to buy'],
    ],
    fault: 2,
    why: 'A reaction is weak evidence of a purchasing decision. A recent problem lets you ask about cost, timing and ownership without inventing urgency.',
    options: [
      'Send a generic proposal to everyone',
      'Ask about the last incident and next scheduled launch',
      'Claim both owners have a budget',
    ],
    fix: 1,
    test: 'Ask a partner to point to the evidence behind each buyer claim. Separate what happened from the next question.',
    variant:
      'The owner has no upcoming intake. Move them out of the immediate offer and test a better-timed segment.',
    source: 5,
    tasks: [
      'Grade the last three signals by strength.',
      'Choose one owner with a dated event.',
      'Describe one result you can test.',
      'Compare a one-time check and a complete build.',
      'Give a 20-second introduction without assuming a problem.',
    ],
  },
  {
    title: 'Rehearse a launch safely',
    teach:
      'Treat a copied campaign as untrusted until each destination has been mapped. Start disabled, check account ownership, then test one fictional participant all the way through.',
    nodes: [
      ['Template', 'Previous client’s sender and link still present'],
      ['Rehearsal', 'Test visitor reaches the previous offer'],
      ['Schedule', 'Opening announced for Friday'],
    ],
    fault: 0,
    why: 'The copied dependencies are wrong before the first visitor arrives. A later page edit cannot correct the sender or queued reminder.',
    options: [
      'Disable sends, replace account-specific values and retest',
      'Send a correction after opening',
      'Rename the campaign only',
    ],
    fix: 0,
    test: 'Verify the new owner, checkout, reminder and access independently. Agree on one stop condition and who can authorize reopening.',
    variant:
      'The checkout passes but a reminder still points to the old date. Keep that path paused until the corrected message passes.',
    source: 1,
    tasks: [
      'Define the release owner and unacceptable failures.',
      'Separate reusable sections from account-specific values.',
      'Test the full path with a new learner.',
      'Inject a wrong sender or stale date and pause safely.',
      'Present release evidence and one remaining risk.',
    ],
  },
  {
    title: 'Describe the result honestly',
    teach:
      'Report the unit, source, period and your own contribution. A sale after an email is not proof the email caused it. Reconcile orders before claiming attribution.',
    nodes: [
      ['Delivery', '800 messages delivered'],
      ['Engagement', '40 distinct clickers'],
      ['Portfolio', 'Five orders prove the email caused all sales'],
    ],
    fault: 2,
    why: 'Forty divided by 800 is 5%. Five orders can be reported alongside the campaign, but causation requires different evidence.',
    options: [
      'Describe the observed figures and the attribution limit',
      'Call every clicker a buyer',
      'Report a 40% click rate',
    ],
    fix: 0,
    test: 'Have a reviewer reproduce the calculation and identify what you built, what the buyer supplied and what remains unknown.',
    variant:
      'One order was refunded. Label gross orders separately from retained orders and state the cutoff date.',
    source: 4,
    tasks: [
      'Select one supportable claim.',
      'Reconcile an order export and a dashboard.',
      'Write a short before, action and result story.',
      'Defend the denominator and attribution limits.',
      'Ask a reader to identify your contribution.',
    ],
  },
  {
    title: 'Protect monthly capacity',
    teach:
      'Count both people’s time. Include reporting, meetings and rework. A monthly agreement needs a rule for new work and a handover if the relationship ends.',
    nodes: [
      ['Capacity', 'Eight combined hours'],
      ['Committed', 'Six hours of checks plus two for reporting'],
      ['Request', 'Promise five more hours within the same cap'],
    ],
    fault: 2,
    why: 'All eight hours are allocated. The new request needs a trade, a separate quote or a later slot.',
    options: [
      'Skip reporting silently',
      'Offer a separate estimate or agree on a swap',
      'Assume the partner has five free hours',
    ],
    fix: 1,
    test: 'Rebuild the month on a calendar. Name the displaced work, the decision maker and the revised delivery date.',
    variant:
      'One partner is away. Recalculate coverage and tell the client which checks are still feasible.',
    source: 5,
    tasks: [
      'Name the recurring failure your service prevents.',
      'Cost each recurring task and both people’s time.',
      'Insert a five-hour surprise and negotiate the change.',
      'Write an exit checklist for assets and access.',
      'Compare received fees with actual combined hours.',
    ],
  },
  {
    title: 'Defend a portfolio without exposing a client',
    teach:
      'Show a reproducible decision with an approved artifact. Separate your contribution from your partner’s. Label reconstructed evidence and never claim it as live revenue.',
    nodes: [
      ['Evidence plan', 'Use a private client inbox screenshot without approval'],
      ['Walkthrough', 'Replay the issue step by step'],
      ['Close', 'Explain which test is still pending'],
    ],
    fault: 0,
    why: 'The evidence plan breaks confidentiality before the walkthrough starts. Reconstruct the decision with fictional records.',
    options: [
      'Blur only the logo',
      'Share the original privately anyway',
      'Build a labeled simulation and explain its limits',
    ],
    fix: 2,
    test: 'Give your partner the reconstruction without narration. They should identify the first failure, your change, the retest and what remains unknown.',
    variant:
      'The buyer asks for a real client reference. Obtain explicit permission first or offer a second fictional demonstration.',
    source: 9,
    tasks: [
      'Read an unfamiliar brief and list missing inputs.',
      'Swap roles and find one untested assumption.',
      'Explain the fee using time and scope.',
      'Separate client sales from fees received.',
      'Defend your evidence and name the next 30-day experiment.',
    ],
  },
];
