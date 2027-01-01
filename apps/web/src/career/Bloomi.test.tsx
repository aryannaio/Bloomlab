import { render, screen, fireEvent } from '@testing-library/react';
import { it, expect, vi, afterEach } from 'vitest';
import { Bloomi } from './Bloomi';
import { Board } from './Board';
import { coaching, journal } from './bloomiModel';
import { today, type Course } from './course';
import { officeCoachMode, reviewOfficeDraft } from '../ai/client';
vi.mock('../ai/client', () => ({ officeCoachMode: vi.fn(), reviewOfficeDraft: vi.fn() }));
const base: Course = { seat: 'A', members: [], entries: [], start: '2026-12-28' };
const value = {
  goal: 'Private goal',
  action: 'Compare the links',
  date: today(),
  minutes: 15,
  lead: 'A',
  history: [],
};
function show(course: Course = base) {
  const update = vi.fn().mockResolvedValue(true);
  const go = vi.fn();
  const view = render(<Bloomi ctx={{ course, busy: false, update }} go={go} />);
  return { view, go, update };
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});
it('opens the right check-in from the dashboard and hides assignments owned by a partner', () => {
  vi.stubGlobal('scrollTo', vi.fn());
  const course: Course = {
    ...base,
    entries: [
      { owner: 'team', field: 'bloomi-team', revision: 1, value },
      { owner: 'A', field: 'bloomi-mine', revision: 1, value },
    ],
  };
  const ctx = { busy: false, update: vi.fn() };
  const view = render(<Board course={course} {...ctx} />);
  click('Review Bloomwired plan');
  expect(screen.getByText('Shared with both partners')).toBeVisible();
  click('Dashboard');
  click('Review my commitment');
  expect(screen.getByText('Your private notebook')).toBeVisible();
  click('Dashboard');
  view.rerender(<Board {...ctx} course={{ ...course, seat: 'B' }} />);
  expect(screen.queryByText('Review Bloomwired plan')).toBeNull();
});
it('keeps this week’s activity distinct from other weeks and gives new leads a starting point', () => {
  const course: Course = {
    ...base,
    start: today(),
    entries: [
      { owner: 'team', revision: 1, field: 'activity-0-0', value: 3 },
      { owner: 'team', revision: 1, field: 'activity-1-0', value: 9 },
    ],
  };
  const topics = coaching(course, false, journal(course, false).plan);
  expect(topics['Weekly review'].why).toContain('3 approaches');
  expect(topics['Win work'].action).not.toContain('Review previous replies');
});
it('brings back a due commitment and never includes the private goal in shared coaching', () => {
  const course: Course = {
    ...base,
    entries: [{ owner: 'A', revision: 1, field: 'bloomi-mine', value }],
  };
  show(course);
  expect(screen.getByText('Check in today')).toBeVisible();
  click('Bloomwired');
  expect(screen.queryByText(/Private goal/)).toBeNull();
  click('Preview with context');
  expect((screen.getByLabelText('Message to Bloomi') as HTMLTextAreaElement).value).not.toContain(
    'Private goal',
  );
  expect(officeCoachMode).not.toHaveBeenCalled();
  expect(reviewOfficeDraft).not.toHaveBeenCalled();
});
it('keeps a dated takeaway, handles concurrent edits and saves to the intended workspace', async () => {
  const source: Course = {
    ...base,
    entries: [{ owner: 'A', revision: 3, field: 'bloomi-mine', value }],
  };
  const { view, update, go } = show(source);
  click('Check in');
  fireEvent.change(screen.getByLabelText(/What happened/), { target: { value: 'Test passed' } });
  view.rerender(
    <Bloomi
      ctx={{
        course: { ...base, entries: [{ owner: 'A', revision: 4, field: 'bloomi-mine', value }] },
        busy: false,
        update,
      }}
      go={go}
    />,
  );
  expect(screen.getByRole('button', { name: 'Save privately' })).toBeDisabled();
  click('Cancel edit');
  click('Check in');
  fireEvent.change(screen.getByLabelText(/What happened/), { target: { value: 'Test passed' } });
  click('Save privately');
  expect(await screen.findByText('Saved privately.')).toBeVisible();
  expect(update).toHaveBeenCalledWith(
    expect.objectContaining({
      field: 'bloomi-mine',
      revision: 4,
      value: expect.objectContaining({
        action: '',
        history: [{ date: today(), action: value.action, lead: 'A', outcome: 'Test passed' }],
      }),
    }),
  );
  click('Bloomwired');
  click('Set a commitment');
  fireEvent.change(screen.getByLabelText('Next commitment'), { target: { value: 'Review scope' } });
  click('Save for both partners');
  expect(await screen.findByText('Saved for both partners.')).toBeVisible();
  expect(update.mock.calls.at(-1)?.[0].field).toBe('bloomi-team');
});
it('requires fresh consent for edited text and each follow-up', async () => {
  vi.mocked(officeCoachMode).mockResolvedValue('Full');
  vi.mocked(reviewOfficeDraft).mockResolvedValue({
    question: 'Which record?',
    revision: 'Check the log.',
    observation: 'No test yet.',
    test: 'An order.',
  });
  show();
  click('Start blank');
  const text = screen.getByLabelText('Message to Bloomi');
  fireEvent.change(text, { target: { value: 'First' } });
  click('Pricing');
  expect(screen.getByText(/still discussing/)).toBeVisible();
  expect(text).toHaveValue('First');
  click('Check AI availability');
  const consent = await screen.findByRole('checkbox');
  fireEvent.click(consent);
  fireEvent.change(text, { target: { value: 'Approved version' } });
  expect(consent).not.toBeChecked();
  fireEvent.click(consent);
  click('Ask Bloomi');
  expect(await screen.findByText(/Which record/)).toBeVisible();
  expect(reviewOfficeDraft).toHaveBeenCalledWith('Delivery', 'Approved version', true);
  click('Ask a follow-up');
  expect((screen.getByLabelText('Message to Bloomi') as HTMLTextAreaElement).value).toContain(
    'Which record?',
  );
  click('Check AI availability');
  expect(await screen.findByRole('checkbox')).not.toBeChecked();
  expect(reviewOfficeDraft).toHaveBeenCalledTimes(1);
});
it('offers personalized sales practice and does not carry a private plan across seats', () => {
  const b: Course = {
    ...base,
    seat: 'B',
    entries: [{ field: 'bloomi-mine', owner: 'A', revision: 1, value }],
  };
  expect(journal(b, false).plan.action).toBe('');
  expect(coaching(b, false, journal(b, false).plan)['Win work'].action).not.toBe(
    coaching(base, false, journal(base, false).plan)['Win work'].action,
  );
  const { go } = show(b);
  click('Pricing');
  click('Try pricing planner');
  expect(go).toHaveBeenCalledWith('pricing', undefined, false);
});
it('keeps local coaching available when AI is off', async () => {
  vi.mocked(officeCoachMode).mockResolvedValue('Off');
  show();
  click('Preview with context');
  click('Check AI availability');
  expect(await screen.findByText(/AI Coaching is Off/)).toBeVisible();
  expect(screen.getByText(/still work without credits/)).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Ask Bloomi' })).toBeNull();
  expect(screen.getByText('Break it down')).toBeVisible();
});
