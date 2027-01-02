import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { Board } from './Board';
import { GapLab } from './GapLab';
import { gapCases, checkGap } from './gapCases';
import { type Context, type Course, type Entry, today } from './course';

const course: Course = {
  seat: 'A',
  start: today(),
  entries: [],
  members: [
    { seat: 'A', name: 'Robin', units: [], attempts: [] },
    { seat: 'B', name: 'Alex', units: [], attempts: [] },
  ],
};
const brief = 'Six paid buyers lack access. Verify the installment rule in a copy.';
const answer = { stage: 2, affected: 6, fix: 1, brief };
const saved: Entry = { owner: 'A', field: 'gap-access', value: answer, revision: 1 };
function context(seat: Course['seat'] = 'A', entries: Entry[] = []): Context {
  return {
    course: { ...course, seat, entries },
    busy: false,
    update: vi.fn().mockResolvedValue(true),
  };
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
function fill(stage: number, affected: number, fix: number) {
  fireEvent.change(screen.getByLabelText(/confirmed issue/), { target: { value: String(stage) } });
  fireEvent.change(screen.getByLabelText(/How many people/), {
    target: { value: String(affected) },
  });
  fireEvent.click(screen.getAllByRole('radio')[fix]!);
  fireEvent.change(screen.getByLabelText(/two sentences/), { target: { value: brief } });
  click('Check diagnosis');
}
afterEach(() => vi.restoreAllMocks());

it('opens the design case for seat B from Skills lab and returns to the existing cases', () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  render(
    <MemoryRouter>
      <Board {...context('B', [saved])} />
    </MemoryRouter>,
  );
  click('Practice');
  click('Skills lab');
  click('Open gap analysis');
  expect(screen.getByText('Do we need a new campaign?')).toBeVisible();
  click('Course access');
  expect(screen.queryByText(brief)).toBeNull();
  click('Back to skills lab');
  expect(screen.getByLabelText('Find a case')).toBeVisible();
});

it.each([
  [0, 2, 48 - 42, 1],
  [1, 1, 96 - 72, 0],
  [2, 3, 36 - 6 - 25, 2],
])(
  'checks the promised outcome for case %i and rejects every other step or action',
  (i, stage, affected, fix) => {
    const c = gapCases[i]!;
    for (let s = 0; s < c.stages.length; s++)
      for (let f = 0; f < c.options.length; f++) {
        const result = checkGap(c, { stage: s, affected, fix: f, brief });
        if (s === stage && f === fix) expect(result).toBeNull();
        else expect(result).toBeTruthy();
      }
    expect(checkGap(c, { stage, affected: affected + 1, fix, brief })).toBeTruthy();
  },
);

it('lets learners inspect records independently, revise a mistake and save only on request', async () => {
  const ctx = context();
  render(<GapLab ctx={ctx} close={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: /Got access/ }));
  expect(screen.getByText(/enrollment log/)).toBeVisible();
  fill(2, 6, 0);
  expect(screen.getByRole('alert')).toHaveTextContent('second message');
  fill(2, 6, 1);
  expect(screen.getByText('Diagnosis checked')).toBeVisible();
  expect(screen.getByText(/Only the step/)).toBeVisible();
  expect(ctx.update).not.toHaveBeenCalled();
  click('Revise answer');
  expect(screen.getByDisplayValue(brief)).toBeVisible();
  click('Check diagnosis');
  click('Save privately');
  await waitFor(() =>
    expect(ctx.update).toHaveBeenCalledWith({
      action: 'set',
      field: 'gap-access',
      revision: 0,
      value: answer,
    }),
  );
  expect(ctx.update).toHaveBeenCalledTimes(1);
});

it('preserves a draft on a failed save and guards against overwriting a newer answer', async () => {
  const ctx = context();
  vi.mocked(ctx.update).mockResolvedValue(false);
  const view = render(<GapLab ctx={ctx} close={vi.fn()} />);
  fill(2, 6, 1);
  click('Save privately');
  await waitFor(() => expect(screen.getByText('Save privately')).toBeEnabled());
  view.rerender(
    <GapLab ctx={{ ...ctx, course: { ...course, entries: [saved] } }} close={vi.fn()} />,
  );
  expect(screen.getByText('Save privately')).toBeDisabled();
  expect(screen.getByText(brief)).toBeVisible();
  click('Reload saved answer');
  expect(screen.getByText('Saved privately')).toBeVisible();
  click('Try again');
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  click('Lead follow-up');
  expect(confirm).toHaveBeenCalledOnce();
  expect(screen.getByText('Where did the new students go?')).toBeVisible();
  click('Cancel');
  expect(screen.getByText('Saved privately')).toBeVisible();
});
