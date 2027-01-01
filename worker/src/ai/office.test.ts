import { env } from 'cloudflare:test';
import { expect, it, vi } from 'vitest';
import { generateSyncKey } from '@bloomlab/shared';
import { link } from '../sync/handlers';
import { handleAi, settings } from './handlers';
import { AiError, type Provider } from './provider';

const advice = {
  observation: 'Your offer includes the checkout and enrollment.',
  question: 'Who checks the first order?',
  revision: 'Test one checkout before launch.',
  test: 'One eligible order creates one enrollment.',
};
const usage = {
  input_tokens: 50,
  output_tokens: 80,
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
};

async function setup(member = true) {
  const learner = await link(
    { secret: generateSyncKey(), device: { device_id: crypto.randomUUID(), label: 'Practice' } },
    env.DB,
    env.SYNC_KEY_PEPPER,
  );
  const id = learner.learner_id;
  if (member) {
    const team = crypto.randomUUID();
    await env.DB.prepare("INSERT INTO career_teams(id,start_date) VALUES(?,'2027-01-04')")
      .bind(team)
      .run();
    await env.DB.prepare(
      "INSERT INTO career_members(learner_id,team_id,seat,display_name) VALUES(?,?,'A','Example')",
    )
      .bind(id, team)
      .run();
  }
  const set = async (mode: string, limit = 20) =>
    env.DB.prepare('UPDATE learners SET ai_mode=?,ai_monthly_limit_usd=? WHERE learner_id=?')
      .bind(mode, limit, id)
      .run();
  await set('Full');
  const input = {
    request_id: crypto.randomUUID(),
    text: 'Review this fictional draft only.',
    desk: 'Offer',
    consent: true,
  };
  const provider = vi.fn<Provider>().mockResolvedValue({ value: advice, usage });
  function send(change: Record<string, unknown> = {}) {
    return handleAi(
      new Request('https://worker.test/api/ai/office', {
        method: 'POST',
        headers: {
          authorization: 'Bearer ' + learner.session_token,
          'content-type': 'application/json',
        },
        body: JSON.stringify({ ...input, ...change }),
      }),
      env,
      provider,
    );
  }
  return { set, id, input, send, provider };
}
it('routes only the approved Bloomi message through the metered review path', async () => {
  const { send, provider } = await setup();
  expect((await send({ coaching: true, consent: false })).status).toBe(400);
  expect((await send({ coaching: true, desk: 'Mentor', text: 'Explain this test.' })).status).toBe(
    200,
  );
  expect(provider).toHaveBeenCalledOnce();
  expect(provider.mock.calls[0]![0].stable).toContain('Bloomi');
  expect(provider.mock.calls[0]![0].stable).toContain('available time');
  expect(provider.mock.calls[0]![0].stable).not.toContain('twenty minutes');
  expect(provider.mock.calls[0]![0].submission).toBe('Explain this test.');
});
it('restricts Office reviews to explicit Full-mode members within budget', async () => {
  const { set, send, provider } = await setup();
  for (const mode of ['Off', 'Limited']) {
    await set(mode);
    expect((await send()).status).toBe(403);
  }
  await set('Full', 0.01);
  expect((await send()).ok).toBe(false);
  expect(provider).not.toHaveBeenCalled();
  const outside = await setup(false);
  expect((await outside.send()).ok).toBe(false);
  expect(outside.provider).not.toHaveBeenCalled();
});
it('rejects missing consent, unknown desks, hidden context and empty or oversized text', async () => {
  const { send, provider } = await setup();
  for (const change of [
    { consent: false },
    { desk: 'admin' },
    { record: 'extra' },
    { text: ' ' },
    { text: 'x'.repeat(4501) },
  ])
    expect((await send(change)).status).toBe(400);
  expect(provider).not.toHaveBeenCalled();
});
it('sends one edited snapshot, charges once, and stores no draft or review content', async () => {
  const { id, input, send, provider } = await setup();
  const replies = await Promise.all([send(), send()]);
  expect(replies.map((r) => r.status).sort()).toEqual([200, 409]);
  const success = replies.find((r) => r.ok)!;
  expect(success.headers.get('cache-control')).toContain('no-store');
  expect(await success.json()).toEqual(advice);
  expect(provider).toHaveBeenCalledOnce();
  expect(provider.mock.calls[0]![0].submission).toBe(input.text);
  const stats = await settings(env.DB, id);
  expect(stats.spent_usd).toBeGreaterThan(0);
  expect(stats.reserved_usd).toBe(0);
  expect(
    await env.DB.prepare('SELECT 1 FROM ai_feedback WHERE learner_id=?').bind(id).first(),
  ).toBeNull();
  const rows = await env.DB.prepare('SELECT * FROM ai_usage WHERE learner_id=?').bind(id).all();
  expect(JSON.stringify(rows)).not.toContain(input.text);
  expect(JSON.stringify(rows)).not.toContain(advice.observation);
});
it('charges invalid model output, suppresses raw errors and retains uncertain reservations', async () => {
  const { id, send, provider } = await setup();
  provider.mockResolvedValueOnce({ usage, value: { observation: 'unsafe incomplete feedback' } });
  const invalid = await send();
  expect(invalid.status).toBe(502);
  expect(await invalid.text()).not.toContain('unsafe');
  expect((await settings(env.DB, id)).reserved_usd).toBe(0);
  provider.mockRejectedValueOnce(new AiError('provider_timeout'));
  const timeout = await send({ request_id: crypto.randomUUID() });
  expect(timeout.status).toBe(503);
  expect((await settings(env.DB, id)).reserved_usd).toBeGreaterThan(0);
  expect(provider).toHaveBeenCalledTimes(2);
});
