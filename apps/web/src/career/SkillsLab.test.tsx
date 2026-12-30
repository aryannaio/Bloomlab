import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it } from 'vitest';
import { getFeatureFlags } from '@bloomlab/shared';
import { App } from '../app/App';
import { content } from '../content/bundle';
import { db } from '../data/db';
import { NORMAL_RUN, loadAttempt, startAttempt } from '../exercise/attempt';
import { gradeAttempt } from '../exercise/finalize';
import { SkillsLab } from './SkillsLab';

const cases = content.exercises.filter((e) => e.case_file);
beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()));
});
it('provides a unique case per missing skill and exactly one passing pair in each', async () => {
  expect(new Set(cases.map((e) => e.skills[0])).size).toBe(45);
  expect(content.coverage.content.flatMap((s) => s.gaps)).toEqual([]);
  for (const e of cases) {
    const attempt = await startAttempt(e, NORMAL_RUN);
    let passes = 0;
    for (const row of e.case_file!.records)
      for (const option of e.decision_options) {
        const response = {
          ...attempt.response,
          choice: option.value,
          prediction: { record: row.value },
          written: {
            owner: 'The result needs checking.',
            builder: 'Check the event and verify the outcome.',
          },
        };
        const grade = gradeAttempt(e, { ...attempt, response });
        if (grade.outcome === 'passed') {
          passes++;
          if (e.written_fields.length)
            expect(
              gradeAttempt(e, { ...attempt, response: { ...response, written: {} } }).outcome,
            ).not.toBe('passed');
        }
      }
    expect(passes, e.id).toBe(1);
  }
}, 30000);

it('saves two choices and presents recoverable feedback in the real runner', async () => {
  const e = cases.find((item) => item.skills.includes('SK-CONNECT-webhook-payloads'))!;
  const mount = () =>
    render(
      <MemoryRouter initialEntries={['/exercise/' + e.id]}>
        <App flags={getFeatureFlags('production')} />
      </MemoryRouter>,
    );
  const page = mount();
  const buttons = await screen.findAllByRole('radio');
  expect(buttons).toHaveLength(6);
  expect(screen.getByRole('button', { name: 'Run it' })).toBeDisabled();
  fireEvent.click(buttons[0]!);
  fireEvent.click(buttons[3]!);
  await waitFor(async () =>
    expect((await loadAttempt(e.id, NORMAL_RUN))?.response).toMatchObject({
      prediction: { record: 'first' },
      choice: 'first',
    }),
  );
  page.unmount();
  mount();
  expect((await screen.findAllByRole('radio'))[0]).toBeChecked();
  fireEvent.click(screen.getByRole('button', { name: 'Run it' }));
  expect(await screen.findByText(/The outbound mapping drops one/)).toBeVisible();
  expect(screen.queryByText(/prediction\.record/)).toBeNull();
});

it('searches cards and cases, resets answers and offers separate draft fieldwork', () => {
  const guides = content.ghl_features;
  expect(guides).toHaveLength(91);
  expect(guides.every((g) => g.review_flow?.length === 3)).toBe(true);
  expect(new Set(guides.map((g) => g.review_question)).size).toBe(91);
  expect(
    guides.every(
      (g) => g.review_question && g.verification_note && g.last_verified === '2026-12-30',
    ),
  ).toBe(true);
  render(
    <MemoryRouter>
      <SkillsLab />
    </MemoryRouter>,
  );
  expect(screen.queryByText(guides[0]!.review_flow![1]!)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Reveal answer' }));
  expect(screen.getByText(guides[0]!.review_flow![1]!)).toBeVisible();
  expect(screen.getByText(guides[0]!.verification_note!)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Next card' }));
  expect(screen.queryByText(guides[0]!.verification_note!)).toBeNull();
  fireEvent.change(screen.getByLabelText('Find a feature'), {
    target: { value: 'Create/Update Opportunity' },
  });
  expect(screen.getByRole('link', { name: /Official guide/ })).toHaveAttribute(
    'href',
    'https://help.gohighlevel.com/support/solutions/articles/155000005062',
  );
  fireEvent.change(screen.getByLabelText('Find a case'), { target: { value: 'webhook' } });
  expect(screen.getByRole('link', { name: /Locate the missing event key/ })).toBeVisible();
  expect(screen.getByRole('link', { name: /Open fieldwork/ })).toHaveAttribute(
    'href',
    '/exercise/EX-FIELDWORK-webhook-draft',
  );
  fireEvent.change(screen.getByLabelText('Find a feature'), { target: { value: 'zeromatches' } });
  fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
  expect(screen.getByRole('button', { name: 'Reveal answer' })).toBeEnabled();
});
