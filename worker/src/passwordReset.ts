import { normalizeSyncKey } from '@bloomlab/shared';
import { hashSyncKey, hashToken, randomToken } from './sync/crypto';
import { readJson } from './sync/handlers';
import type { Env } from './index';

const minute = 60_000;
const lifetime = 30 * minute;
const perHour = 4;
const origin = 'https://bloomdeck.co';
const reply = (status: number) =>
  Response.json(
    { ok: status < 300 },
    {
      status,
      headers: { 'cache-control': 'private, no-store' },
    },
  );
type Body = Record<string, unknown>;
const digest = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);

async function deliver(db: D1Database, mail: SendEmail, email: string) {
  const now = Date.now();
  const address = await hashToken(email);
  const code = randomToken();
  const id = await hashToken(code);
  // One statement gates concurrent requests. A resend never revokes an earlier working link.
  const result = await db
    .prepare(
      `INSERT INTO career_resets(token_hash,address_hash,issued_at)
    SELECT ?1,address_hash,?2 FROM career_accounts WHERE address_hash=?3 AND learner_id IS NOT NULL
    AND NOT EXISTS(SELECT 1 FROM career_resets WHERE address_hash=?3 AND issued_at>?4)
    AND (SELECT COUNT(*) FROM career_resets WHERE address_hash=?3 AND issued_at>?5) < ?6`,
    )
    .bind(id, now, address, now - minute, now - 60 * minute, perHour)
    .run();
  if (!result.meta.changes) return;
  const url = origin + '/career#reset=' + code;
  const instructions =
    'This link works once for 30 minutes. Your progress stays with your account. Changing your password signs out your devices and replaces your sync key.';
  const caution = 'If you didn’t request this, ignore this email. Your password hasn’t changed.';
  await mail.send({
    from: 'accounts@auth.bloomdeck.co',
    to: email,
    subject: 'Reset your Bloomdeck password',
    text: 'Choose a new Bloomdeck password at ' + url + '\n\n' + instructions + '\n\n' + caution,
    html: `<div style="font:16px/1.55 Arial,sans-serif;color:#211942;max-width:490px;margin:30px auto">
    <strong style="color:#563da8">Bloomdeck</strong><h1 style="font-size:25px">Reset your password</h1>
    <p>${instructions}</p><p style="margin:26px 0"><a href="${url}" style="background:#302452;border-radius:10px;color:white;padding:13px 18px;text-decoration:none">Choose a new password</a></p>
    <p>${caution}</p><p style="font-size:14px">If the button doesn’t work, open this link in your browser.</p><p style="overflow-wrap:anywhere"><a href="${url}">${url}</a></p></div>`,
  });
  await db
    .prepare('DELETE FROM career_resets WHERE issued_at < ?')
    .bind(now - 60 * minute)
    .run();
}

async function redeem(db: D1Database, pepper: string, data: Body) {
  const { address, token, proof, wrapped, secret } = data;
  const key = normalizeSyncKey(typeof secret === 'string' ? secret : '');
  if (
    !key.ok ||
    !digest(address) ||
    !digest(proof) ||
    typeof token !== 'string' ||
    !/^[A-Za-z0-9_-]{43}$/.test(token) ||
    typeof wrapped !== 'string' ||
    !/^[a-f0-9]{160}$/.test(wrapped)
  )
    return reply(400);
  const now = Date.now();
  const nextKey = await hashSyncKey(key.key, pepper);
  if (await db.prepare('SELECT 1 FROM learners WHERE key_hash=?').bind(nextKey).first())
    return reply(400);
  const nextProof = await hashSyncKey('career:' + proof, pepper);
  // D1 batches are transactional. Every write depends on the same unspent capability.
  const owner = `SELECT a.learner_id FROM career_accounts a JOIN career_resets r USING(address_hash)
    WHERE r.token_hash=?1 AND r.address_hash=?2 AND r.used_at IS NULL AND r.issued_at>?3
    AND NOT EXISTS(SELECT 1 FROM retired_sync_keys WHERE key_hash=?4)`;
  const args = [await hashToken(token), address, now - lifetime, nextKey];
  const revoke = (table: 'devices' | 'sync_sessions') =>
    db
      .prepare(
        `UPDATE ${table} SET revoked_at=?5 WHERE learner_id=(${owner}) AND revoked_at IS NULL`,
      )
      .bind(...args, new Date(now).toISOString());
  const [changed] = await db.batch([
    db
      .prepare(
        `INSERT INTO retired_sync_keys(key_hash) SELECT key_hash FROM learners WHERE learner_id=(${owner}) AND key_hash<>?4`,
      )
      .bind(...args),
    db.prepare(`UPDATE learners SET key_hash=?4 WHERE learner_id=(${owner})`).bind(...args),
    db
      .prepare(
        `UPDATE career_accounts SET proof_hash=?5, wrapped_key=?6,attempts=0,window_at=0 WHERE learner_id=(${owner})`,
      )
      .bind(...args, nextProof, wrapped),
    revoke('devices'),
    revoke('sync_sessions'),
    db
      .prepare(
        `UPDATE career_resets SET used_at=?5 WHERE address_hash=?2 AND used_at IS NULL AND EXISTS(${owner})`,
      )
      .bind(...args, now),
  ]);
  return reply(changed?.meta.changes === 1 ? 200 : 400);
}

export async function passwordReset(request: Request, env: Env, ctx?: ExecutionContext) {
  if (
    request.method !== 'POST' ||
    !request.headers.get('content-type')?.startsWith('application/json') ||
    Number(request.headers.get('content-length')) > 4096
  )
    return reply(400);
  if (!env.SYNC_KEY_PEPPER) return reply(503);
  try {
    const data = await readJson<Body>(request);
    if (data?.action === 'reset') return await redeem(env.DB, env.SYNC_KEY_PEPPER, data);
    if (data?.action !== 'request' || typeof data.email !== 'string') return reply(400);
    const email = data.email.trim().toLowerCase();
    if (email.length > 254 || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email))
      return reply(400);
    if (env.BLOOMLAB_ENV !== 'production' || !env.RECOVERY_MAIL || !ctx) return reply(503);
    // Identical response and timing for unknown addresses, throttled requests and successful sends.
    ctx.waitUntil(
      deliver(env.DB, env.RECOVERY_MAIL, email).catch(() =>
        console.error('Recovery delivery failed'),
      ),
    );
    return reply(202);
  } catch {
    return reply(400);
  }
}
