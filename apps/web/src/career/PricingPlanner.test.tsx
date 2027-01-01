import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Office } from './Office';
import { examplePlan, issue, plan } from './retainerPlan';
import { PricingPlanner } from './PricingPlanner';

describe('pricing scenarios', () => {
  it('counts gross income once for a project and every month for an ongoing retainer', () => {
    const input = { ...examplePlan, income: '2000' };
    const single = plan(input, false, false, false)!;
    expect(single.pay).toBe(840);
    expect(single.without).toBe(500);
    expect(single.forecast.map((m) => m.gap)).toEqual([0, 500, 500]);
    expect(plan(input, false, true, false)!.forecast.map((m) => m.total)).toEqual([
      2900, 2900, 2900,
    ]);
  });
  it('protects both partners even when the smaller share limits the quote', () => {
    const result = plan({ ...examplePlan, share: '75' }, true, true, false)!;
    expect(result.floor).toBe(1660);
    expect(result.pay).toBe(630);
    expect(result.otherPay).toBe(210);
    expect(result.otherHourly).toBe(21);
    expect(result.forecast[0]?.total).toBe(675);
    expect(result.short).toBe(760);
  });
  it('keeps fractional hours and splits cents without losing the remainder', () => {
    const result = plan(
      { ...examplePlan, hours: '3.25', partner: '3.25', share: '50', fee: '300.01', cost: '0' },
      true,
      true,
      false,
    )!;
    expect(result.floor).toBe(260);
    expect(result.pay).toBe(150.01);
    expect(result.otherPay).toBe(150);
  });
  it('rounds a fractional cent up before dividing the payout between partners', () => {
    const input = {
      ...examplePlan,
      share: '50',
      rate: '19.99',
      hours: '0.75',
      partner: '0.75',
      fee: '29.99',
      cost: '0',
    };
    expect(plan(input, true, false, false)).toMatchObject({ floor: 30, short: 0.01 });
  });
  it('rechecks time and price when a buyer requests a discount and extra hours', () => {
    const result = plan({ ...examplePlan, room: '9', available: '18' }, true, true, true)!;
    expect(result).toMatchObject({
      fee: 810,
      mine: 20,
      partner: 10,
      left: -2,
      otherLeft: -1,
      fits: false,
      short: 583.34,
    });
    expect(result.hourly).toBe(22.5);
  });
  it('ignores inactive inputs and never recommends quoting a loss', () => {
    const input = { ...examplePlan, partner: '', discount: '', fee: '5' };
    expect(plan(input, false, false, false)).toMatchObject({ pay: -55, short: 695 });
    expect(plan(input, true, false, false)).toBeUndefined();
    for (const value of ['-1', '1e3', '0', '', '100', '0.1', 'NaN'])
      expect(issue('share', value)).toBeTruthy();
    expect(issue('hours', '745')).toBeTruthy();
    expect(issue('available', '0')).toBe('');
  });
  it('keeps private amounts out of a client reply and hides it for invalid entries', () => {
    render(<PricingPlanner />);
    fireEvent.change(screen.getByLabelText('Other monthly income ($)'), {
      target: { value: '1701' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Monthly retainer' }));
    fireEvent.click(screen.getByRole('button', { name: 'With a partner' }));
    fireEvent.click(screen.getByRole('checkbox'));
    const draft = () =>
      decodeURIComponent(
        screen.getByRole('link', { name: 'Download reply' }).getAttribute('href')!,
      );
    expect(draft()).toContain('$1,393.34 per month');
    expect(draft()).not.toMatch(/1701|1,701|partner|income|hourly/i);
    fireEvent.change(screen.getByLabelText('My free hours'), { target: { value: '0' } });
    expect(draft()).toContain('phases');
    fireEvent.change(screen.getByLabelText('My hours'), { target: { value: '' } });
    expect(screen.queryByRole('link')).toBeNull();
  });
  it('imports an estimate privately without updating the saved sheet or shared work', () => {
    const update = vi.fn();
    render(
      <Office
        course={{ seat: 'A', start: '2026-12-28', members: [], entries: [] }}
        busy={false}
        update={update}
      />,
    );
    const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
    click('Pricing');
    click('Pricing planner');
    click(/Load hours/);
    expect(screen.getByLabelText('My hours')).toHaveValue('13');
    expect(screen.queryByRole('button', { name: 'Prepare AI brief' })).toBeNull();
    click('Quick estimate');
    click('Bloomwired');
    expect(screen.queryByRole('button', { name: 'Pricing planner' })).toBeNull();
    expect(update).not.toHaveBeenCalled();
  });
});
