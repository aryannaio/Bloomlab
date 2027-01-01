export interface Capacity {
  available: number;
  effort: number;
  share: number;
}
export interface FollowUp {
  date: string;
  action: string;
}

function amount(value: unknown, max: number, min: number) {
  return (
    typeof value === 'number' && value >= min && value <= max && Number(value.toFixed(2)) === value
  );
}

// Return only the approved fields. The authenticated account determines ownership.
export function capacity(value: unknown): Capacity | undefined {
  const { available, effort, share } = (value ?? {}) as Capacity;
  if (amount(available, 840, 0) && amount(effort, 840, 0.01) && amount(share, 1_000_000, 0.01))
    return { available, effort, share };
}
export function followUp(value: unknown, actionLimit = 140): FollowUp | undefined {
  const { date, action } = (value ?? {}) as FollowUp;
  if (date === '' && action === '') return { date, action };
  if (
    typeof date !== 'string' ||
    !/^20\d\d-\d\d-\d\d$/.test(date) ||
    typeof action !== 'string' ||
    !action.trim() ||
    action.length > actionLimit
  )
    return;
  const stamp = Date.parse(date);
  if (Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0, 10) === date)
    return { date, action: action.trim() };
}
