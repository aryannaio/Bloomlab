import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { weeks } from './course';
import { samples, roleExamples, readings } from './workSamples';
import { WeekBrief } from './WeekBrief';

describe('weekly portfolio work', () => {
  it('pairs every week with a specific test, role example, two different jobs and a check', () => {
    expect(samples).toHaveLength(weeks.length);
    expect(new Set(samples.map((s) => s.scenario)).size).toBe(26);
    for (const [week, s] of samples.entries()) {
      expect(roleExamples[s.role]?.url).toMatch(/^https:\/\//);
      expect(s.creative).not.toBe(s.systems);
      for (const instruction of [s.creative, s.systems, s.scenario, s.check])
        expect(instruction.length).toBeGreaterThan(50);
      expect(s.question.endsWith('?')).toBe(true);
      expect((readings[week + 1] ?? weeks[week]!.resource)[3]).toMatch(/^https:\/\//);
    }
  });
  it('leads with the learner’s own work and lets either partner cross-train', () => {
    const { rerender } = render(<WeekBrief seat="B" week={0} day={0} />);
    const first = samples[0]!;
    expect(screen.getByText(first.creative)).toBeInTheDocument();
    expect(screen.queryByText(first.systems)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'See partner brief', hidden: true }));
    expect(screen.getByText(first.systems)).toBeInTheDocument();
    rerender(<WeekBrief key="other" seat="A" week={0} day={4} />);
    expect(screen.getByText(first.systems)).toBeInTheDocument();
    expect(screen.queryByText(first.creative)).toBeNull();
    expect(screen.getByText(/Present it in 90 seconds/)).toBeInTheDocument();
  });
});
