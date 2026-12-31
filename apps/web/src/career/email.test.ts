import { webcrypto } from 'node:crypto';
import { afterEach, expect, it, vi } from 'vitest';
import { generateSyncKey } from '@bloomlab/shared';
import { accountOrigin, signIn } from './email';

const original = 'https://bloomlab.cool-sunset-2169.workers.dev';
const current = 'https://bloomdeck.co';

const device = vi.hoisted(() => ({
  ensureDevice: vi.fn(),
  linkThisDevice: vi.fn(),
  syncNow: vi.fn(),
}));
vi.mock('../data', () => device);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it('keeps preview and unrecognised origins separate from the production account namespace', () => {
  expect(accountOrigin(current)).toBe(original);
  for (const origin of [
    original,
    'https://bloomlab-preview.cool-sunset-2169.workers.dev',
    'http://localhost:5173',
    'https://bloomdeck.co.example.org',
  ]) {
    expect(accountOrigin(origin)).toBe(origin);
  }
});

it('recovers the same learner key on Bloomdeck after activation on the original site', async () => {
  vi.stubGlobal('crypto', webcrypto);
  const key = generateSyncKey();
  const email = 'learner@example.invalid';
  const password = 'synthetic test phrase';
  let account: { proof: string; wrapped: string; address: string } | undefined;
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    if (body.action === 'activate') account = body;
    if (body.action === 'login') {
      if (!account || body.proof !== account.proof || body.address !== account.address)
        return new Response(null, { status: 401 });
      return Response.json({ wrapped: account.wrapped });
    }
    return Response.json({ ok: true });
  });
  vi.stubGlobal('location', { origin: original });
  device.ensureDevice.mockResolvedValueOnce({
    learner_id: 'first',
    sync_key: key,
    session_token: 'synthetic',
  });
  await signIn(email, password, 'sample-setup');
  vi.stubGlobal('location', { origin: current });
  device.ensureDevice.mockResolvedValue({ learner_id: 'local:second' });
  await signIn(email, password, '');
  expect(device.linkThisDevice).toHaveBeenCalledWith(key);
  expect(device.syncNow).toHaveBeenCalledTimes(2);
  device.ensureDevice.mockResolvedValue({ learner_id: 'different', sync_key: generateSyncKey() });
  await expect(signIn(email, password, '')).rejects.toThrow('already belongs to a learner');
  expect(device.linkThisDevice).toHaveBeenCalledTimes(1);
});
