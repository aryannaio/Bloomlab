import { fireEvent, render, screen } from '@testing-library/react';
import { it, expect, vi, afterEach } from 'vitest';
import { Bloomi } from './Bloomi';
import { officeCoachMode, reviewOfficeDraft } from '../ai/client';
import { type Course, type Entry, today } from './course';
import { practiceRecord, recommend } from './recommend';
import { resultLine } from './bloomiModel';
vi.mock('../ai/client', () => ({ officeCoachMode: vi.fn(), reviewOfficeDraft: vi.fn() }));
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});
const base: Course = { seat: 'A', members: [], entries: [], start: today() };
const review = (i: number, owner: 'A' | 'B', score = 1, blocked = false): Entry => ({
  field: 'review-' + i,
  owner,
  revision: 1,
  value: { marks: [2, score, 2, 2, 2], blocked, feedback: 'Private feedback' },
});
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const change = (name: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
const show = (entries: Entry[] = []) => {
  const update = vi.fn().mockResolvedValue(true);
  const view = render(
    <div className="career">
      <Bloomi ctx={{ course: { ...base, entries }, busy: false, update }} go={vi.fn()} />
    </div>,
  );
  return { view, update };
};
it('finds repeated gaps in session order per learner, prioritizes safety and clears after a strong review', () => {
  for (const seat of ['A', 'B'] as const) {
    const entries = [review(5, seat), review(8, seat === 'A' ? 'B' : 'A', 2), review(1, seat)];
    const c = { ...base, seat, entries };
    expect(recommend(c)).toMatchObject({
      day: 7,
      why: 'Evidence needs practice in sessions 2 and 6.',
    });
    expect(recommend(c).task).toContain(seat === 'A' ? 'test order' : 'phone screenshots');
    expect(recommend({ ...c, entries: [...entries, review(0, seat, 1, true)] }).why).toMatch(
      /safety/,
    );
    expect(
      practiceRecord({ ...c, entries: [...entries, review(7, seat, 2)] }).repeat,
    ).toBeUndefined();
  }
});
it('shows private scores and never adds them or raw feedback to shared context', () => {
  show([review(0, 'A'), review(1, 'A')]);
  fireEvent.click(screen.getByText('How am I doing?'));
  expect(screen.getAllByRole('meter')).toHaveLength(2);
  click('Preview with context');
  expect((screen.getByLabelText('Message to Bloomi') as HTMLTextAreaElement).value).toContain(
    'Evidence needs practice',
  );
  click('Bloomwired');
  expect(screen.queryByText('How am I doing?')).toBeNull();
  click('Preview with context');
  expect((screen.getByLabelText('Message to Bloomi') as HTMLTextAreaElement).value).not.toMatch(
    /Evidence needs|Private feedback|Practice scores/,
  );
});
it.each(['buyer', 'review'])(
  'requires a preview and consent for %s and preserves the exercise on follow-up',
  async (mode) => {
    vi.mocked(officeCoachMode).mockResolvedValue('Full');
    vi.mocked(reviewOfficeDraft).mockResolvedValue({
      question: 'What can you prove?',
      revision: 'Recheck.',
      test: 'Show evidence.',
      observation: 'Revise the claim.',
    });
    const buyer = mode === 'buyer';
    show();
    click(buyer ? 'Practice a tough client' : 'Review my work');
    change(buyer ? 'Client challenge' : 'Work to review', '2');
    expect(screen.getByRole('button', { name: 'Preview message' })).toBeDisabled();
    change(
      buyer ? 'Your reply' : 'Paste an anonymous excerpt',
      'Check the proof. https://example.org person@example.org',
    );
    vi.stubGlobal('confirm', () => false);
    click('Bloomwired');
    click('Preview message');
    const preview = (screen.getByLabelText('Message to Bloomi') as HTMLTextAreaElement).value;
    expect(preview).toContain(buyer ? 'guarantee 40 orders' : 'Permission to share');
    expect(preview).not.toMatch(/example.org|Private feedback/);
    expect(reviewOfficeDraft).not.toHaveBeenCalled();
    click('Check AI availability');
    fireEvent.click(await screen.findByRole('checkbox'));
    click('Ask Bloomi');
    expect(await screen.findByText(buyer ? 'Client replies' : 'Work review')).toBeVisible();
    expect(reviewOfficeDraft).toHaveBeenCalledWith(buyer ? 'Sales' : 'Portfolio', preview, mode);
    click(buyer ? 'Reply to client' : 'Ask a follow-up');
    expect((screen.getByLabelText('Message to Bloomi') as HTMLTextAreaElement).value).toContain(
      'What can you prove?',
    );
    click('Check AI availability');
    expect(await screen.findByRole('checkbox')).not.toBeChecked();
    expect(reviewOfficeDraft).toHaveBeenCalledTimes(1);
  },
);
it('records measured check-ins including zero without treating missing data as zero', async () => {
  const record: Entry = {
    owner: 'A',
    field: 'bloomi-mine',
    revision: 2,
    value: {
      goal: '',
      action: 'Verify a test',
      date: today(),
      lead: 'A',
      minutes: 15,
      history: [],
    },
  };
  const { view, update } = show([record]);
  click('Check in');
  change(/What happened/, 'Repeated with a second test order');
  change(/Compare results/, 'Errors per test run');
  change('Before', '2');
  expect(screen.getByRole('button', { name: 'Save privately' })).toBeDisabled();
  change('After', '0');
  click('Save privately');
  await screen.findByText('Saved privately.');
  const saved = update.mock.calls[0]![0];
  expect(saved.value.history[0].measurement).toEqual({
    measure: 'Errors per test run',
    before: 2,
    after: 0,
  });
  view.unmount();
  show([{ ...record, value: saved.value }]);
  fireEvent.click(screen.getByText('How am I doing?'));
  expect(screen.getAllByText('Errors per test run · 2 → 0 (2 fewer)')[0]).toBeVisible();
  click('Bloomwired');
  expect(screen.queryByText(/2 fewer/)).toBeNull();
  expect(resultLine({ measure: 'Paid starts', before: 0, after: 0 })).toContain('no change');
});
