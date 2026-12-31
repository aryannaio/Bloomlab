import { opportunity, opportunityKey, won, type Deal } from '@bloomlab/shared';
import { type Course, type Entry, today } from './course';

export type Row = { entry: Entry; deal: Deal };
export function pipelineRows(course: Course, shared: boolean): Row[] {
  const owner = shared ? 'team' : course.seat;
  return course.entries
    .flatMap((entry) => {
      if (
        entry.owner !== owner ||
        opportunityKey.exec(entry.field)?.[1] !== (shared ? 'team' : 'mine')
      )
        return [];
      const deal = opportunity(entry.value);
      return deal ? [{ entry, deal }] : [];
    })
    .sort(
      (a, b) =>
        (a.deal.date || 'z').localeCompare(b.deal.date || 'z') ||
        a.deal.label.localeCompare(b.deal.label),
    );
}
export const openDeal = (d: Deal) => d.stage !== 'Closed' && !won(d.stage);
export const due = (d: Deal, day = today()) => !!d.date && d.date <= day;
export function dueForMe(course: Course, day: string) {
  return [...pipelineRows(course, false), ...pipelineRows(course, true)]
    .filter(({ deal }) => deal.lead === course.seat && due(deal, day))
    .sort((a, b) => a.deal.date.localeCompare(b.deal.date));
}
export function offerTests(rows: Row[]) {
  const groups = new Map<
    string,
    {
      title: string;
      tested: number;
      waiting: number;
      interested: number;
      accepted: number;
      declined: number;
      notes: string[];
    }
  >();
  for (const { deal } of rows) {
    const { offer, response, note } = deal;
    if (!offer) continue;
    const key = offer.toLowerCase().replace(/\s+/g, ' ');
    const item = groups.get(key) ?? {
      title: offer,
      tested: 0,
      waiting: 0,
      interested: 0,
      accepted: 0,
      declined: 0,
      notes: [] as string[],
    };
    if (response !== 'Untested') {
      item.tested++;
      if (response === 'Waiting') item.waiting++;
      if (response === 'Interested') item.interested++;
      if (response === 'Accepted') item.accepted++;
      if (response === 'Declined') item.declined++;
      if (note) item.notes.push(note);
    }
    groups.set(key, item);
  }
  return Array.from(groups.values());
}
