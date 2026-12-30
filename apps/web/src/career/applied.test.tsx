import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { FieldLab } from './FieldLab';
import { labs, studySources } from './labs';
import { type Course, type Entry, weeks } from './course';
import { Portfolio } from './Portfolio';
import { Rehearsal } from './Rehearsal';
import { objections } from './objections';
import { recommend } from './recommend';
import { ProjectShelf, Trail } from './Trail';
const course: Course = { seat: 'A', members: [], entries: [], start: '2027-01-04' };
const item = (
  field: string,
  value: Entry['value'],
  owner: Entry['owner'] = 'A',
  revision = 1,
): Entry => ({ owner, field, value, revision });
const ctx = { course, busy: false, update: async () => true };
describe('Applied lessons', () => {
  it('maps every later day to an individual prompt, a decision, a retest and a reading', () => {
    expect(labs.length).toBe(weeks.length - 4);
    expect(new Set(labs.flatMap((l) => l.tasks)).size).toBe(110);
    for (const lab of labs) {
      expect(lab.tasks.length).toBe(5);
      expect(lab.nodes).toHaveLength(3);
      expect(lab.nodes[lab.fault]).toHaveLength(2);
      expect(lab.options[lab.fix]).toBeTruthy();
      expect(lab.test.length).toBeGreaterThan(48);
      expect(lab.variant.length).toBeGreaterThan(35);
      expect(studySources[lab.source]?.url).toMatch(/^https:/);
    }
  });
  it('lets both partners locate and repair every fault and save only their own choices', () => {
    const update = vi.fn(async () => true);
    for (const seat of ['A', 'B'] as const)
      for (const [k, l] of labs.entries()) {
        const view = render(
          <FieldLab week={k + 4} day={4} ctx={{ ...ctx, update, course: { ...course, seat } }} />,
        );
        const records = view.container.querySelectorAll('.cs-trace button');
        fireEvent.click(records[(l.fault + 1) % 3]!);
        expect(screen.getByText('Look again.')).toBeInTheDocument();
        fireEvent.click(records[l.fault]!);
        fireEvent.click(screen.getByLabelText(l.options[(l.fix + 1) % 3]!));
        expect(screen.getByText('That leaves the issue open.')).toBeInTheDocument();
        fireEvent.click(screen.getByLabelText(l.options[l.fix]!));
        expect(screen.getByText(l.test)).toBeInTheDocument();
        fireEvent.click(screen.getByText('Save my decision'));
        expect(update).toHaveBeenLastCalledWith({
          action: 'set',
          field: 'lab-' + (k + 4),
          revision: 0,
          value: { pick: l.fault, repair: l.fix },
        });
        view.unmount();
      }
  }, 30000);
  it('maps each week, including the final one, and exposes all 35 project routes', () => {
    const go = vi.fn();
    const view = render(
      <MemoryRouter>
        <Trail course={course} go={go} />
        <ProjectShelf />
      </MemoryRouter>,
    );
    expect(view.container.querySelectorAll('a[href^="/projects/"]')).toHaveLength(35);
    fireEvent.click(screen.getByRole('button', { name: /Week 26 ·/ }));
    expect(go).toHaveBeenCalledWith(175);
  });
  it('prioritizes safety, then failed cases, then a weak review without using a partner’s rating', () => {
    const blocked = item('review-1', { blocked: true, marks: [2, 2, 2, 2, 2] });
    const weak = item('review-5', { blocked: false, marks: [2, 0, 1, 1, 2] });
    const missed = item('lab-9', { pick: 1, repair: -1 });
    expect(recommend({ ...course, entries: [weak, missed, blocked] }).day).toBe(1);
    expect(recommend({ ...course, entries: [weak, missed] }).day).toBe(63);
    expect(recommend({ ...course, entries: [weak] }).day).toBe(7);
    expect(recommend({ ...course, seat: 'B', entries: [blocked] }).day).toBe(0);
  });
  it('rehearses each objection with a second question, written answer and a private save', () => {
    const update = vi.fn(async () => true);
    render(<Rehearsal ctx={{ ...ctx, update }} />);
    for (const [index, scene] of objections.entries()) {
      fireEvent.change(screen.getByLabelText('Buyer objection'), {
        target: { value: String(index) },
      });
      fireEvent.click(screen.getByText(scene.moves[(scene.best + 1) % 3]!));
      expect(screen.queryByText(scene.push)).toBeNull();
      fireEvent.click(screen.getByText(scene.moves[scene.best]!));
      expect(screen.getByText(scene.push)).toBeInTheDocument();
    }
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Who can approve this?' } });
    fireEvent.click(screen.getByText('Save private reply'));
    expect(update).toHaveBeenCalledWith({
      action: 'set',
      field: 'rehearsal-7',
      revision: 0,
      value: 'Who can approve this?',
    });
  });
  it('requires a deliberate review before export and never includes notes or private income', () => {
    const entries = [
      item('sample-0', {
        parts: ['A learner', 'My work', 'Our team', 'Two tests', 'No live release'],
      }),
      item('income-0-0', 741),
      item('note-0', 'Keep out'),
    ];
    render(<Portfolio initial={0} ctx={{ ...ctx, course: { ...course, entries } }} />);
    expect(screen.queryByText('Download sample')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox'));
    const url = decodeURIComponent(screen.getByText('Download sample').getAttribute('href')!);
    expect(url).toContain('Training simulation');
    expect(url).toContain('My work');
    expect(url).not.toMatch(/Keep out|741/);
  });
  it('keeps the local sample draft after a competing device saves, and blocks overwrite', () => {
    const page = (revision: number) => (
      <Portfolio
        initial={0}
        ctx={{
          ...ctx,
          course: {
            ...course,
            entries: [item('sample-0', { parts: ['Prior', '', '', '', ''] }, 'A', revision)],
          },
        }}
      />
    );
    const v = render(page(1));
    fireEvent.change(screen.getByDisplayValue('Prior'), { target: { value: 'Unsaved evidence' } });
    v.rerender(page(2));
    expect(screen.getByDisplayValue('Unsaved evidence')).toBeInTheDocument();
    expect(screen.queryByText('Save private draft')).toBeNull();
    expect(screen.getByRole('alert')).toHaveTextContent('Another device');
  });
});
