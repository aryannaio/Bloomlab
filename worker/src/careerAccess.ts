import { authenticate } from './sync/auth';
import { hashToken, hashSyncKey } from './sync/crypto';
import { readJson } from './sync/handlers';

const WINDOW = 15 * 60 * 1000;
const MAX_TRIES = 10;
const digest = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
const reply = (data: object, status = 200) =>
  Response.json(data, { status, headers: { 'cache-control': 'private, no-store' } });
const denied = () =>
  reply(
    {
      error:
        'Check your email and password or setup link. After repeated attempts, wait 15 minutes.',
    },
    401,
  );

async function unlock(db: D1Database, address: string, proof: string) {
  const now = Date.now();
  const limit = now - WINDOW;
  const r = await db
    .prepare(
      `UPDATE career_accounts
    SET attempts=CASE WHEN window_at<?1 THEN 1 ELSE attempts+1 END,
        window_at=CASE WHEN window_at<?1 THEN ?2 ELSE window_at END
    WHERE address_hash=?3 AND learner_id IS NOT NULL AND (window_at<?1 OR attempts<?4)
    RETURNING learner_id, CASE WHEN proof_hash=?5 THEN wrapped_key ELSE NULL END AS wrapped`,
    )
    .bind(limit, now, address, MAX_TRIES, proof)
    .first<{ learner_id: string; wrapped: string | null }>();
  if (!r?.wrapped) return denied();
  await db
    .prepare('UPDATE career_accounts SET attempts=0 WHERE address_hash=?')
    .bind(address)
    .run();
  return reply({ wrapped: r.wrapped, learnerId: r.learner_id });
}

export async function careerAccess(req: Request, db: D1Database, pepper?: string) {
  if (
    req.method !== 'POST' ||
    !pepper ||
    !req.headers.get('content-type')?.startsWith('application/json')
  )
    return denied();
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const { action, address, setup, proof, wrapped } = body;
    if (!digest(address)) return denied();
    if (action === 'login' && digest(proof))
      return await unlock(db, address, await hashSyncKey('career:' + proof, pepper));
    if (typeof setup !== 'string' || !/^[a-f0-9]{64}$/.test(setup)) return denied();
    const code = await hashToken(setup);
    if (action === 'check') {
      const match = await db
        .prepare(
          'SELECT 1 FROM career_accounts WHERE address_hash=? AND setup_hash=? AND expires_at>? AND learner_id IS NULL',
        )
        .bind(address, code, Date.now())
        .first();
      return match ? reply({ ok: true }) : denied();
    }
    if (
      action !== 'activate' ||
      !digest(proof) ||
      typeof wrapped !== 'string' ||
      !/^([a-f0-9]{160})$/.test(wrapped)
    )
      return denied();
    const session = await authenticate(req, db);
    if (!session) return denied();
    const result = await db
      .prepare(
        `UPDATE OR IGNORE career_accounts
       SET learner_id=?,proof_hash=?,wrapped_key=?,setup_hash=NULL
       WHERE address_hash=? AND setup_hash=? AND expires_at>? AND learner_id IS NULL
       AND NOT EXISTS(SELECT 1 FROM career_members WHERE learner_id=?)`,
      )
      .bind(
        session.learnerId,
        await hashSyncKey('career:' + proof, pepper),
        wrapped,
        address,
        code,
        Date.now(),
        session.learnerId,
      )
      .run();
    return result.meta.changes ? reply({ ok: true }) : denied();
  } catch {
    return reply(
      { error: 'Could not complete sign-in. Check your connection and try again.' },
      400,
    );
  }
}
