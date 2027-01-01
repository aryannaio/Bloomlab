/** Integer cents and hundredths of hours. Callers validate positive hours and shares. */
export function quoteSplit(
  fee: number,
  cost: number,
  mine: number,
  partner: number,
  rate: number,
  share: number,
) {
  // Round the required payout up to a cent before dividing by the share.
  const cover = (hours: number, percent: number) =>
    Math.ceil((Math.ceil((hours * rate) / 100) * 100) / percent);
  const floor = cost + Math.max(cover(mine, share), partner ? cover(partner, 100 - share) : 0);
  const net = fee - cost;
  const pay = Math.round((net * share) / 100);
  return {
    floor,
    net,
    pay,
    otherPay: net - pay,
    hourly: pay / mine,
    otherHourly: partner ? (net - pay) / partner : 0,
  };
}
