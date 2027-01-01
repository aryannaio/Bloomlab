// Share one monthly allowance across all Anthropic calls in this database.
// Include the predicate in the reservation write so concurrent requests serialize.
export const sharedLimitUsd = 15;
export const withinSharedBudget = `AND ? + COALESCE(
  (SELECT SUM(cost_usd + reserved_usd) FROM ai_usage WHERE created_at >= ?), 0
) <= ${sharedLimitUsd}`;
export function monthOfUsage(at: string) {
  return at.slice(0, 7) + '-01T00:00:00.000Z';
}
