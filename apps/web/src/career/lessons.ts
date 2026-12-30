// Fictional examples and suggested fees for practice. Sources reviewed 2026-12-30 in Manila.
export const references = [
  {
    name: 'IES · Spacing, worked examples and recall',
    url: 'https://ies.ed.gov/ncee/wwc/PracticeGuide/1',
  },
  {
    name: 'GOV.UK · Interview design and real examples',
    url: 'https://www.gov.uk/service-manual/user-research/using-in-depth-interviews',
  },
  {
    name: 'HighLevel · Allow re-entry and contact settings',
    url: 'https://help.gohighlevel.com/support/solutions/articles/48001239875-workflow-settings-overview',
  },
  {
    name: 'HighLevel · Payment Received filters',
    url: 'https://help.gohighlevel.com/support/solutions/articles/155000003534-workflow-trigger-payment-received',
  },
  {
    name: 'Kajabi · Customer login troubleshooting',
    url: 'https://help.kajabi.com/en/articles/17175358-troubleshoot-customer-login-issues',
  },
  {
    name: 'Kajabi · Purchase overview and product access',
    url: 'https://help.kajabi.com/en/articles/17175335-purchase-information-page-overview',
  },
  {
    name: 'GOV.UK · Moderated test tasks',
    url: 'https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing',
  },
  {
    name: 'GOV.UK · Calculating completion rates',
    url: 'https://www.gov.uk/service-manual/measuring-success/measuring-completion-rate',
  },
  {
    name: 'SBA · Market research and competitive analysis',
    url: 'https://www.sba.gov/counseling/plan-your-business/',
  },
  {
    name: 'HubSpot · Understanding the buyer’s context (free account for lessons)',
    url: 'https://academy.hubspot.com/courses/inbound-sales',
  },
  {
    name: 'W3C · First accessibility checks (draft)',
    url: 'https://www.w3.org/WAI/test-evaluate/easy-checks/',
  },
  {
    name: 'OpenAI · Designing an evaluation',
    url: 'https://developers.openai.com/api/docs/guides/evaluation-best-practices',
  },
  {
    name: 'Zapier · Duplicate records and run history',
    url: 'https://help.zapier.com/hc/en-us/articles/8496218141453-Classic-Zap-is-creating-duplicate-data',
  },
  {
    name: 'Business.gov.au · Preparing a quote',
    url: 'https://business.gov.au/people/contractors/prepare-quotes',
  },
  {
    name: 'Business.gov.au · Pricing and costs',
    url: 'https://business.gov.au/products-and-services/choose-a-pricing-strategy',
  },
  {
    name: 'Atlassian · Writing acceptance criteria',
    url: 'https://www.atlassian.com/work-management/project-management/acceptance-criteria',
  },
  {
    name: 'GOV.UK · Extracting and sorting observations',
    url: 'https://www.gov.uk/service-manual/user-research/analyse-a-research-session',
  },
  {
    name: 'Atlassian · Drawing a process flow',
    url: 'https://www.atlassian.com/work-management/project-management/flowchart',
  },
  {
    name: 'GOV.UK · Consent and anonymous notes',
    url: 'https://www.gov.uk/service-manual/user-research/taking-notes-and-recording-user-research-sessions',
  },
  { name: 'Stripe · Duplicate events and delivery order', url: 'https://docs.stripe.com/webhooks' },
  { name: 'Stripe · Testing payments in a sandbox', url: 'https://docs.stripe.com/testing' },
];
export const lessons = [
  {
    title: 'Trace a paid seat',
    teach:
      'A receipt, a login and permission to view a lesson answer different questions. Trace the order ID to the purchased offer, match the customer profile, then compare the granted product and release time with the promise on the sales page. Stop at the first mismatch. A missing email alone tells you little about access.',
    example:
      'Order 104 includes Orientation. The receipt and grant belong to profile 9, but the phone shows profile 12. First help the owner verify the account through their support process. Test the intended profile before changing any grant. An extra grant would hide the original problem.',
    challenge:
      'Studio opens tomorrow at 9 a.m. Manila time. Full includes Orientation now and Lesson 1 at opening. Replay gets recordings later. A · Paid Full, Orientation opens, Lesson 1 locked. B · Paid Full, correct profile, only Replay appears. C · Failed payment, thank-you page, no grant. D · One successful payment, two notifications with the same order ID, one grant and two welcomes. For each order identify what is expected, what needs checking and the next safe action. Should enrollment continue?',
    key: 'A is on schedule. Retest at opening. B has the wrong access. Hold the affected checkout and escalate. Compare the purchase with the grant log, then test a second authorized Full order. C correctly has no access. Investigate the misleading page and verify status before any retry. D has duplicate communication. Compare sender histories and replay only in a simulator. Require one seat and one appropriate welcome. You have evidence of symptoms, not a verified cause.',
    question: 'Full payment failed but a thank-you page appeared. What controls access?',
    options: [
      'The browser message',
      'The verified transaction and access policy',
      'The last campaign tag',
    ],
    correct: 1,
    why: 'A redirect can happen independently of settlement. Hold the grant and confirm status before suggesting any retry.',
    stretch:
      'Change the case to a refund where an earlier purchase still grants access. Explain what must be preserved.',
    ai: 'Have AI challenge your proposed cause. Reject anything it assumes about the account.',
    refs: [4, 5],
    hint: 'Make four columns for order, profile, product and release time. Fill only what you can prove. Compare the columns in that order.',
  },
  {
    title: 'Read a launch signal',
    teach:
      'A useful lead has a specific event ahead, a plausible need you can investigate and an appropriate route to ask. Separate visible evidence from your hypothesis. Public checkout copy can show what was promised. It cannot reveal who manually handles a late signup.',
    example:
      'A coach announces a paid cohort opening in six weeks and invites questions by email. Record the opening date and page. Ask how a late buyer gets access. A beautiful site with no current offer or owner contact goes into a later list.',
    challenge:
      'Choose between an undated waitlist, a paid workshop in five weeks with a named organizer inviting questions, and a full cohort with no next round. Write one reason to choose and two reasons to wait. Draft a question the organizer can answer in one sentence.',
    key: 'Start with the workshop. Ask who handles registrations after reminders begin. Verify the waitlist date and the full cohort’s next round before spending more time. Do not allege broken software.',
    question: 'A designer’s portfolio shows sales pages. What can you conclude?',
    options: [
      'They build every integration',
      'They need technical help',
      'You can ask where their handoff ends',
    ],
    correct: 2,
    why: 'The portfolio supports a design claim. Ownership after delivery is still an open question.',
    stretch: 'Write a version for a copywriter who already has an implementation partner.',
    ai: 'Ask AI to underline guesses in your opening line. Check every remaining fact against the page.',
    refs: [8, 9],
    hint: 'Start each row with a dated fact. Add what you still need to ask, the permitted contact route and one reason to skip.',
  },
  {
    title: 'Make one result understandable',
    teach:
      'Build the story around a decision. Show the prior task, the change you made, the buyer’s next step and the evidence. Keep gross customer sales separate from your fee and profit. A before-and-after story alone cannot isolate what caused a sale.',
    example:
      'A fictional studio sold a different deal each day. One page revealed each offer, while checkout rules enforced the window. A useful silent sequence shows the date, open offer, closed offer, checkout result and confirmation. Label a reconstruction as a demo.',
    challenge:
      'A demo has 12 paid orders, one refund and 600 delivered emails. The client wrote the offer. You implemented the timed page and confirmation. Write a short caption and a five-frame storyboard without claiming that your page caused the sales.',
    key: 'Attribute the offer to the client and the implementation to your team. State 12 paid orders and one refund. Show a cutoff, a rejected old link and a successful confirmation. Message deliveries do not tell you how many separate buyers saw the page.',
    question: 'Which result can be reported directly?',
    options: [
      'Twelve paid orders before refunds',
      'A two percent visitor conversion rate',
      'Twelve entirely incremental sales',
    ],
    correct: 0,
    why: 'Delivered emails are not unique visitors. The count supplies no comparison group.',
    stretch:
      'Change one number in an early report. Show how you would date and reconcile the correction.',
    ai: 'Ask AI for three claims supported by the fictional counts. Remove unsupported attribution.',
    refs: [7, 16],
    hint: 'Write the customer’s problem, the action, the visible change, the measured result and the next step on separate cards. Cross out claims that the evidence cannot establish.',
  },
  {
    title: 'Make the review small enough to buy',
    teach:
      'A useful review ends in a decision the buyer can make. Define a single path, allowed evidence, a time limit, findings and what happens if access is blocked. A fixed deliverable lets a buyer compare a diagnosis with the cost of doing nothing.',
    example:
      'Example offer in USD. Review one product from sandbox payment to lesson one. Return a one-page list of confirmed and untested steps plus a walkthrough. Up to four combined hours. Repairs, migrations and new campaigns require a new scope.',
    challenge:
      'The buyer wants a launch check on Friday, six products and an immediate repair. You have permission to inspect one test route only. Write a two-sentence offer and a stopping rule.',
    key: 'Name the single product and authorized test, report and handoff. Exclude the other products and production fixes. If access is unavailable by the agreed time, pause and confirm a revised date or a narrower evidence review.',
    question: 'What if access is still missing at the deadline?',
    options: [
      'Mark the unseen steps passed',
      'Record the blocker and agree on a next step',
      'Use a buyer’s private login',
    ],
    correct: 1,
    why: 'Each test needs evidence and permission. A deadline cannot supply either.',
    stretch: 'Explain why a stable launch with no recurring problem may need no review.',
    ai: 'Have AI play a skeptical buyer. Answer one objection without adding work.',
    refs: [13, 15],
    hint: 'Finish this sentence. “I’ll inspect ___ using ___ and deliver ___ by ___ if ___ is available.” Then add one exclusion.',
  },
  {
    title: 'Read the reply before following up',
    teach:
      'Classify by what the buyer actually agreed to. A question is interest. A concrete problem with an owner and timing warrants discovery. A future date warrants a reminder only when welcome. A refusal closes the conversation. Keep silence in its own category.',
    example:
      '“Can you show me a sample?” means send the requested sample and ask which part matters. “We open on the 18th and five students needed help last time” supports a short discovery conversation. Neither is a purchase.',
    challenge:
      'Sort these replies and write one next action each. “Maybe in April, please check back then.” “Our team handles it, please remove me.” “How much for two portals by Friday?” A fourth person did not respond.',
    key: 'Record April as requested, close and suppress the refusal, clarify portal scope and feasibility before pricing, and log silence separately. Do not count four live opportunities.',
    question: 'Which deserves a discovery question now?',
    options: ['The owner asking about two portals', 'An unopened message', 'The explicit refusal'],
    correct: 0,
    why: 'A requested scope and deadline justify clarification. They still do not confirm fit.',
    stretch:
      'Present your sample silently for one minute. Ask your partner to repeat the limits unaided.',
    ai: 'Ask AI to categorize the four replies, then flag any unwanted follow-up.',
    refs: [9, 16],
    hint: 'Underline the buyer’s actual request. Is it a question, a decision, a later date or a refusal? Match one action to it.',
  },
  {
    title: 'Reconstruct the last enrollment',
    teach:
      'Ask for a recent event before asking for opinions. Work from purchase to the first usable lesson. For each handoff, name the person, tool, trigger and exception. Ask what happened on a busy day. This gives you a process you can check against evidence.',
    example:
      '“Do you need automation?” invites a guess. “Walk me through the last person who paid after the welcome email went out” leads to a timeline. Follow with “Who noticed, and how did you know they got in?”',
    challenge:
      'The owner says enrollment is fine except for a few late buyers. Write four neutral questions covering the last example, the exception, volume and the finish line. Sketch the handoff.',
    key: 'Ask when the last late payment arrived, what happened next and who stepped in, how often it occurred last round, and how the owner confirmed access. Mark steps reported by the owner separately from those you observed.',
    question: 'Which evidence best tests the timing problem?',
    options: [
      'A competitor’s checkout design',
      'The owner’s preferred software',
      'A redacted payment and delivery timeline',
    ],
    correct: 2,
    why: 'A timestamped example tests sequence. Preferences help later when comparing options.',
    stretch: 'Repeat with an owner whose sales are low but whose delivery works perfectly.',
    ai: 'Let AI mark leading words in your questions. Replace any wording that assumes a failure.',
    refs: [1, 17],
    hint: 'Draw four boxes from the last payment to the student’s first action. Put a question mark wherever ownership is unclear.',
  },
  {
    title: 'Listen for the exception',
    teach:
      'An interview is easier to review when you separate the buyer’s words, your interpretation and the next question. Ask permission before recording. Use anonymous notes by default. Leave a pause after a specific answer so the other person has room to correct it.',
    example:
      '“I resend it every Sunday” could mean a missing receipt, a login problem or a routine reminder. Reflect the action first. “You resend something each Sunday. Which message was it last week?” Then ask what the student saw.',
    challenge:
      'The owner says “The website is outdated and I’m tired of chasing people.” Write a reflection, two competing explanations and the next question. Your partner chooses the real reason privately.',
    key: 'Reflect both the site concern and the follow-up burden. Unpaid invoices and students missing instructions are different paths. Ask for the last person chased and the next action they needed. Leave the proposed redesign open.',
    question: 'What belongs in the observation column?',
    options: [
      'The site needs replacing',
      'The owner says they chase people',
      'The reminder workflow failed',
    ],
    correct: 1,
    why: 'The first and third are interpretations. A quote preserves what you actually heard.',
    stretch: 'Swap seats. Capture a correction without defending your first diagnosis.',
    ai: 'Ask AI to summarize a fictional exchange. Highlight any new fact it inserted.',
    refs: [1, 18],
    hint: 'Split the notes into what was said, what you inferred and what would change your mind. Read only the first column back.',
  },
  {
    title: 'Quantify work without inventing revenue',
    teach:
      'Compute workload as cases times minutes per case. Count exceptional rework only when it was excluded from the baseline. Multiply by actual rounds, then subtract the manual checks that would remain. Ask whether the recovered time would be useful before offering a solution.',
    example:
      'For 24 students at six minutes each, the baseline is 144 minutes. Four similar rounds take 576 minutes, or nine hours and 36 minutes. That is current workload. Any savings still depend on the new process.',
    challenge:
      'An intake has 30 students at four minutes each. Three need an extra ten minutes outside that average. The proposed process still needs 45 minutes per intake. Estimate the maximum time recovered over two similar intakes. Name an assumption.',
    key: 'Each intake currently takes 120 plus 30 minutes. Subtract 45 for a possible 105 minutes recovered per round. Two rounds yield 210 minutes, or 3.5 hours, if the estimates hold. Include setup and maintenance before arguing for a purchase.',
    question:
      'If the four-minute average already includes rework, what is the new baseline per intake?',
    options: ['120 minutes', '90 minutes', '150 minutes'],
    correct: 0,
    why: 'Adding 30 minutes again would double count. The revised potential saving is 75 minutes per round.',
    stretch: 'What if there is only one intake a year? Recommend when to keep a checklist.',
    ai: 'Ask AI for the calculation, then recompute it yourself and check the units.',
    refs: [17, 14],
    hint: 'Start with minutes per round. Add only work outside the average, subtract remaining work, multiply by rounds and divide by 60.',
  },
  {
    title: 'Find out who can say yes',
    teach:
      'A qualified project needs a specific problem, a reason to act, an approver, workable access and a credible deadline. Ask who signs, who can change settings and who will test. A single person may play several roles. Missing authority is a dependency, not permission.',
    example:
      'An assistant asks for a launch tomorrow. The owner approves purchases on Monday and the account admin is away. Offer a planning conversation today, conditional on the owner’s decision. Avoid promising a live test.',
    challenge:
      'A course opens Friday. The marketer can share screenshots today. The owner can approve Thursday and the admin returns Monday. Write a conditional next step and five intake fields. Decide what can be delivered before launch.',
    key: 'Record the course and issue, opening date with timezone, spending authority and budget, permitted access and owner, and acceptance contact. Offer only an approved screenshot review if feasible. The admin-dependent test waits.',
    question: 'Who can authorize a change?',
    options: [
      'Anyone copied on a message',
      'Whoever can see the dashboard',
      'The designated approver within their authority',
    ],
    correct: 2,
    why: 'Technical access and authority to change a system are separate facts.',
    stretch: 'Give a polite refusal if the buyer insists on a guaranteed Friday repair.',
    ai: 'Ask AI to identify missing inputs in a fictional brief. Cross out unnecessary personal data.',
    refs: [13, 18],
    hint: 'Use a line for every person involved. What can they show, authorize or deliver? Put the date beside each dependency.',
  },
  {
    title: 'Write a recap that can be corrected',
    teach:
      'Keep the recap short enough to read on a phone. Lead with the buyer’s goal and recent example. Separate what is confirmed from what remains unknown. End with the smallest useful next decision, its owner and timing. Let the buyer correct you before a quote.',
    example:
      '“You want late buyers in before Friday’s lesson. Two needed a manual resend last time. We still need to identify which message was missing. Could the admin show one redacted example on Tuesday?” This is specific enough to correct.',
    challenge:
      'A coach reports six support messages during a 40-seat round. Two people mentioned login. The next round starts in three weeks. Write a recap under 100 words, with two unknowns and a next step.',
    key: 'State six messages and two mentions, without equating messages to six unique buyers. Ask whether the login reports were resolved and which products were affected. Propose an owner and date for reviewing a redacted example, subject to confirmation.',
    question: 'What should the project record show if the meeting is only proposed?',
    options: ['Booked call', 'Awaiting confirmation', 'Confirmed project'],
    correct: 1,
    why: 'A suggestion is not a commitment. Log a call after it actually happens.',
    stretch: 'Have your partner contradict one fact. Rewrite without changing the rest.',
    ai: 'Give AI just the original fictional facts and your recap. Ask it to find unsupported commitments.',
    refs: [16, 9],
    hint: 'Use four lines. Goal, observed example, what you still need to know, proposed next step. Label any proposed date clearly.',
  },
  {
    title: 'Estimate the whole investigation',
    teach:
      'Estimate independently before comparing numbers. Break the review into access, inspection, test, evidence, handoff and revision. Sum both people’s minutes even when they work at the same time. Calendar duration and the labor you are selling are different quantities.',
    example:
      'Two people in a 30-minute kickoff consume 60 person-minutes. Add 75 minutes of inspection, 45 of reporting and 30 of retesting. That is 210 person-minutes, leaving 30 under a four-hour cap.',
    challenge:
      'Both attend a 20-minute call. One spends 90 minutes testing. The other spends 60 on the report. Both attend a 15-minute handoff. Include 25 minutes for revision. Does this fit four combined hours? Suggest a tradeoff.',
    key: '40 + 90 + 60 + 30 + 25 = 245 minutes. You are five minutes over before uncertainty. Have one person present if practical, or simplify the report by agreement. Never silently drop a critical check.',
    question: 'If two people work in parallel for 45 minutes each, how much labor did they use?',
    options: ['45 minutes', 'One hour', '90 minutes'],
    correct: 2,
    why: 'A time estimate must count both contributors even if the client waits just 45 minutes.',
    stretch:
      'One tool is unavailable. Name the step you would pause and who decides whether to proceed.',
    ai: 'Ask AI to challenge omissions in the estimate. Compare each suggestion with the agreed scope.',
    refs: [14, 13],
    hint: 'Give every task a duration and a headcount. Multiply first, then add. Compare total minutes with 240.',
  },
  {
    title: 'Set an internal floor',
    teach:
      'Divide the proposed fee by combined hours for the gross hourly equivalent. For an internal floor, add the cost of everyone’s time, direct project expenses and an allowance for predictable rework. Keep gross receipts, profit and what each partner receives separate. Decide if the job is worth quoting.',
    example:
      'A proposed US$350 review works out to US$87.50 per team hour at four hours, or US$43.75 at eight. This example says nothing about market demand. A client still needs a worthwhile decision at the end.',
    challenge:
      'Use fictional numbers. Five combined hours at an internal US$45 per hour, US$25 direct costs and US$30 rework allowance. Calculate the floor and remaining amount on a US$350 quote. Try two extra hours.',
    key: 'The internal floor is US$280. The quote leaves US$70 above that estimate. Two more hours cost US$90, raising the floor to US$370 and leaving a US$20 shortfall. Change the scope or fee before agreeing.',
    question: 'Which number verifies that this market will pay the fee?',
    options: ['None of the estimates', 'The internal floor', 'The gross hourly equivalent'],
    correct: 0,
    why: 'Costing helps you decide what you can offer. Actual buying decisions test willingness to pay.',
    stretch: 'Model one unpaid sales hour per partner. Explain how it changes the decision.',
    ai: 'Ask AI to estimate the floor. Check that it did not silently count simultaneous work once.',
    refs: [14],
    hint: 'Separate covered labor, direct costs and reserve from the proposed selling price. Change only the labor assumption for the second estimate.',
  },
  {
    title: 'Specify what passing means',
    teach:
      'Define the starting state, the action and the observable result before testing. Include quantity, time limit, evidence and who signs off. A review can be delivered even if it finds a serious fault. Distinguish accepting the report from approving the system for launch.',
    example:
      'For an existing student with no Full grant, one successful test purchase must grant Orientation once and produce one correct receipt within the agreed five minutes. Capture the test ID, times and student view. A failed payment must grant nothing.',
    challenge:
      'A test order succeeded at 10:00. The grant appeared at 10:02. A receipt is still missing at 10:07. Nobody checked the student view. Mark each outcome and draft a condition for accepting the report.',
    key: 'The recorded grant is on time. The receipt fails the five-minute condition. Student access is unverified. Accept a report if it includes traceable evidence, limitations and next actions. A report alone cannot authorize release.',
    question: 'Which is evidence the learner can actually open the lesson?',
    options: [
      'Authorized student-view test opens the intended lesson',
      'Admin can see the course',
      'Receipt shows the price',
    ],
    correct: 0,
    why: 'Correct payment, admin visibility and a usable student experience need separate checks.',
    stretch: 'Add the behavior expected for one repeated payment notification.',
    ai: 'Ask AI to turn your criteria into tests. Remove any added deadline the buyer never accepted.',
    refs: [15, 3],
    hint: 'List grant, email and student view separately. Mark the exact evidence for each and leave a blank if nobody checked it.',
  },
  {
    title: 'Protect the scope in writing',
    teach:
      'A useful quote names the exact route, inputs, output, fee, timeline, exclusions and acceptance method. Tie the start to confirmed access. When a change arrives, describe the extra work and its timing impact before asking for written approval. Keep client decisions in one place.',
    example:
      'A studio adds a second product. “We can check the original product on Thursday. The second has its own grant rules, so I’ll estimate that separately. Which one is the priority?” The answer may change the first scope.',
    challenge:
      'The owner wants an old platform migration included in an existing review. Draft the original scope in five lines and one response. Include a fallback if the product owner misses the access deadline.',
    key: 'Name one route and the report, allowed inputs and start condition, completion window, proposed fee and exclusions, and acceptance contact. A migration is a new project. If inputs are late, agree on a revised window before proceeding.',
    question: 'What can the team start after a request for extra work?',
    options: [
      'Every requested change',
      'The migration if it seems easy',
      'Only the authorized scope pending a change agreement',
    ],
    correct: 2,
    why: 'A request begins a decision. It does not define an agreed price, schedule or permission.',
    stretch: 'Identify one item to remove if the deadline cannot move.',
    ai: 'Use AI as the buyer. Ask which phrase might imply unlimited support, then narrow it.',
    refs: [13, 15],
    hint: 'Write the original deliverable in one line. Circle every new system or product in the buyer’s request and cost that separately.',
  },
  {
    title: 'Hold a price conversation',
    teach:
      'State the decision the buyer will get, the boundary, the fee and the next step. Pause. When an objection comes, ask whether the constraint is budget, timing or trust. Offer a smaller option only if it still answers a real question and covers your costs.',
    example:
      '“The review covers one payment route and a walkthrough. Repairs are separate. The fee is US$350. Would that answer your launch question?” If budget is tight, a screen review might fit, with the untested steps explicitly named.',
    challenge:
      'A buyer offers US$200 for the full review plus fixes. Write two defensible responses. Your internal floor for the original scope is US$280. The buyer needs a go-live guarantee.',
    key: 'Decline the guarantee. Keep the original bounded review or quote a separately costed, smaller review only if it has value. A screen review cannot prove launch readiness. Walk away if the guarantee is essential.',
    question: 'What can you promise within an investigation?',
    options: [
      'A specific sales increase',
      'A documented finding and decision within agreed limits',
      'A guaranteed fix regardless of access',
    ],
    correct: 1,
    why: 'Control the quality of the evidence and the handoff. Revenue and unseen failures are outside the promise.',
    stretch:
      'Run the objection again with a cheaper competitor. Compare actual deliverables before discussing price.',
    ai: 'Ask AI to role-play a rushed owner. Do the final pitch without reading.',
    refs: [13, 14],
    hint: 'Try asking what decision the buyer needs before launch. Keep the essential test. Remove an optional output only if the remaining work is useful.',
  },
  {
    title: 'Agree on a safe test',
    teach:
      'Begin with a test brief. Name the owner, permitted environment, synthetic records, allowed actions, prohibited side effects and stop contact. Read-only access allows inspection. A live checkout, refund, email or permission change needs its own approval. Practise entirely with the fictional records here.',
    example:
      'For a sample course, the owner permits one sandbox order. Emails must go only to a test outbox. A live payment link appears in the last step. Stop before clicking, capture the route without the private URL and tell the owner what remains untested.',
    challenge:
      'You receive a production screenshot, an admin invitation and a request to “see if it works.” The buyer has approved a review only. List three clarifying questions, safe evidence and a stop condition.',
    key: 'Ask which test space, what actions and recipients are allowed, and who approves or stops the run. Start with redacted evidence. An admin invitation alone is not a test plan. Stop if a test could reach a real buyer or charge.',
    question: 'Which action is appropriate while waiting?',
    options: [
      'Create a real order and reverse it',
      'Map the supplied fictional order path',
      'Send yourself a live buyer’s login link',
    ],
    correct: 1,
    why: 'A paper trace avoids side effects and reveals which permissions are missing.',
    stretch: 'Name a rollback owner and list which effects cannot be recalled.',
    ai: 'Ask AI to classify proposed actions by side effect. Never paste credentials or real screenshots.',
    refs: [20, 18],
    hint: 'Draw a boundary around the permitted test environment. Mark every action that could cross into a real account, message or charge.',
  },
  {
    title: 'Find the first divergence',
    teach:
      'Run the path once without fixing anything. Put expected and observed states side by side. Mark the earliest mismatch and what later steps depend on it. Check both mobile and desktop, including keyboard operation. Separate the impact on the buyer from the effort of the repair.',
    example:
      'A reader can submit a page by mouse but cannot reach Continue by keyboard. That is a blocker for that path. A slightly uneven margin is cosmetic. A missing email with an unknown delivery window needs more evidence.',
    challenge:
      'Paper test. On a narrow screen the Full button opens Replay checkout. The receipt correctly says Replay. The test library shows Replay only. A headline wraps. A support link has no observed destination. Where does the path first fail?',
    key: 'The first mismatch is the link from the Full button. The later records match Replay. Do not blame the grant rule yet. Test both buttons at two widths and by keyboard. Treat the wrap as cosmetic only if readable, and the support destination as untested.',
    question: 'What should be inspected first?',
    options: [
      'Change all product permissions',
      'Rewrite the receipt',
      'Compare intended and actual button destinations',
    ],
    correct: 2,
    why: 'The earliest mismatch explains why later steps can be technically correct but wrong for the buyer.',
    stretch: 'Provide a retest for a returning student whose library already contains Replay.',
    ai: 'Ask AI to propose another cause. Require a specific observation that would distinguish it.',
    refs: [6, 10],
    hint: 'Write one observed result per step in chronological order. Stop at the first place where the action differs from the intended route.',
  },
  {
    title: 'Report the failure without guessing',
    teach:
      'For each finding, record condition, steps, expected result, observed result, impact and suggested next test. Prioritize wrong access, missed payment or exposed data ahead of polish. Use a short capture with fictional IDs, and say what you could not verify.',
    example:
      'One test order has one successful payment, one grant and two welcomes. Describe duplicate communication. Look for overlapping workflows, repeated events and sender history. A second email is insufficient evidence of a second charge.',
    challenge:
      'Case R17. Two welcome messages arrive a minute apart. A sheet shows one buyer. Payment logs are unavailable. One message came from the course platform and one from an automation. Write a headline and a 60-second report plan.',
    key: 'Report two welcomes from different senders. A single sheet row cannot confirm the charge count. Show timestamps and sender roles, request a payment check, then propose testing one approved sender in isolation. Redact names and links.',
    question: 'What would best test repeated automation runs?',
    options: [
      'Compare run histories against the order identifier',
      'Count spreadsheet tabs',
      'Assume the sender is always at fault',
    ],
    correct: 0,
    why: 'A shared identifier lets you compare triggers and subsequent actions. A sender name by itself cannot do this.',
    stretch: 'Distinguish a true second order from a duplicate event before changing re-entry.',
    ai: 'Ask AI to remove unsupported causal claims from the draft. Manually reconcile every count.',
    refs: [12, 2, 19],
    hint: 'Write a headline using only what the two timestamps establish. List what would be required to support a stronger claim.',
  },
  {
    title: 'Turn a finding into a repair brief',
    teach:
      'A recommendation explains what to change, what to leave alone, who approves and how to reverse the change. Price implementation only after the issue is confirmed. A screen mockup can clarify the intended state, but the actual retest needs an authorized environment.',
    example:
      'A reproducible wrong-product link calls for a narrow link correction, a recorded previous target and checks of both products. A course migration is unnecessary unless a separate problem supports it.',
    challenge:
      'A test buyer gets duplicate welcomes from two integrations. The owner wants to keep the portal receipt and one specific branded welcome. Draft a repair proposal with exclusions, retests, rollback and a separate fee decision.',
    key: 'Identify which message is a receipt and which is redundant. Keep required mail intact. Propose changing only the confirmed duplicate welcome with approval. Record previous settings. Test a new purchase, a replay and a later legitimate purchase. Price after confirming dependencies.',
    question: 'A second valid order needs a fresh welcome. Which rule is safer?',
    options: [
      'Suppress all messages to existing customers',
      'Check repeated event or order identity before suppressing',
      'Disable every workflow',
    ],
    correct: 1,
    why: 'The same person may purchase again. Suppressing by contact alone risks blocking legitimate delivery.',
    stretch: 'Explain when you would restore the previous setting and who makes that call.',
    ai: 'Have AI review the rollback plan. Remove any action outside the permitted scope.',
    refs: [19, 2, 15],
    hint: 'Separate the receipt, access and welcome. For each, note its owner, how to test it and what you would restore if the repair failed.',
  },
  {
    title: 'Defend the review and decide what to sell',
    teach:
      'Close with a recommendation and its evidence. Report how many conversations reached each step using the same group and dates. Keep revenue received separate from proposal value and client sales. Compare channels cautiously. A small sample gives you a next experiment, not a dependable forecast.',
    example:
      'Ten approaches led to four useful replies, two calls, one proposal and one deposit of US$175 on a US$350 project. That is four replies per ten approaches and two calls per four replies. Count the deposit once. A second installment is still pending.',
    challenge:
      'Final case. Twelve relevant approaches brought three useful replies, two calls, one quote and no payment. In the demo, one failed order granted a seat and a retry generated two emails. Present a release decision, a budget boundary and one next commercial experiment. Switch presenters.',
    key: 'Useful replies are 3 of 12, or 25%. Two calls came from three replies. No cash was received. Hold the affected route. Confirm payment status and entitlement rules, retest failed and repeated events, and quote approved repairs separately. Ask what blocked the proposal before changing price.',
    question: 'What can you conclude from zero payments?',
    options: [
      'There is no market',
      'The fee must be halved',
      'Investigate the decision process before changing the offer',
    ],
    correct: 2,
    why: 'One unresolved quote cannot identify the cause. Capture the real objection and change one variable in the next trial.',
    stretch:
      'Repeat in a week with another brief. Include combined hours and each person’s share of actual receipts.',
    ai: 'Compare the AI summary to your ledger. Reject unpaid revenue, unsupported attribution or invented testimonials.',
    refs: [7, 11, 3],
    hint: 'Use one row per sales stage and one column per count. For the demo, give a release recommendation first, then evidence, next test and who approves.',
  },
];
export type Lesson = (typeof lessons)[number];
