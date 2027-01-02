import { describe, expect, it } from 'vitest';
import { displayTime, eventTime } from './displayTime';
import { displayText } from '@bloomlab/design-system';

describe('learner display', () => {
  it('uses account time for AM, PM and the local day change', () => {
    const at = '2026-09-03T09:00:00-05:00';
    expect(displayTime(at, 'America/Chicago')).toBe('Thu, Sep 3, 9:00 AM');
    expect(displayTime(at, 'Asia/Manila')).toBe('Thu, Sep 3, 10:00 PM');
    expect(displayTime('2026-09-03T17:00:00Z', 'Asia/Manila')).toBe('Fri, Sep 4, 1:00 AM');
    expect(displayTime('2026-09-03T17:00:00Z', 'America/Chicago', 'time')).toBe('12:00 PM');
    expect(displayTime('unavailable', 'UTC')).toBe('Time unavailable');
  });
  it('retains the offset on replay when there is no named zone', () => {
    expect(eventTime('2026-09-03T09:00:00-05:00')).toBe('Thu, Sep 3, 9:00 AM');
    expect(eventTime('2026-09-03T00:15:00+05:30')).toBe('Thu, Sep 3, 12:15 AM');
  });
  it('only cleans displayed labels and leaves source strings alone', () => {
    const title = 'Glowhaus — bookings the diary cannot keep up with';
    expect(displayText(title)).toBe('Glowhaus: too many bookings');
    expect(displayText('—')).toBe('None');
    expect(displayText('One — two — three')).toBe('One (two) three');
    expect(title).toContain('—');
  });
});
