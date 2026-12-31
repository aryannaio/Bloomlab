import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { deskNames, type AiMode } from '@bloomlab/shared';
import { db } from '../data/db';
import { ensureDevice } from '../data/device';
import { saveWorkspace } from '../data/workspace';
import { selectAiOff } from '../ai/client';
import { OfficeCoach } from './OfficeCoach';
import { formFor } from './officeModel';
import { reviewCopy, localCheck } from './coachModel';

const transport = vi.fn<typeof fetch>();
const settings = (mode: AiMode) =>
  Response.json({ mode, monthly_limit_usd: 10, spent_usd: 0, reserved_usd: 0, categories: [] });
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const prepare = () => click('Prepare a private AI review');
const ready = async () => {
  click('Check AI availability');
  return screen.findByRole('button', { name: 'Send for AI review' });
};
beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()));
  const device = await ensureDevice();
  await db.device.update(device.device_id, { session_token: 'fixture' });
  transport.mockReset().mockImplementation(async () => settings('Full'));
  vi.stubGlobal('fetch', transport);
});
afterEach(() => vi.unstubAllGlobals());
function show() {
  return render(
    <OfficeCoach
      desk="Offer"
      labels={['Audience', 'Outcome']}
      fields={['Owner', 'an offer at https://example.org for learner@example.org']}
    />,
  );
}

it('provides six local checks and masks the default owner and pricing fields', () => {
  for (const desk of deskNames) {
    const form = formFor(desk, false, 'A', 'Practice Owner');
    const values = form.map((x) => x[1]);
    const copy = reviewCopy(
      desk,
      form.map((x) => x[0]),
      values,
    );
    expect(copy).not.toContain('Practice Owner');
    if (desk === 'Pricing') expect(copy).not.toMatch(/500|30/);
    expect(localCheck(desk, values)[1]).toBeTruthy();
  }
  expect(localCheck('Sales', ['Coaches', ''])[0]).toContain('actually see');
  expect(localCheck('Sales', ['Coaches', 'An outdated link'])[0]).toContain('buying signal');
  expect(
    localCheck('Portfolio', ['Problem', 'Checkout', 'Replayed an order', 'One receipt', ''])[0],
  ).toContain('Show what you checked');
  expect(transport).not.toHaveBeenCalled();
});

it('waits for a fictional pricing example before offering a paid review', () => {
  render(<OfficeCoach desk="Pricing" labels={['Fee']} fields={['9000']} />);
  prepare();
  const check = screen.getByRole('button', { name: 'Check AI availability' });
  expect(check).toBeDisabled();
  const area = screen.getByLabelText('Text for the coach');
  expect(area).not.toHaveValue('Fee — 9000');
  fireEvent.change(area, { target: { value: 'Example fee of 600 for 12 hours.' } });
  expect(check).toBeEnabled();
  expect(transport).not.toHaveBeenCalled();
});

it('requires explicit approval of the edited copy, never sends a whole worksheet, and leaves the original unchanged', async () => {
  show();
  prepare();
  const area = screen.getByLabelText('Text for the coach');
  expect(area).toHaveValue('Audience — Owner\nOutcome — an offer at [removed] for [removed]');
  expect(transport).not.toHaveBeenCalled();
  const send = await ready();
  expect(send).toBeDisabled();
  const box = screen.getByRole('checkbox');
  fireEvent.click(box);
  fireEvent.change(area, { target: { value: 'A single edited example.' } });
  expect(box).not.toBeChecked();
  expect(send).toBeDisabled();
  transport.mockResolvedValueOnce(
    Response.json({
      observation: 'Review the deadline.',
      question: 'Who checks?',
      revision: 'Check the booking.',
      test: 'Confirm receipt.',
    }),
  );
  fireEvent.click(box);
  fireEvent.click(send);
  expect(await screen.findByText('Review the deadline.')).toBeVisible();
  expect(screen.queryByRole('textbox')).toBeNull();
  fireEvent.click(screen.getByText('View the reviewed copy'));
  expect(screen.getByText('A single edited example.')).toBeVisible();
  expect(transport).toHaveBeenCalledTimes(2);
  const [url, init] = transport.mock.calls[1]!;
  expect(url).toBe('/api/ai/office');
  expect(JSON.parse(String(init?.body))).toEqual({
    request_id: expect.any(String),
    desk: 'Offer',
    consent: true,
    text: 'A single edited example.',
  });
  click('Close review');
  prepare();
  expect(screen.getByLabelText('Text for the coach')).not.toHaveValue('A single edited example.');
});

it('keeps review text local once optional coaching pauses', async () => {
  show();
  prepare();
  transport.mockResolvedValueOnce(
    Response.json({
      mode: 'Full',
      monthly_limit_usd: 10,
      spent_usd: 5,
      reserved_usd: 1,
      categories: [],
    }),
  );
  click('Check AI availability');
  await screen.findByText(/Optional reviews pause/);
  expect(screen.queryByRole('checkbox')).toBeNull();
  expect(transport).toHaveBeenCalledOnce();
});

it('blocks an initially disabled device, Limited mode and a late opt-out', async () => {
  await saveWorkspace('ai.mode', 'Off');
  show();
  prepare();
  click('Check AI availability');
  await screen.findByText(/AI Coaching is Off/);
  expect(transport).not.toHaveBeenCalled();
  await saveWorkspace('ai.mode', 'Limited');
  transport.mockResolvedValueOnce(settings('Limited'));
  click('Check AI availability');
  await screen.findByText(/AI Coaching is Limited/);
  expect(screen.queryByRole('checkbox')).toBeNull();
  const send = await ready();
  fireEvent.click(screen.getByRole('checkbox'));
  await selectAiOff();
  fireEvent.click(send);
  await waitFor(() => expect(screen.getByText(/No feedback was returned/)).toBeVisible());
  expect(transport.mock.calls.map(([url]) => url)).toEqual([
    '/api/ai/settings',
    '/api/ai/settings',
  ]);
});
