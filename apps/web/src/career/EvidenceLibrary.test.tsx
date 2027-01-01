import { fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import { Portfolio } from './Portfolio';
import { blankEvidence, formats, outline, records } from './evidenceModel';
import { today, type Course, type Entry } from './course';

const example = {
  ...blankEvidence(),
  title: 'Class access',
  goal: 'Open enrollment',
  problem: 'Late links',
  work: 'I tested checkout.',
  credits: 'My partner wrote the emails.',
  test: 'One receipt arrived.',
  result: 'Eight orders',
  source: 'Private file label',
  service: 'Registration review',
};
const field = 'evidence-' + crypto.randomUUID();
const item = (revision = 1, owner: Entry['owner'] = 'A'): Entry => ({
  field,
  value: example,
  revision,
  owner,
});
const course: Course = { seat: 'A', members: [], start: today(), entries: [] };
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const change = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const preview = () => within(screen.getByLabelText('Draft preview'));
function mount(entries: Entry[] = []) {
  const update = vi.fn().mockResolvedValue(true);
  const ui = (entries: Entry[]) => (
    <div className="career">
      <Portfolio initial={0} ctx={{ course: { ...course, entries }, busy: false, update }} />
    </div>
  );
  const view = render(ui(entries));
  click('Evidence library');
  return { update, refresh: (data: Entry[]) => view.rerender(ui(data)) };
}
function openReview() {
  click('Open project · Class access');
  click('4 · Review drafts');
  expect(screen.getByRole('heading', { level: 2, name: 'Class access' })).toBeVisible();
}
it('limits the shelf to private projects and searches problems and services', () => {
  const other = { ...item(1, 'B'), field: 'evidence-' + crypto.randomUUID() };
  const entries = [
    other,
    item(),
    item(1, 'team'),
    { ...item(), field: 'sample-0', value: { parts: ['Training only', '', '', '', ''] } },
  ];
  expect(records({ ...course, entries })).toHaveLength(1);
  mount(entries);
  const search = screen.getByRole('searchbox');
  fireEvent.change(search, { target: { value: 'unknown' } });
  expect(screen.queryByText('Class access')).toBeNull();
  fireEvent.change(search, { target: { value: 'REGISTRATION' } });
  expect(screen.getByText('Class access')).toBeVisible();
});
it('prepares five distinct drafts with attribution and excludes source notes and unchecked figures', () => {
  const versions = formats.map((format) => {
    const parts = JSON.stringify(outline(example, format, true));
    expect(parts).toContain(example.work);
    expect(parts).toContain(example.credits);
    expect(parts).toContain(example.result);
    expect(parts).not.toContain(example.source);
    expect(JSON.stringify(outline(example, format, false))).not.toContain(example.result);
    expect(JSON.stringify(outline({ ...example, source: ' ' }, format, true))).not.toContain(
      example.result,
    );
    return parts;
  });
  expect(new Set(versions).size).toBe(5);
});
it('requires approval again when including a result, changing format or syncing another revision', () => {
  const { refresh } = mount([item()]);
  openReview();
  const approve = () => fireEvent.click(screen.getByLabelText(/I checked the wording/));
  const include = () => fireEvent.click(screen.getByLabelText(/I checked this against/));
  const href = () => decodeURIComponent(screen.getByText('Download draft').getAttribute('href')!);
  expect(screen.queryByRole('link')).toBeNull();
  approve();
  expect(href()).not.toContain(example.result);
  include();
  expect(screen.queryByText('Download draft')).toBeNull();
  expect(preview().getByText(example.result)).toBeVisible();
  approve();
  expect(href()).toContain(example.result);
  expect(href()).not.toContain(example.source);
  click('Carousel');
  expect(screen.queryByText('Download draft')).toBeNull();
  expect(preview().queryByText(example.result)).toBeNull();
  include();
  approve();
  refresh([item(2)]);
  expect(screen.queryByText('Download draft')).toBeNull();
  expect(preview().queryByText(example.result)).toBeNull();
});
it('retains notes across steps, allows partial private saves and blocks stale writes', async () => {
  const { update, refresh } = mount([item()]);
  click('Open project · Class access');
  change('Business goal', 'Local edit');
  click('Next · Decisions →');
  expect(screen.getByRole('button', { name: '2 · Decisions' })).toHaveFocus();
  change('Customer journey', 'Register\nConfirm');
  expect(screen.getByText('Register')).toBeVisible();
  click('4 · Review drafts');
  expect(screen.queryByLabelText(/I checked the wording/)).toBeNull();
  update.mockResolvedValueOnce(false);
  click('Save privately');
  await screen.findByText(/Save not confirmed/);
  click('1 · Project');
  expect(screen.getByDisplayValue('Local edit')).toBeVisible();
  refresh([item(2)]);
  expect(screen.getByRole('alert')).toHaveTextContent('changed on another device');
  expect(screen.getByText('Save privately')).toBeDisabled();
});
it('starts with only the selected completed problem and never saves back to the pipeline', async () => {
  const done: Entry = {
    owner: 'team',
    field: 'opportunity-team-' + crypto.randomUUID(),
    revision: 1,
    value: {
      label: 'Private alias',
      problem: 'Trial signup',
      date: '',
      action: '',
      response: 'Accepted',
      lead: 'B',
      stage: 'Completed',
      amount: 899,
      offer: 'Booking flow',
      note: 'Buyer feedback',
    },
  };
  const { update } = mount([done]);
  fireEvent.click(screen.getByText(/Start from a completed project/));
  click('Use problem');
  expect(screen.getByDisplayValue('Trial signup')).toBeVisible();
  expect(screen.getByText('Save privately')).toBeDisabled();
  change('Project title', 'Mobile booking');
  click('Save privately');
  await waitFor(() =>
    expect(update).toHaveBeenCalledWith({
      action: 'set',
      field: expect.stringMatching(/^evidence-/),
      value: { ...blankEvidence(), title: 'Mobile booking', problem: 'Trial signup' },
      revision: 0,
    }),
  );
});
