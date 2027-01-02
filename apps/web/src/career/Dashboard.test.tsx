import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import { Board } from './Board';
import { Dashboard } from './Dashboard';
import { type Course, type Entry, plus, today, weeks } from './course';
import { dailyPlan, checklist } from './dailyPlan';
import { estimate, results } from './businessResults';

const row = (field: string, value: Entry['value'], owner: Entry['owner'] = 'A'): Entry => ({
  field,
  value,
  owner,
  revision: 1,
});
const course: Course = {
  start: today(),
  seat: 'A',
  members: [
    { name: 'Morgan', seat: 'A', attempts: [], units: [] },
    { name: 'Sky', seat: 'B', attempts: [], units: [] },
  ],
  entries: [],
};
const assessed = row('diagnostic-0', { date: today(), picks: [0, 2, 1, 1, 2] });
const saved = row('capacity-0', { available: 20, effort: 10, share: 500 });
function mount(entries: Entry[] = [], seat: Course['seat'] = 'A') {
  const update = vi.fn().mockResolvedValue(true);
  const page = (data: Entry[]) => (
    <Dashboard
      ctx={{ course: { ...course, entries: data, seat }, update, busy: false }}
      navigate={vi.fn()}
    />
  );
  const view = render(page(entries));
  return { update, refresh: (data: Entry[]) => view.rerender(page(data)) };
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('varies the sales task by role and day even when team results stay the same', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-28T02:00Z'));
  const input = { ...course, start: today(), entries: [row('activity-0-3', 1, 'team')] };
  const task = (seat: Course['seat']) =>
    dailyPlan({ ...input, seat }).moves.find((m) => m.slot === 1)!;
  expect(task('A').text).toContain('decision date');
  expect(task('B').text).toContain('relevant page');
  vi.setSystemTime(new Date('2026-12-28T16:00Z'));
  expect(task('A').text).toContain('course creator');
  expect(task('B').text).toContain('service business');
});

it('uses only the current seat for receipts and counts team figures once in the selected period', () => {
  const input = {
    ...course,
    entries: [
      row('income-0-0', 123.11),
      row('income-0-1', 0.89),
      row('income-0-0', 555, 'B'),
      row('activity-0-1', 2, 'team'),
      row('activity-3-1', 1, 'team'),
      row('activity-4-1', 9, 'team'),
    ],
  };
  const summary = results(input, 0);
  expect(summary).toMatchObject({ received: true, sum: 124, gap: 2376 });
  expect(summary.totals[1]).toBe(3);
  expect(results(input, 4)).toMatchObject({ received: false, sum: 0, gap: 2500 });
  expect(results({ ...input, seat: 'B' }, 0).sum).toBe(555);
  expect(results({ ...course, entries: [row('income-0-1', 3000)] }, 0).gap).toBe(0);
});
it('rounds up the minimum share to cents and handles zero capacity without division by zero', () => {
  const input = { available: 0.3, effort: 0.1, share: 300 };
  expect(estimate(1000, input)).toMatchObject({
    needed: 4,
    slots: 3,
    minimum: 333.34,
    shortfall: 100,
    rate: 3333.34,
  });
  expect(estimate(1000, { ...input, available: 0 })).toMatchObject({
    slots: 0,
    rate: undefined,
    minimum: undefined,
  });
});
it('gives partners their own assignment and keeps overdue reminders ahead of general prospecting', () => {
  const entries = [
    assessed,
    row('next-followup', { action: 'Review the example', date: plus(today(), -1) }),
  ];
  const a = dailyPlan({ ...course, entries });
  const b = dailyPlan({ ...course, entries, seat: 'B' });
  expect(a.moves[0]?.text).toBe('Review the example');
  expect(b.moves[0]?.to).toBe('diagnostic');
  expect(a.moves.find((m) => m.slot === 0)?.text).toEqual(weeks[0]!.days[0]![1]);
  expect(b.moves.find((m) => m.slot === 0)?.text).toEqual(weeks[0]!.days[0]![2]);
  expect(JSON.stringify(b)).not.toContain('Review the example');
});
it('shows a due assessment and resets yesterday’s private checks without changing shared progress', () => {
  const entries = [
    row('diagnostic-0', { date: plus(today(), -7), picks: [0, 2, 1, 1, 2] }),
    row('office-day-mine', { date: plus(today(), -1), mask: 31 }),
    row('office-day-team', { date: today(), mask: 7 }, 'team'),
  ];
  expect(dailyPlan({ ...course, entries }).moves[0]?.title).toBe('Retake your diagnostic');
  expect(checklist({ ...course, entries }, false).mask).toBe(0);
  expect(checklist({ ...course, entries }, true).mask).toBe(7);
});
it('syncs private checks with Office without completing lessons or adding to team sales', () => {
  const { update, refresh } = mount();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Find your starting point' }));
  expect(update).toHaveBeenCalledWith({
    action: 'set',
    field: 'office-day-mine',
    value: { date: today(), mask: 4 },
    revision: 0,
  });
  refresh([row('office-day-mine', { date: today(), mask: 4 })]);
  expect(screen.getByText('1 of 5')).toBeVisible();
  expect(update).toHaveBeenCalledTimes(1);
});
it('distinguishes missing income from zero and uses the same income field as Results', async () => {
  const { update, refresh } = mount();
  expect(screen.getByText('No entries')).toBeVisible();
  fireEvent.click(screen.getByText('Add income'));
  fireEvent.change(screen.getByLabelText('Recurring payments'), { target: { value: '0' } });
  fireEvent.click(screen.getByText('Save'));
  await waitFor(() =>
    expect(update).toHaveBeenCalledWith({
      action: 'set',
      field: 'income-0-0',
      value: 0,
      revision: 0,
    }),
  );
  refresh([row('income-0-0', 0)]);
  expect(screen.getByText('0%')).toBeVisible();
});
it('previews a change without writing and protects stale capacity edits', () => {
  const { update, refresh } = mount([saved]);
  fireEvent.click(screen.getByText('Adjust estimates'));
  fireEvent.change(screen.getByLabelText(/Free hours/), { target: { value: '30' } });
  expect(screen.getByText(/5 projects needed · 3 fit/)).toBeVisible();
  refresh([{ ...saved, revision: 2 }]);
  expect(screen.getByText('Save privately')).toBeDisabled();
  expect(screen.getByLabelText(/Free hours/)).toHaveValue(30);
  expect(update).not.toHaveBeenCalled();
});
it('retains a reminder after a failed save and allows an explicit retry', async () => {
  const { update } = mount();
  update.mockResolvedValueOnce(false);
  fireEvent.click(screen.getByText('Set a follow-up'));
  fireEvent.change(screen.getByLabelText(/Next action/), {
    target: { value: 'Ask about enrollment' },
  });
  fireEvent.click(screen.getByText('Save privately'));
  await waitFor(() => expect(update).toHaveBeenCalledTimes(1));
  expect(screen.getByDisplayValue('Ask about enrollment')).toBeVisible();
  fireEvent.click(screen.getByText('Save privately'));
  await waitFor(() => expect(screen.queryByText('Save privately')).toBeNull());
});
it('opens the actual reporting week without moving the personal study cursor', () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  render(
    <MemoryRouter>
      <Board course={{ ...course, start: plus(today(), -35) }} busy={false} update={vi.fn()} />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByText('Log results'));
  expect(screen.getByLabelText('Training week')).toHaveValue('5');
  fireEvent.click(screen.getByRole('button', { name: 'Today' }));
  fireEvent.click(screen.getByRole('button', { name: 'Day plan' }));
  expect(screen.getByLabelText('Study week')).toHaveValue('0');
  const assignment = within(screen.getByLabelText('Your assignment'));
  expect(assignment.getByRole('heading', { name: weeks[0]!.days[0]![0] })).toBeVisible();
});

it('shows the partner link only on the dashboard and keeps all four quote examples together', () => {
  render(
    <MemoryRouter>
      <Board
        course={{ ...course, members: course.members.slice(0, 1) }}
        busy={false}
        update={vi.fn()}
      />
    </MemoryRouter>,
  );
  expect(screen.getByRole('link', { name: /Partner sign-in/ })).toHaveAttribute('href', '/career');
  const groups = within(screen.getByRole('group', { name: 'Career Studio areas' }));
  fireEvent.click(groups.getByRole('button', { name: 'Clients' }));
  expect(screen.queryByRole('link', { name: /Partner sign-in/ })).not.toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Example project prices' }).children).toHaveLength(4);
  expect(screen.getByRole('region', { name: 'Quote practice' })).toBeVisible();
});
