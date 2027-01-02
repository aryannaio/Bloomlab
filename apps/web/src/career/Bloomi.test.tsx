import { render, screen, fireEvent, within } from '@testing-library/react';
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
  fireEvent.click(
    within(screen.getByRole('group', { name: 'Career Studio areas' })).getByRole('button', {
      name: 'Today',
    }),
  );
  expect(screen.getByRole('button', { name: 'Dashboard' })).toHaveAttribute('aria-pressed', 'true');
  click('Review my commitment');
  expect(screen.getByText('Your private notebook')).toBeVisible();
  fireEvent.click(
    within(screen.getByRole('group', { name: 'Career Studio areas' })).getByRole('button', {
      name: 'Today',
    }),
  );
  expect(screen.getByRole('button', { name: 'Dashboard' })).toHaveAttribute('aria-pressed', 'true');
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
it('shows the decision first and lets the learner open the math, example and practice', async () => {
  vi.mocked(officeCoachMode).mockResolvedValue('Full');
  vi.mocked(reviewOfficeDraft).mockResolvedValue({
    observation:
      'Decline as scoped.\nYou (60%) · $660.00 ÷ 20 h = $33.00/h, below target.\nMinimum fee $800.00 for these hours.',
    question: 'Which revision is included?',
    revision: 'We test the page.',
    test: 'Draft a reply.',
  });
  show();
  click('Pricing');
  click('Start blank');
  fireEvent.change(screen.getByLabelText('Message to Bloomi'), {
    target: { value: 'Check this offer' },
  });
  click('Check AI availability');
  fireEvent.click(await screen.findByRole('checkbox'));
  click('Ask Bloomi');
  expect(await screen.findByText(/Decline as scoped/)).toBeVisible();
  const chat = screen.getByRole('region', { name: 'Optional AI conversation' });
  const word = within(chat).getByRole('button', { name: 'revision' });
  fireEvent.focus(word);
  expect(screen.getByRole('tooltip')).toHaveTextContent('A change');
  fireEvent.blur(word);
  expect(screen.queryByRole('tooltip')).toBeNull();
  for (const [label, match] of [
    ['Show the math', /below target/],
    ['See an example', /We test the page/],
    ['Try it yourself', /Draft a reply/],
  ] as const) {
    expect(screen.getByText(match)).not.toBeVisible();
    fireEvent.click(screen.getByText(label));
    expect(screen.getByText(match)).toBeVisible();
  }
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

it('previews personal context, practice scores and earlier outcomes without exposing them in shared mode', () => {
  const course: Course = {
    ...base,
    entries: [
      {
        owner: 'A',
        field: 'diagnostic-0',
        revision: 1,
        value: { picks: [0, 1, 2, 0, 1], date: today() },
      },
      {
        owner: 'A',
        field: 'bloomi-mine',
        revision: 1,
        value: {
          ...value,
          skills: 'Checkout tests',
          decisions: 'No rushed jobs',
          history: [{ action: 'Draft', date: today(), outcome: 'Scope unclear', lead: 'A' }],
        },
      },
      {
        owner: 'team',
        field: 'bloomi-team',
        revision: 1,
        value: { ...value, goal: 'Studio work', skills: 'Launch reviews' },
      },
    ],
  };
  show(course);
  click('Preview with context');
  const preview = () => (screen.getByLabelText('Message to Bloomi') as HTMLTextAreaElement).value;
  for (const label of [
    'Checkout tests',
    'No rushed jobs',
    'Scope unclear',
    'Practice scores',
    'Private goal',
  ])
    expect(preview()).toContain(label);
  click('Bloomwired');
  click('Preview with context');
  expect(preview()).toContain('Launch reviews');
  expect(preview()).not.toMatch(
    /Checkout tests|No rushed jobs|Scope unclear|Practice scores|Private goal/,
  );
  expect(reviewOfficeDraft).not.toHaveBeenCalled();
});
it('copies a long assignment to an editable dated draft and saves context only after confirmation', async () => {
  const test =
    'Write a scope line. ' +
    'Check the deliverables, the change limit and the owner. '.repeat(3).trim();
  vi.mocked(officeCoachMode).mockResolvedValue('Full');
  vi.mocked(reviewOfficeDraft).mockResolvedValue({
    observation: 'Unbounded scope',
    question: 'Who approves?',
    revision: 'Clarify.',
    test,
  });
  const { update } = show();
  click('Offer');
  click('Preview with context');
  click('Check AI availability');
  fireEvent.click(await screen.findByRole('checkbox'));
  click('Ask Bloomi');
  fireEvent.click(await screen.findByRole('button', { name: 'Plan this assignment' }));
  expect(screen.getByLabelText('Next commitment')).toHaveValue(test);
  expect(update).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText('Skills and strengths'), {
    target: { value: 'Page design' },
  });
  fireEvent.change(screen.getByLabelText('Decisions to remember'), {
    target: { value: 'No unlimited changes' },
  });
  click('Save privately');
  expect(await screen.findByText('Saved privately.')).toBeVisible();
  expect(update.mock.calls[0]?.[0]).toMatchObject({
    field: 'bloomi-mine',
    value: { skills: 'Page design', decisions: 'No unlimited changes', action: test, lead: 'A' },
  });
});
