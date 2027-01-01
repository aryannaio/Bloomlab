import { personalTarget } from './businessResults';

export const labels = {
  fee: 'Client fee ($)',
  cost: 'Direct costs ($)',
  hours: 'My hours',
  available: 'My free hours',
  rate: 'Target per hour ($)',
  income: 'Other monthly income ($)',
  share: 'My share (%)',
  partner: 'Partner hours',
  room: 'Partner free hours',
  extra: 'Extra hours for me',
  discount: 'Discount (%)',
};
export type Field = keyof typeof labels;
export type Inputs = Record<Field, string>;
export const examplePlan: Inputs = {
  fee: '900',
  cost: '60',
  hours: '16',
  available: '24',
  rate: '40',
  income: '0',
  share: '60',
  partner: '10',
  room: '16',
  extra: '4',
  discount: '10',
};
const monthLimit = 31 * 24;
export function issue(key: Field, value: string) {
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) return 'Use a number with up to two decimal places.';
  const n = Number(value);
  if (key === 'share' && (!Number.isInteger(n) || n < 1 || n > 99))
    return 'Use a whole percentage from 1 to 99.';
  if (key === 'discount' && (!Number.isInteger(n) || n >= 100))
    return 'Use a whole percentage from 0 to 99.';
  if (n === 0 && ['hours', 'partner', 'rate', 'fee'].includes(key)) return 'Enter more than zero.';
  if (['hours', 'partner', 'available', 'room', 'extra'].includes(key) && n > monthLimit)
    return 'Use up to 744 hours.';
  if (n > 1_000_000) return 'Use up to 1,000,000.';
  return '';
}
const cents = (value: string) => Math.round(Number(value) * 100);
const forecastMonths = [1, 2, 3];
export function plan(input: Inputs, pair: boolean, monthly: boolean, challenge: boolean) {
  const active = (key: Field) =>
    (pair || !['share', 'partner', 'room'].includes(key)) &&
    (challenge || !['extra', 'discount'].includes(key));
  if ((Object.keys(labels) as Field[]).some((key) => active(key) && issue(key, input[key]))) return;
  const share = pair ? Number(input.share) : 100;
  const mine = cents(input.hours) + (challenge ? cents(input.extra) : 0);
  const partner = pair ? cents(input.partner) : 0;
  const rate = cents(input.rate);
  const fee = Math.round(
    (cents(input.fee) * (challenge ? 100 - Number(input.discount) : 100)) / 100,
  );
  const cost = cents(input.cost);
  // Round the required payout up to a cent before dividing by the share.
  const cover = (hours: number, percent: number) =>
    Math.ceil((Math.ceil((hours * rate) / 100) * 100) / percent);
  const floor = cost + Math.max(cover(mine, share), pair ? cover(partner, 100 - share) : 0);
  const net = fee - cost;
  const pay = Math.round((net * share) / 100);
  const gross = Math.round((fee * share) / 100);
  const income = cents(input.income);
  const left = cents(input.available) - mine;
  const otherLeft = pair ? cents(input.room) - partner : 0;
  const forecast = forecastMonths.map((month) => {
    const total = (income + (monthly || month === 1 ? gross : 0)) / 100;
    return { month, total, gap: Math.max(0, personalTarget * 100 - Math.round(total * 100)) / 100 };
  });
  return {
    fee: fee / 100,
    gross: gross / 100,
    floor: floor / 100,
    short: Math.max(0, floor - fee) / 100,
    mine: mine / 100,
    partner: partner / 100,
    pay: pay / 100,
    otherPay: (net - pay) / 100,
    hourly: pay / mine,
    otherHourly: partner ? (net - pay) / partner : 0,
    left: left / 100,
    otherLeft: otherLeft / 100,
    fits: left >= 0 && otherLeft >= 0,
    forecast,
    without: Math.max(0, personalTarget * 100 - income) / 100,
    combined: (mine + partner) / 100,
  };
}
export type Estimate = NonNullable<ReturnType<typeof plan>>;
