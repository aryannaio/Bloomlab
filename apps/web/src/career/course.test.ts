import { describe, it, expect } from 'vitest';
import { content } from '../content/bundle';
import { weeks, done, total, plus, monthOf, type Course } from './course';
describe('Career Studio', () => {
  it('keeps all 130 sessions linked to real Bloomlab content', () => {
    expect(weeks).toHaveLength(26);
    const days = weeks.flatMap((w) => w.days);
    expect(days).toHaveLength(130);
    for (const w of weeks) {
      expect(content.learning_units.some((u) => u.id === w.id)).toBe(true);
      expect(content.exercises.some((e) => e.id === w.exercise)).toBe(true);
      expect(w.days).toHaveLength(5);
      expect(w.resource[3]).toMatch(/^https:\/\//);
    }
    for (let k = 0; k < 4; k++) expect(new Set(days.map((day) => day[k])).size).toBe(130);
    expect(monthOf(25)).toBe(5);
    expect(plus('2027-01-04', 181)).toBe('2027-07-04');
  });
  it('does not give one learner credit for the other person’s work', () => {
    const course: Course = {
      members: [],
      seat: 'A',
      start: '2027-01-04',
      entries: [
        { owner: 'A', field: 'task-0', revision: 1, value: true },
        { owner: 'team', field: 'joint-0', revision: 1, value: true },
      ],
    };
    expect(done(course, 'A', 0)).toBe(true);
    expect(total(course, 'B')).toBe(0);
    expect(total(course, 'A')).toBe(1);
    expect(total(course, 'A', 1)).toBe(0);
  });
});
