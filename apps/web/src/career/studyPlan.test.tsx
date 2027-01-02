import { render, fireEvent, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  studyPlan,
  studyDays,
  sessionNumber,
  weeks,
  today,
  type Course,
  type Entry,
} from './course';
import { Board } from './Board';
import { Sales } from './Review';
const row = (owner: Entry['owner'], field: string, value: Entry['value'] = true): Entry => ({
  owner,
  field,
  value,
  revision: 1,
});
const course: Course = {
  start: '2020-01-06',
  seat: 'A',
  members: [
    { seat: 'A', name: 'Morgan', attempts: [], units: [] },
    { seat: 'B', name: 'Sky', attempts: [], units: [] },
  ],
  entries: [row('A', 'diagnostic-0', { date: today(), picks: [0, 0, 0, 0, 0] })],
};
const ctx = { course, update: async () => true, busy: false };
afterEach(() => vi.restoreAllMocks());
describe('personal session navigation', () => {
  it('handles out-of-order progress and shared work without holding up either learner', () => {
    const entries = [
      row('A', 'task-0'),
      row('A', 'task-2'),
      row('team', 'joint-2'),
      row('B', 'task-1'),
      row('A', 'task-1', false),
    ];
    expect(studyPlan({ ...course, entries })).toEqual({ next: 1, shared: [0] });
    expect(studyPlan({ ...course, seat: 'B', entries })).toEqual({ next: 0, shared: [1] });
  });
  it('skips weekends and returns to unfinished shared work before finishing', () => {
    const entries = studyDays.flatMap((i) => [row('A', 'task-' + i), row('team', 'joint-' + i)]);
    expect(studyDays.map(sessionNumber)).toEqual(Array.from({ length: 130 }, (_, i) => i + 1));
    expect(studyPlan({ ...course, entries: entries.slice(0, 10) }).next).toBe(7);
    expect(studyPlan({ ...course, entries: entries.slice(0, -1) }).next).toBe(179);
    expect(studyPlan({ ...course, entries }).next).toBeUndefined();
  });
  it('resumes from saved work after a late start, retains the day during sync and protects notes', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const input = { ...course, entries: [...course.entries, row('A', 'task-0')] };
    const page = (c: Course) => (
      <MemoryRouter>
        <section className="career">
          <Board {...ctx} course={c} />
        </section>
      </MemoryRouter>
    );
    const view = render(page(input));
    fireEvent.click(screen.getByRole('button', { name: 'Day plan' }));
    expect(screen.getByRole('heading', { name: weeks[0]!.days[1]![0] })).toBeInTheDocument();
    expect(screen.getByText('Shared steps left · 1')).toBeInTheDocument();
    expect(document.querySelectorAll('#cs-study')).toHaveLength(1);
    expect(document.getElementById('cs-study')).toHaveClass('cs-tutorial');
    view.rerender(
      page({ ...input, entries: [...input.entries, row('team', 'joint-0'), row('A', 'task-1')] }),
    );
    expect(screen.getByText('Shared step left')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Private evidence and next step'), {
      target: { value: 'Keep this note' },
    });
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    fireEvent.click(screen.getByRole('button', { name: 'Resume Session 3' }));
    expect(confirm).toHaveBeenCalled();
    expect(screen.getByDisplayValue('Keep this note')).toBeInTheDocument();
  });
  it('keeps the diagnosis and a personal safety correction visible for returning learners', () => {
    const current = {
      ...course,
      entries: [
        ...course.entries,
        row('A', 'task-0'),
        row('A', 'review-1', { blocked: true, marks: [2, 2, 2, 2, 2] }),
      ],
    };
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(
      <MemoryRouter>
        <Board {...ctx} course={current} />
      </MemoryRouter>,
    );
    expect(screen.getByText(/Your review flagged a safety issue/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Day plan' }));
    expect(screen.getByText(/Correct the safety issue/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Practice' }));
    expect(screen.getByRole('button', { name: 'Diagnostic' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Continue to Session 2' })).toBeInTheDocument();
  });
});
describe('pricing practice', () => {
  it('accounts for both people, limits scope and handles empty or zero inputs without saving', () => {
    const update = vi.fn();
    render(<Sales ctx={{ ...ctx, update }} />);
    expect(screen.getByText('$87.50/hr')).toBeInTheDocument();
    expect(screen.getByText('$70.00/hr')).toBeInTheDocument();
    expect(screen.getByText('50% deposit')).toBeInTheDocument();
    expect(screen.getByText('$175.00')).toBeInTheDocument();
    expect(screen.getByText(/revision takes you over/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Systems hours'), { target: { value: '' } });
    expect(screen.getByText(/Fill in all/)).toBeInTheDocument();
    for (const label of ['Systems hours', 'Creative hours'])
      fireEvent.change(screen.getByLabelText(label), { target: { value: '0' } });
    expect(screen.queryByText(/Infinity|NaN/)).toBeNull();
    fireEvent.change(screen.getByLabelText('Systems hours'), { target: { value: '20' } });
    fireEvent.change(screen.getByLabelText('Example project'), { target: { value: 'group' } });
    expect(screen.getByText('$200.00/hr')).toBeInTheDocument();
    expect(screen.getByText('$2,000.00')).toBeInTheDocument();
    expect(update).not.toHaveBeenCalled();
  });
});
