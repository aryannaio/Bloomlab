import { describe, expect, it } from 'vitest';
import { areaForPath } from './areas';
describe('area navigation', () => {
  it('keeps the same color on detail pages', () => {
    expect(areaForPath('/clients/demo').palette).toBe('sky');
    expect(areaForPath('/projects/booking').palette).toBe(areaForPath('/clients').palette);
    expect(areaForPath('/payments').palette).toBe('mint');
    expect(areaForPath('/workflow').palette).toBe('yellow');
    expect(areaForPath('/unknown').palette).toBe('slate');
  });
});
