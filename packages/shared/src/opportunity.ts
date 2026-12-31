import { followUp } from './businessPlan';

export const stages = [
  'Prospect',
  'Problem identified',
  'Conversation',
  'Discovery',
  'Proposal',
  'Won',
  'Delivery',
  'Retainer',
  'Completed',
  'Closed',
] as const;
export const responses = ['Untested', 'Waiting', 'Interested', 'Declined', 'Accepted'] as const;
export type Deal = {
  label: string;
  problem: string;
  lead: 'A' | 'B';
  stage: (typeof stages)[number];
  amount: number | null;
  action: string;
  date: string;
  offer: string;
  response: (typeof responses)[number];
  note: string;
};
export const opportunityKey =
  /^opportunity-(mine|team)-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
export const won = (stage: Deal['stage']) =>
  stage === 'Won' || stage === 'Delivery' || stage === 'Retainer' || stage === 'Completed';
export const finishedDeal = (stage: Deal['stage']) => stage === 'Closed' || stage === 'Completed';
export function opportunity(value: unknown): Deal | undefined {
  if (!value || typeof value !== 'object') return;
  const { label, problem, lead, stage, amount, offer, response, note } = value as Deal;
  const step = followUp(value);
  if (
    !step ||
    typeof label !== 'string' ||
    !label.trim() ||
    label.length > 70 ||
    typeof problem !== 'string' ||
    !problem.trim() ||
    problem.length > 240 ||
    (lead !== 'A' && lead !== 'B') ||
    !stages.includes(stage) ||
    (amount !== null &&
      (typeof amount !== 'number' ||
        amount < 0 ||
        amount > 1_000_000 ||
        Number(amount.toFixed(2)) !== amount)) ||
    typeof offer !== 'string' ||
    offer.length > 140 ||
    typeof note !== 'string' ||
    note.length > 240 ||
    !responses.includes(response) ||
    (response !== 'Untested' && !offer.trim()) ||
    won(stage) !== (response === 'Accepted') ||
    (response === 'Declined' && stage !== 'Closed') ||
    (finishedDeal(stage) ? !!step.date : !step.date)
  )
    return;
  return {
    label: label.trim(),
    problem: problem.trim(),
    lead,
    stage,
    amount,
    ...step,
    offer: offer.trim(),
    response,
    note: note.trim(),
  };
}
