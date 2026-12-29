import { describe, it, expect } from 'vitest';
import { grade, questions, nextRound, attempt } from './assessment';
import { plus, today, type Course } from './course';
import { lessons, references } from './lessons';
describe('Month one instruction', () => {
  it('supplies 20 complete original cases, three options and working source references', () => {
    expect(lessons).toHaveLength(20);
    expect(new Set(lessons.map((l) => l.title)).size).toBe(20);
    expect(new Set(lessons.map((l) => l.challenge)).size).toBe(20);
    for (const lesson of lessons) {
      expect(lesson.refs.length).toBeGreaterThan(0);
      for (const i of lesson.refs) expect(references[i]?.url).toMatch(/^https:\/\//);
      expect(lesson.options).toHaveLength(3);
      expect(lesson.options[lesson.correct]).toBeTruthy();
      for (const t of [
        lesson.teach,
        lesson.example,
        lesson.challenge,
        lesson.key,
        lesson.why,
        lesson.stretch,
        lesson.ai,
      ])
        expect(t.length).toBeGreaterThan(25);
    }
  });
  it('gives both roles parallel assessments and preserves the safety override for a high score', () => {
    for (const round of [0, 1, 2]) {
      expect(questions(round, 'A')[3]).not.toEqual(questions(round, 'B')[3]);
      for (const seat of ['A', 'B'] as const) {
        const items = questions(round, seat);
        expect(items).toHaveLength(5);
        for (const q of items) {
          expect(q.options.length).toBe(3);
          expect([...q.points].sort()).toEqual([0, 1, 2]);
        }
        const best = items.map((q) => q.points.indexOf(2));
        expect(grade(round, seat, best)).toMatchObject({ points: 10, path: 'Stretch' });
        const unsafe = items.findIndex((q) => q.stop >= 0);
        const choices = best.map((p, i) => (i === unsafe ? items[i]!.stop : p));
        expect(grade(round, seat, choices)).toMatchObject({
          points: 8,
          critical: true,
          path: 'Guided',
          weakest: unsafe,
        });
      }
    }
    expect(grade(0, 'A', [1, 1, 2, 1, 2])).toMatchObject({ points: 7, path: 'Targeted' });
  });
  it('selects follow-ups by Manila calendar date and keeps the original score', () => {
    const course: Course = { members: [], seat: 'A', start: '2027-01-04', entries: [] };
    const row = (round: number, days: number) => ({
      field: 'diagnostic-' + round,
      owner: 'A' as const,
      revision: 1,
      value: { date: plus(today(), -days), picks: [0, 2, 1, 1, 2] },
    });
    expect(nextRound(course)).toBe(0);
    expect(nextRound({ ...course, entries: [row(0, 6)] })).toBe(0);
    expect(nextRound({ ...course, entries: [row(0, 7)] })).toBe(1);
    const after = { ...course, entries: [row(0, 30), row(1, 23)] };
    expect(nextRound(after)).toBe(2);
    expect(attempt(after, 0)?.date).toBe(plus(today(), -30));
  });
});
