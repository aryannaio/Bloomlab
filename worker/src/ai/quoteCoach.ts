import { quoteSplit, type CoachReview } from '@bloomlab/shared';
import { z } from 'zod';

// Extract inputs and scope in the same metered reply. Never delegate arithmetic or the fee decision.
export const quoteFacts = z.strictObject({
  kind: z.enum(['solo', 'pair', 'unclear', 'discussion']),
  currency: z.enum(['USD', 'other']),
  fee: z.number().nullable(),
  cost: z.number().nullable(),
  hours: z.number().nullable(),
  partnerHours: z.number().nullable(),
  sharePercent: z.number().nullable(),
  hourlyFloor: z.number().nullable(),
  revisions: z.enum(['unlimited', 'bounded', 'unknown']),
  hardCap: z.boolean(),
  scope: z.string().trim().max(350),
});

type Facts = z.infer<typeof quoteFacts>;
export const pricingGuide = [
  'A calculator handles pricing. For a quote, extract the latest explicit inputs in quote, including unchanged facts from prior USER turns. Never use prior assistant guesses. Null if absent, ambiguous or incompatible (e.g. different rate floors).',
  'Use kind discussion only for qualitative coaching with no quote to assess. For a solo or pair quote, cost is total direct costs (zero only if explicit), hours and sharePercent belong to the speaker, hourlyFloor is the minimum per hour, fee is the current gross offer. Plain $ defaults to USD.',
  'Scope is one short client-facing sentence starting with We (pair) or I (solo). Use active verbs for the actual work, e.g. test the flow. Mention materials or a revision count ONLY when explicitly agreed by the learner. Address the buyer as you. Do not add any terms. A separate code step will add the fee, require a limit if missing and address extras.',
  'Give qualitative coaching only. Observation: explain the biggest scope risk OR correct the earlier comparison in words only. Use one short sentence. The calculator will already show rates and warn of unlimited revisions. Avoid restating the inputs. No currency signs or figures in any prose field. Question: resolve one ambiguity. Revision: one practical suggestion without prices. Test: draft one boundary or simulate a scope change with a pass condition. Never ask to redo the math or confirm already stated inputs. Do not judge the current rates or repeat amounts in prose. If asked about an earlier incorrect comparison, explicitly correct its direction in words. Avoid payment terms.',
].join(' ');

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dollars = (cents: number) => usd.format(cents / 100);
const hundredths = (amount: number) => Math.round(amount * 100);
function valid(
  value: number | null,
  max: number,
  source: number[],
  allowZero = false,
): value is number {
  return (
    value !== null &&
    (allowZero ? value >= 0 : value > 0) &&
    value <= max &&
    hundredths(value) / 100 === value &&
    source.includes(value)
  );
}

function amounts(text: string) {
  const userOnly = text.replace(/Bloomi’s feedback[\s\S]*?My answer or next question/g, ' ');
  return Array.from(userOnly.replaceAll(',', '').matchAll(/\d+(?:\.\d+)?/g), (m) => Number(m[0]));
}

const unsupportedTerms =
  /[$£€₱]|\b(?:USD|dollars?|per hour|hourly fee|quarter.hour|billed|surcharge|deposit|invoice)\b/i;
function safe(line: string, fallback: string) {
  return !line || unsupportedTerms.test(line) ? fallback : line;
}

function response(q: Facts, short: boolean, fee: number, floor: number) {
  const we = q.kind === 'pair' ? 'We' : 'I';
  const scope = safe(q.scope, '');
  if (short && q.hardCap)
    return (
      'To stay within ' +
      dollars(fee) +
      ', which deliverable should ' +
      (we === 'We' ? 'we' : 'I') +
      ' prioritize before confirming a smaller scope?'
    );
  const price = dollars(Math.max(floor, fee));
  const limit = q.revisions === 'bounded' ? '' : ' if we agree on a revision limit first';
  const detail =
    scope &&
    !/unlimited|\d+\s*(?:hours?|hrs?|%)|\b(?:per|flat fee|paid at|payment|billing)\b/i.test(scope)
      ? scope.replace(/[.!]+$/, '') + '. '
      : '';
  return (
    detail +
    (we === 'We' ? 'Our' : 'My') +
    ' fee is ' +
    price +
    limit +
    '. ' +
    we +
    '’ll quote any extra work for approval before starting it.'
  );
}

function payout(who: string, pay: number, hours: number, rate: number, percent: number) {
  const hourly = pay / hours;
  const status = pay * 100 < hours * rate ? 'below' : pay * 100 === hours * rate ? 'at' : 'above';
  return (
    who +
    ' (' +
    percent +
    '%) · ' +
    dollars(pay) +
    ' ÷ ' +
    hours / 100 +
    ' h = ' +
    usd.format(hourly) +
    '/h, ' +
    status +
    ' target.'
  );
}

export function checkedQuote(q: Facts, advice: CoachReview, text: string): CoachReview {
  const test = safe(
    advice.test,
    'Draft one revision clause. It passes if it defines a round, names the approver and explains how extra changes are handled.',
  );
  const question = safe(advice.question, 'Who approves changes after the agreed work is complete?');
  const risk = safe(advice.observation, 'Agree on what counts as a revision before you commit.');
  const revision = safe(
    advice.revision,
    'Write down the deliverables, who supplies materials and how changes get approved.',
  );
  if (q.kind === 'discussion') return { observation: risk, question, revision, test };
  const { cost, fee, hours, hourlyFloor, partnerHours, sharePercent } = q;
  const pair = q.kind === 'pair';
  const source = amounts(text);
  if (
    q.kind === 'unclear' ||
    q.currency !== 'USD' ||
    !valid(cost, 1e6, source, true) ||
    !valid(fee, 1e6, source) ||
    !valid(hours, 744, source) ||
    !valid(hourlyFloor, 1e6, source) ||
    (pair &&
      (!valid(partnerHours, 744, source) ||
        !valid(sharePercent, 99, source) ||
        !Number.isInteger(sharePercent)))
  ) {
    return {
      observation: 'Hold the quote. I couldn’t verify a complete USD estimate. ' + risk,
      question:
        'Can you confirm the USD fee, direct costs (including zero), hours and hourly target? For two people include both hours, your percentage and a common hourly target.',
      revision: 'I’ll confirm the scope and costs before quoting.',
      test,
    };
  }
  const share = pair ? sharePercent! : 100;
  const mine = hundredths(hours),
    partner = pair ? hundredths(partnerHours!) : 0;
  const rate = hundredths(hourlyFloor),
    gross = hundredths(fee),
    expenses = hundredths(cost);
  const { pay, otherPay, floor, net } = quoteSplit(gross, expenses, mine, partner, rate, share);
  const short = gross < floor;
  const decision = short
    ? 'Decline as scoped.'
    : q.revisions !== 'bounded'
      ? 'Set a revision limit before accepting.'
      : 'Works within the stated hours.';
  const margin = short
    ? dollars(floor - gross) + ' short.'
    : gross === floor
      ? 'No buffer for overruns. One extra hour on your side drops you to ' +
        usd.format(pay / (mine + 100)) +
        '/h.'
      : dollars(gross - floor) + ' above minimum.';
  const observation = [
    decision + ' ' + margin,
    dollars(gross) +
      ' − ' +
      dollars(expenses) +
      ' costs = ' +
      dollars(net) +
      '. Target ' +
      dollars(rate) +
      '/h.',
    payout('You', pay, mine, rate, share),
    pair ? payout('Partner', otherPay, partner, rate, 100 - share) : '',
    'Minimum ' + (pair ? 'studio ' : '') + 'fee ' + dollars(floor) + ' for these hours.',
    q.revisions === 'unlimited' ? 'Unlimited revisions leave the hours uncapped.' : '',
    risk,
  ]
    .filter(Boolean)
    .join('\n');
  return { observation, question, revision: response(q, short, gross, floor), test };
}
