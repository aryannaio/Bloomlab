import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { deskNames, validSheet } from '@bloomlab/shared';
import { Office } from './Office';
import { draft, formFor } from './officeModel';
import type { Course } from './course';

const course: Course = { seat: 'A', start: '2026-12-28', members: [], entries: [] };
describe('Office', () => {
  it('keeps all six desk examples valid across the private and shared workspaces', () => {
    for (const seat of ['A', 'B'] as const)
      for (const shared of [true, false])
        for (const name of deskNames) {
          const fields = formFor(name, shared, seat, 'Sample').map(([, value]) => value);
          expect(validSheet(name, { fields })).toBe(true);
          expect(draft(name, fields, shared).length).toBeGreaterThan(40);
        }
  });
  it('prices combined effort and rejects invalid costs and deposits', () => {
    const data = ['10', '3', '30', '20', '500', '50'];
    expect(draft('Pricing', data, true)).toContain('$410.00');
    expect(draft('Pricing', data, true)).toContain('$250.00');
    for (const bad of ['-1', '101', '1e3', 'NaN', ''])
      expect(validSheet('Pricing', { fields: [...data.slice(0, 5), bad] })).toBe(false);
  });
  it('defaults to personal drafts, keeps edits after a failed save and detects a newer revision', async () => {
    const update = vi.fn().mockResolvedValue(false);
    const view = render(<Office course={course} busy={false} update={update} />);
    fireEvent.change(screen.getByLabelText('Audience'), { target: { value: 'my private draft' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save privately' }));
    expect(await screen.findByText(/Could not save/)).toBeVisible();
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ field: 'office-mine-Offer', revision: 0 }),
    );
    view.rerender(
      <Office
        course={{
          ...course,
          entries: [
            {
              owner: 'A',
              field: 'office-mine-Offer',
              revision: 1,
              value: { fields: ['newer', '', '', '', ''] },
            },
          ],
        }}
        busy={false}
        update={update}
      />,
    );
    expect(screen.getByLabelText('Audience')).toHaveValue('my private draft');
    expect(screen.getByRole('button', { name: 'Save privately' })).toBeDisabled();
    expect(screen.getByText(/newer version/)).toBeVisible();
  });
  it('requires an explicit switch to write a team draft and never includes the private example', async () => {
    const update = vi.fn().mockResolvedValue(true);
    render(<Office course={course} busy={false} update={update} />);
    fireEvent.click(screen.getByRole('button', { name: 'Bloomwired' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save for both of us' }));
    expect(await screen.findByText(/Saved to the shared/)).toBeVisible();
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ field: 'office-team-Offer', revision: 0 }),
    );
    expect(JSON.stringify(update.mock.calls)).not.toContain('individual meeting links');
  });
});
