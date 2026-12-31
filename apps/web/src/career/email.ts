import { generateSyncKey, normalizeSyncKey } from '@bloomlab/shared';
import { ensureDevice, linkThisDevice, syncNow } from '../data';

const enc = new TextEncoder();
const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const bytes = (value: string) => Uint8Array.from(value.match(/../g) ?? [], (s) => parseInt(s, 16));
const denied =
  'Check your email and password or setup link. After repeated attempts, wait 15 minutes.';
const iterations = 600000;

async function request(body: Record<string, string>, token?: string | null) {
  const result = await fetch('/api/career/access', {
    method: 'POST',
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: 'Bearer ' + token } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!result.ok) throw Error(denied);
  return (await result.json()) as { wrapped?: string; ok?: boolean };
}

// Both production URLs serve the same learner accounts. Keep the original salt
// namespace for existing passwords. Preview and local accounts stay separate.
export function accountOrigin(origin: string) {
  return origin === 'https://bloomdeck.co'
    ? 'https://bloomlab.cool-sunset-2169.workers.dev'
    : origin;
}

// The login proof and AES key use separate halves. Only the proof leaves the browser.
async function derive(address: string, password: string) {
  const master = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      iterations,
      salt: enc.encode('bloomlab-v1/' + accountOrigin(location.origin) + '/' + address),
    },
    master,
    512,
  );
  const key = await crypto.subtle.importKey('raw', bits.slice(32), 'AES-GCM', false, [
    'encrypt',
    'decrypt',
  ]);
  return { key, proof: hex(new Uint8Array(bits, 0, 32)) };
}

export async function signIn(email: string, password: string, setup: string) {
  const address = hex(
    new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(email.trim().toLowerCase()))),
  );
  const device = await ensureDevice();
  const mismatch =
    'This browser already belongs to a learner. Use your own browser profile or device.';
  if (setup) await request({ action: 'check', setup, address });
  const { key, proof } = await derive(address, password);
  if (setup) {
    if (!device.learner_id.startsWith('local:') && !device.sync_key) throw Error(mismatch);
    const secret = device.sync_key || generateSyncKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const wrapped =
      hex(iv) +
      hex(
        new Uint8Array(
          await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(secret)),
        ),
      );
    const linked = device.session_token ? device : (await linkThisDevice(secret)).device;
    await request({ action: 'activate', address, setup, proof, wrapped }, linked.session_token);
  } else {
    const { wrapped } = await request({ action: 'login', address, proof });
    if (!wrapped || !/^([a-f0-9]{160})$/.test(wrapped)) throw Error(denied);
    const clear = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: bytes(wrapped.slice(0, 24)) },
      key,
      bytes(wrapped.slice(24)),
    );
    const secret = normalizeSyncKey(new TextDecoder().decode(clear));
    if (!secret.ok) throw Error(denied);
    if (!device.learner_id.startsWith('local:') && device.sync_key !== secret.key)
      throw Error(mismatch);
    await linkThisDevice(secret.key);
  }
  void syncNow();
}
