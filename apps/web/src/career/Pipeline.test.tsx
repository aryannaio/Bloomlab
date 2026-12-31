import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { it, expect, vi } from 'vitest';
import { type Deal, opportunity } from '@bloomlab/shared';
import { Pipeline } from './Pipeline';
import { Board } from './Board';
import { type Entry, type Course, today, plus } from './course';
import { offerTests, pipelineRows, dueForMe } from './pipelineModel';

const day = today();
const sample: Deal = {
  label: 'Test school',
  problem: 'Late access',
  lead: 'A',
  amount: 500,
  stage: 'Proposal',
  date: day,
  action: 'Confirm the scope',
  offer: 'Review registration',
  response: 'Waiting',
  note: '',
};
const row = (data: Partial<Deal> = {}, owner: Entry['owner'] = 'A'): Entry => ({
  owner,
  field: 'opportunity-' + (owner === 'team' ? 'team' : 'mine') + '-' + crypto.randomUUID(),
  revision: 1,
  value: { ...sample, ...data },
});
const course: Course = {
  seat: 'A',
  members: [
    { name: 'Lee', seat: 'A', units: [], attempts: [] },
    { name: 'Sam', seat: 'B', units: [], attempts: [] },
  ],
  start: day,
  entries: [],
};
function mount(entries: Entry[] = []) {
  const update = vi.fn().mockResolvedValue(true);
  const display = (entries: Entry[]) => (
    <Pipeline ctx={{ update, busy: false, course: { ...course, entries } }} />
  );
  const ui = render(display(entries));
  return { update, refresh: (data: Entry[]) => ui.rerender(display(data)) };
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const change = (name: string, value: string) =>
  fireEvent.change(document.querySelector('[name="' + name + '"]')!, { target: { value } });
it('uses one latest response, separates scopes and omits untested drafts from totals', () => {
  const closed = { stage: 'Closed', action: '', date: '' } as const;
  const entries = [
    row(),
    row({ response: 'Untested' }),
    row({ response: 'Interested', offer: 'Review   REGISTRATION' }),
    row({ ...closed, response: 'Declined', note: 'Wrong season' }),
    row({ response: 'Accepted', stage: 'Delivery' }),
    row({}, 'team'),
    row({}, 'B'),
  ];
  const mine = pipelineRows({ ...course, entries }, false);
  expect(mine).toHaveLength(5);
  expect(offerTests(mine)).toEqual([
    {
      title: 'Review registration',
      tested: 4,
      waiting: 1,
      interested: 1,
      accepted: 1,
      declined: 1,
      notes: ['Wrong season'],
    },
  ]);
  expect(opportunity({ ...sample, stage: 'Closed' })).toBeUndefined();
  expect(opportunity({ ...sample, response: 'Declined' })).toBeUndefined();
  expect(opportunity({ ...sample, stage: 'Won' })).toBeUndefined();
});
it('protects draft fields while saving and clears the success notice on a new view', async () => {
  const ctx = { course, busy: false, update: vi.fn().mockResolvedValue(true) };
  const ui = render(<Pipeline ctx={ctx} />);
  click('Add opportunity');
  change('label', 'Acme');
  change('problem', 'Unknown source');
  change('action', 'Test');
  ui.rerender(<Pipeline ctx={{ ...ctx, busy: true }} />);
  expect(screen.getByDisplayValue('Acme')).toBeDisabled();
  ui.rerender(<Pipeline ctx={ctx} />);
  click('Save privately');
  await screen.findByText(/Acme saved/);
  click('Offer tests · 0');
  expect(screen.queryByText(/Acme saved/)).toBeNull();
});
it('keeps completed clients in accepted offers without reminders or open estimates', () => {
  const done = row({ stage: 'Completed', response: 'Accepted', action: '', date: '' });
  expect(dueForMe({ ...course, entries: [done] }, day)).toEqual([]);
  mount([done]);
  expect(screen.getByText('$0.00 estimated')).toBeVisible();
  click('Clients · 1');
  expect(screen.getByText('Test school')).toBeVisible();
  click('Offer tests · 1');
  expect(screen.getByText('1 accepted')).toBeVisible();
});
it('shows only my assigned actions on the dashboard and opens the corresponding workspace', () => {
  const team = row({ label: 'Shared trial', date: plus(day, -1) }, 'team');
  const entries = [
    team,
    row({ date: plus(day, 1) }),
    row({ lead: 'B' }, 'team'),
    row({ stage: 'Closed', action: '', date: '' }),
  ];
  expect(dueForMe({ ...course, entries }, day).map((x) => x.entry)).toEqual([team]);
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  render(
    <MemoryRouter>
      <Board course={{ ...course, entries }} busy={false} update={vi.fn()} />
    </MemoryRouter>,
  );
  click('Open due actions');
  expect(screen.getByRole('button', { name: 'Bloomwired', pressed: true })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Due · 2', pressed: true })).toBeVisible();
  expect(screen.getByText('Shared trial')).toBeVisible();
  scroll.mockRestore();
});
it('creates private entries by default and never changes workspace while editing', async () => {
  const { update } = mount();
  click('Add opportunity');
  expect(screen.getByRole('button', { name: 'Bloomwired' })).toBeDisabled();
  change('label', 'Academy');
  change('problem', 'Late access');
  change('action', 'Inspect delivery');
  click('Save privately');
  await screen.findByText(/Academy saved/);
  expect(update).toHaveBeenCalledWith({
    action: 'set',
    field: expect.stringMatching(/^opportunity-mine-/),
    revision: 0,
    value: expect.objectContaining({
      amount: null,
      lead: 'A',
      stage: 'Prospect',
      date: day,
      response: 'Untested',
    }),
  });
});
it('keeps saved versions separate, removes closed reminders and credits won work once', async () => {
  const item = row();
  const { update, refresh } = mount([item]);
  click('Edit Test school');
  change('stage', 'Closed');
  change('response', 'Declined');
  click('Save privately');
  await screen.findByText(/Test school saved/);
  expect(update).toHaveBeenCalledWith(
    expect.objectContaining({
      revision: 1,
      value: { ...sample, stage: 'Closed', response: 'Declined', action: '', date: '' },
    }),
  );
  refresh([item]);
  click('Open · 1');
  click('Edit Test school');
  change('stage', 'Won');
  click('Save privately');
  await waitFor(() => expect(update).toHaveBeenCalledTimes(2));
  expect(update).toHaveBeenLastCalledWith(
    expect.objectContaining({ value: { ...sample, stage: 'Won', response: 'Accepted' } }),
  );
});
it('preserves an unsaved edit through a failed save and blocks stale partner overwrites', async () => {
  const item = row({}, 'team');
  const { update, refresh } = mount([item]);
  update.mockResolvedValueOnce(false);
  click('Bloomwired');
  click('Edit Test school');
  change('lead', 'B');
  change('action', 'Ask for timing');
  click('Save to Bloomwired');
  await screen.findByText(/Could not confirm/);
  expect(update).toHaveBeenCalledWith(
    expect.objectContaining({
      field: item.field,
      value: { ...sample, lead: 'B', action: 'Ask for timing' },
    }),
  );
  refresh([{ ...item, revision: 2 }]);
  expect(screen.getByDisplayValue('Ask for timing')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Save to Bloomwired' })).toBeDisabled();
  expect(screen.getByRole('alert')).toHaveTextContent('another device');
});
