import { env } from 'cloudflare:test';
import { expect, it, vi, onTestFinished } from 'vitest';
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
  // The budget is shared across the file's local test database, even for separate learners.
  onTestFinished(async () => {
    await env.DB.prepare('DELETE FROM ai_usage WHERE learner_id=?').bind(id).run();
  });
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
it('keeps role-play and work critique separate from quote calculations and rejects other modes', async () => {
  const { send, provider } = await setup();
  const text = 'An agency can quote $4000 for 20 hours. Will you guarantee sales?';
  const buyer = { desk: 'Sales', mode: 'buyer', text };
  for (const patch of [
    buyer,
    { ...buyer, coaching: true, consent: false },
    { ...buyer, coaching: true, desk: 'Pricing' },
    { ...buyer, coaching: true, mode: 'unknown' },
  ]) {
    expect((await send(patch)).status).toBe(400);
  }
  expect(provider).not.toHaveBeenCalled();
  expect((await send({ ...buyer, coaching: true })).ok).toBe(true);
  expect(provider.mock.calls[0]![0].stable).toContain('speak only as the buyer');
  expect(provider.mock.calls[0]![0].submission).toBe(text);
  expect(
    (
      await send({
        desk: 'Delivery',
        mode: 'review',
        text,
        coaching: true,
        request_id: crypto.randomUUID(),
      })
    ).ok,
  ).toBe(true);
  const guide = provider.mock.calls[1]![0].stable;
  expect(guide).toContain('Missing proof');
  expect(guide).toContain('A blank cell alone cannot identify');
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

const quote = {
  kind: 'pair',
  currency: 'USD',
  fee: 1200,
  cost: 100,
  hours: 20,
  partnerHours: 10,
  sharePercent: 60,
  hourlyFloor: 40,
  revisions: 'unlimited',
  hardCap: false,
  scope: 'We can build the page and test checkout.',
};
const launch =
  'We have $1,200. Costs $100. I get 60% for 20 hours, partner gets 40% for 10 hours. Minimum $40/hour each.';
it('quotes the studio minimum after costs, keeps the split and checks the revised cap', async () => {
  const { provider, send } = await setup();
  const risky = {
    ...advice,
    revision: 'Charge $50 for each revision.',
    test: 'Bill $50 per hour.',
  };
  provider.mockResolvedValueOnce({ usage, value: { ...risky, quote } });
  const first = await send({ desk: 'Pricing', coaching: true, text: launch });
  const initial = await first.json<{ observation: string; revision: string }>();
  expect(provider.mock.calls[0]![0].model.id).toBe('claude-sonnet-5-5');
  expect(initial.observation).toContain('$33.00/h, below');
  expect(initial.observation).toContain('$44.00/h, above');
  expect(initial.revision).toContain('$1,433.34');
  expect(initial.revision).toContain('revision limit');
  expect(JSON.stringify(initial)).not.toContain('$50');
  provider.mockResolvedValueOnce({
    usage,
    value: {
      ...risky,
      quote: { ...quote, fee: 1100, hours: 15, revisions: 'bounded', hardCap: true },
    },
  });
  const next = await send({
    request_id: crypto.randomUUID(),
    desk: 'Pricing',
    coaching: true,
    text:
      launch +
      '\nBloomi’s feedback\n' +
      initial.observation +
      '\nMy answer or next question\nNow $1,100, 15 hours and one revision. Same costs and split.',
  });
  const updated = await next.json<{ observation: string; revision: string }>();
  expect(updated.observation.match(/\$40\.00\/h, at target/g)).toHaveLength(2);
  expect(updated.observation).toContain('No buffer');
  expect(updated.observation).toContain('$37.50');
  expect(updated.revision).toContain('$1,100.00');
  expect(JSON.stringify(updated)).not.toContain('$50');
  expect(provider).toHaveBeenCalledTimes(2);
});
it('checks a challenged comparison without repeating a false concession or mixing up the speakers', async () => {
  const { provider, send } = await setup();
  for (const [claim, expected] of [
    ['Is $44 below $40?', '$44.00 is above $40.00.'],
    ['Is $33.50 above $40?', '$33.50 is below $40.00.'],
    ['Is $1,200 less than $1,200?', '$1,200.00 is equal to $1,200.00.'],
  ]) {
    provider.mockResolvedValueOnce({
      usage,
      value: {
        ...advice,
        observation: 'The earlier comparison was wrong.',
        quote: { ...quote, scope: 'I build it.' },
      },
    });
    const res = await send({
      request_id: crypto.randomUUID(),
      desk: 'Pricing',
      coaching: true,
      text: launch + '\nBloomi’s feedback\nIs $11 below $12?\nMy answer or next question\n' + claim,
    });
    const reply = await res.json<{ observation: string; revision: string }>();
    expect(reply.observation).toContain(expected);
    expect(reply.observation).not.toMatch(/earlier comparison|11\.00/);
    expect(reply.revision).not.toContain('I build');
    expect(reply.revision).toContain('Our fee');
  }
});
it('withholds a quote for missing costs, unsupported amounts or a conflicting currency', async () => {
  const { provider, send } = await setup();
  for (const patch of [
    { cost: null },
    { cost: 57 },
    { currency: 'other' },
    { sharePercent: 100 },
    { hours: 0 },
  ]) {
    provider.mockResolvedValueOnce({ usage, value: { ...advice, quote: { ...quote, ...patch } } });
    const res = await send({
      request_id: crypto.randomUUID(),
      desk: 'Pricing',
      coaching: true,
      text: launch + '\nBloomi’s feedback\n$57\nMy answer or next question\nIs that enough?',
    });
    expect(await res.text()).toContain('Hold the quote');
  }
});
it('shares a $15 monthly ceiling across learners and includes unconfirmed requests', async () => {
  const a = await setup(),
    b = await setup();
  const seed = async (date: string, amount: number) =>
    env.DB.prepare(
      "INSERT INTO ai_usage(usage_id,learner_id,created_at,purpose,model,reserved_usd,status) VALUES(?,?,?,'written_coaching','test',?,'reserved')",
    )
      .bind(crypto.randomUUID(), a.id, date, amount)
      .run();
  await seed('2020-01-01T00:00:00Z', 50);
  expect((await b.send()).ok).toBe(true);
  await seed(new Date().toISOString(), 14.9);
  expect((await b.send({ request_id: crypto.randomUUID(), desk: 'Delivery' })).status).toBe(409);
  expect(b.provider).toHaveBeenCalledOnce();
  expect((await settings(env.DB, b.id)).reserved_usd).toBe(0);
});

it('will not offer a rate above a hard cap or repeat invented billing terms', async () => {
  const { provider, send } = await setup();
  provider.mockResolvedValueOnce({
    usage,
    value: { ...advice, quote: { ...quote, scope: 'We charge $50 per hour.', hardCap: true } },
  });
  const res = await send({ coaching: true, desk: 'Mentor', text: launch + ' Hard cap.' });
  expect(res.status).toBe(200);
  const reply = await res.json<{ revision: string }>();
  expect(reply.revision).toContain('smaller scope');
  expect(reply.revision).not.toMatch(/50 per hour|1,433/);
});
it('handles solo costs without assuming a partner', async () => {
  const { provider, send } = await setup();
  provider.mockResolvedValueOnce({
    usage,
    value: {
      ...advice,
      quote: {
        ...quote,
        kind: 'solo',
        fee: 750,
        hours: 15,
        cost: 0,
        hourlyFloor: 45,
        sharePercent: null,
        partnerHours: null,
        revisions: 'bounded',
        scope: 'I will test the page.',
      },
    },
  });
  const res = await send({
    coaching: true,
    desk: 'Pricing',
    text: '$750. 15 hours. $0 costs. $45 per hour minimum.',
  });
  expect(res.status).toBe(200);
  const reply = await res.json<{ observation: string }>();
  expect(reply.observation).toContain('$50.00/h, above');
  expect(reply.observation).toContain('Minimum fee $675.00');
  expect(reply.observation).not.toContain('Partner');
});
