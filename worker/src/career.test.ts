import { describe, it, expect } from 'vitest';
import { env, createExecutionContext, waitOnExecutionContext } from 'cloudflare:test';
import worker from './index';
import { evidenceKeys, generateSyncKey } from '@bloomlab/shared';
import { link } from './sync/handlers';
import { career } from './career';
import { careerAccess } from './careerAccess';
import { hashToken } from './sync/crypto';

async function learner(secret = generateSyncKey()) {
  return link(
    { secret, device: { device_id: crypto.randomUUID(), label: 'Course device' } },
    env.DB,
    env.SYNC_KEY_PEPPER,
  );
}
type Answer = {
  seat: string | null;
  invite?: string;
  entries: { field: string; value: unknown }[];
  members: { name: string; units: string[]; attempts: string[] }[];
};
async function post(
  token: string,
  action: string,
  fields: Record<string, unknown> = {},
  status = 200,
) {
  const r = await career(
    new Request('https://test.invalid/api/career', {
      method: 'POST',
      body: JSON.stringify({ action, ...fields }),
      headers: { authorization: 'Bearer ' + token },
    }),
    env.DB,
  );
  expect(r.status).toBe(status);
  expect(r.headers.get('Cache-Control')).toContain('no-store');
  return r.json<Answer>();
}
const start = '2027-01-04';
async function invite(team: string, seat: string, expired = false, email?: string) {
  const setup = await hashToken(crypto.randomUUID());
  const address = await hashToken(email ?? crypto.randomUUID());
  await env.DB.prepare('INSERT OR IGNORE INTO career_teams(id,start_date) VALUES (?,?)')
    .bind(team, start)
    .run();
  await env.DB.prepare(
    'INSERT INTO career_accounts(address_hash,team_id,seat,display_name,setup_hash,expires_at) VALUES (?,?,?,?,?,?)',
  )
    .bind(
      address,
      team,
      seat,
      'Test ' + seat,
      await hashToken(setup),
      expired ? 0 : Date.now() + 60000,
    )
    .run();
  return { address, setup, proof: await hashToken(crypto.randomUUID()), wrapped: 'b'.repeat(160) };
}
async function access(token: string, action: string, body: Record<string, string>, status = 200) {
  const r = await careerAccess(
    new Request('https://test.invalid/api/career/access', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: JSON.stringify({ action, ...body }),
    }),
    env.DB,
    env.SYNC_KEY_PEPPER,
  );
  expect(r.status).toBe(status);
  return r.json<{ wrapped?: string }>();
}
function recovery() {
  const emails: EmailMessageBuilder[] = [];
  const mail = {
    send: async (message: EmailMessageBuilder) => {
      emails.push(message);
      return { messageId: 'test' };
    },
  } as SendEmail;
  async function submit(body: object, production = true) {
    const ctx = createExecutionContext();
    const result = await worker.fetch(
      new Request('https://test.invalid/api/career/password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
      { ...env, BLOOMLAB_ENV: production ? 'production' : 'preview', RECOVERY_MAIL: mail },
      ctx,
    );
    await waitOnExecutionContext(ctx);
    expect(result.headers.get('Cache-Control')).toContain('no-store');
    return result.status;
  }
  const email = crypto.randomUUID() + '@example.invalid';
  const request = { action: 'request', email };
  const code = () =>
    String(emails.at(-1)?.text).match(/https:\/\/bloomdeck\.co\/career#reset=([\w-]+)/)?.[1];
  return { emails, submit, email, request, code };
}
describe('Password recovery', () => {
  it('preserves both learners and their records, revokes only the owner and redeems once', async () => {
    const { email, request, submit, code, emails } = recovery();
    const old = generateSyncKey(),
      team = crypto.randomUUID();
    const a = await learner(old),
      other = await learner(old),
      b = await learner();
    const one = await invite(team, 'A', false, email),
      two = await invite(team, 'B');
    await access(a.session_token, 'activate', one);
    await access(b.session_token, 'activate', two);
    await post(a.session_token, 'set', { field: 'task-0', value: true, revision: 0 });
    await post(b.session_token, 'set', { field: 'task-1', value: true, revision: 0 });
    const before = await post(a.session_token, 'read');
    expect(await submit(request)).toBe(202);
    expect(emails[0]?.to).toBe(email);
    expect(code()).toHaveLength(43);
    expect(await submit(request)).toBe(202);
    expect(emails).toHaveLength(1);
    const reset = {
      action: 'reset',
      token: code(),
      address: one.address,
      proof: await hashToken('fresh'),
      secret: generateSyncKey(),
      wrapped: 'c'.repeat(160),
    };
    expect(await submit({ ...reset, address: two.address })).toBe(400);
    expect(await submit({ ...reset, secret: old })).toBe(400);
    expect(await submit({ ...reset, wrapped: 'bad' })).toBe(400);
    await access('', 'login', one);
    expect((await Promise.all([submit(reset), submit(reset)])).sort()).toEqual([200, 400]);
    expect(await submit(reset)).toBe(400);
    await post(a.session_token, 'read', {}, 401);
    await post(other.session_token, 'read', {}, 401);
    await access('', 'login', one, 401);
    expect((await access('', 'login', { address: one.address, proof: reset.proof })).wrapped).toBe(
      reset.wrapped,
    );
    await expect(learner(old)).rejects.toThrow('replaced');
    const next = await learner(reset.secret);
    expect(next.learner_id).toBe(a.learner_id);
    expect((await post(next.session_token, 'read')).entries).toEqual(before.entries);
    expect((await post(b.session_token, 'read')).entries).toEqual(before.entries);
    await access('', 'login', two);
  });
  it('keeps unknown and inactive accounts private, suppresses preview mail and rejects expired links', async () => {
    const { email, request, submit, emails, code } = recovery();
    expect(await submit(request)).toBe(202);
    const account = await invite(crypto.randomUUID(), 'A', false, email);
    expect(await submit(request)).toBe(202);
    const person = await learner();
    await access(person.session_token, 'activate', account);
    expect(await submit(request, false)).toBe(503);
    expect(emails).toHaveLength(0);
    expect(await submit(request)).toBe(202);
    await env.DB.prepare('UPDATE career_resets SET issued_at=0 WHERE address_hash=?')
      .bind(account.address)
      .run();
    expect(
      await submit({
        action: 'reset',
        token: code(),
        address: account.address,
        secret: generateSyncKey(),
        proof: account.proof,
        wrapped: account.wrapped,
      }),
    ).toBe(400);
    await access('', 'login', account);
    await post(person.session_token, 'read');
  });
});
describe('Paired Career Studio', () => {
  it('separates Bloomi notebooks, guards partner changes and validates check-in data', async () => {
    const a = (await learner()).session_token,
      b = (await learner()).session_token;
    const team = crypto.randomUUID();
    await access(a, 'activate', await invite(team, 'A'));
    await access(b, 'activate', await invite(team, 'B'));
    const field = 'bloomi-mine';
    const value = {
      action: 'Test flow',
      date: '2027-02-01',
      lead: 'A',
      minutes: 30,
      goal: 'Build proof',
      skills: 'Private ability',
      decisions: 'Private choice',
      history: [],
    };
    for (const patch of [
      { lead: 'B' },
      { date: '2027-02-31' },
      { minutes: 99 },
      { action: ' ' },
      { goal: 'x'.repeat(161) },
      { skills: 4 },
      { decisions: 'd'.repeat(301) },
      { action: 'x'.repeat(451) },
      { history: [null] },
      ...[
        { measure: 'Invalid', before: 0, after: 1 },
        { measure: 'Useful replies', before: 0, after: -1 },
        { measure: 'Useful replies', before: 0.5, after: 1 },
        { measure: 'Paid starts', before: 1, after: 0, extra: true },
      ].map((measurement) => ({
        history: [
          { action: 'Test', date: value.date, lead: 'A', outcome: 'Measured', measurement },
        ],
      })),
      { history: [{ action: 'x', date: value.date, lead: 'B', outcome: 'x' }] },
      { privateData: 'no' },
    ]) {
      await post(a, 'set', { field, revision: 0, value: { ...value, ...patch } }, 400);
    }
    await post(a, 'set', { field, revision: 0, owner: 'team', value });
    const measurement = { measure: 'Minutes per task', before: 14, after: 0 };
    const reflection = {
      action: value.action,
      date: value.date,
      lead: 'A',
      outcome: 'Timed',
      measurement,
    };
    await post(a, 'set', { field, revision: 1, value: { ...value, history: [reflection] } });
    expect((await post(a, 'read')).entries[0]).toMatchObject({ value: { history: [reflection] } });
    expect((await post(b, 'read')).entries).toEqual([]);
    await post(a, 'set', {
      field: 'bloomi-team',
      revision: 0,
      value: { ...value, goal: 'Joint', lead: 'B' },
    });
    const partner = await post(b, 'read');
    expect(partner.entries).toHaveLength(1);
    expect(partner.entries[0]).toMatchObject({ field: 'bloomi-team', owner: 'team' });
    await post(b, 'set', { field: 'bloomi-team', revision: 0, value }, 409);
    await post(b, 'set', {
      field: 'bloomi-team',
      revision: 1,
      value: {
        ...value,
        action: '',
        date: '',
        history: [{ action: 'Test flow', date: value.date, lead: 'B', outcome: 'Pass' }],
      },
    });
    expect((await post(a, 'read')).entries).toHaveLength(2);
  });
  it('keeps evidence private, validates exact fields and rejects stale versions', async () => {
    const a = (await learner()).session_token,
      b = (await learner()).session_token;
    const team = crypto.randomUUID();
    await access(a, 'activate', await invite(team, 'A'));
    await access(b, 'activate', await invite(team, 'B'));
    const field = 'evidence-' + crypto.randomUUID();
    const value = {
      ...Object.fromEntries(evidenceKeys.map((k) => [k, ''])),
      title: 'Draft',
      source: 'Test notebook',
    };
    for (const bad of [
      { title: ' ' },
      { goal: 3 },
      { result: 'x'.repeat(421) },
      { source: null },
      { income: 800 },
    ])
      await post(a, 'set', { field, revision: 0, value: { ...value, ...bad } }, 400);
    await post(
      a,
      'set',
      { field: 'evidence-team-' + crypto.randomUUID(), revision: 0, value },
      400,
    );
    await post(a, 'set', { field, revision: 0, owner: 'team', value });
    expect((await post(b, 'read')).entries).toEqual([]);
    await post(b, 'set', { field, revision: 1, value }, 409);
    await post(a, 'set', { field, revision: 1, value: { ...value, title: 'Record' } });
    await post(a, 'set', { field, revision: 1, value }, 409);
    expect((await post(a, 'read')).entries).toEqual([
      { owner: 'A', field, revision: 2, value: { ...value, title: 'Record' } },
    ]);
  });
  it('isolates private opportunities and catches conflicting partner updates and invalid deals', async () => {
    const a = (await learner()).session_token,
      b = (await learner()).session_token;
    const team = crypto.randomUUID();
    await access(a, 'activate', await invite(team, 'A'));
    await access(b, 'activate', await invite(team, 'B'));
    const mine = 'opportunity-mine-' + crypto.randomUUID();
    const shared = 'opportunity-team-' + crypto.randomUUID();
    const value = {
      label: 'Example',
      problem: 'Broken link',
      date: start,
      lead: 'A',
      stage: 'Discovery',
      amount: 450.75,
      offer: 'Booking check',
      action: 'Confirm test window',
      response: 'Interested',
      note: '',
    };
    for (const invalid of [
      { stage: 'not a stage' },
      { date: '2027-02-29' },
      { amount: -2 },
      { amount: 3.123 },
      { response: 'Accepted' },
      { offer: '' },
      { lead: 'B' },
      { action: '  ' },
      { label: 'a'.repeat(71) },
    ])
      await post(a, 'set', { field: mine, value: { ...value, ...invalid }, revision: 0 }, 400);
    await post(a, 'set', { field: 'opportunity-team-123', value, revision: 0 }, 400);
    await post(a, 'set', {
      field: mine,
      owner: 'team',
      value: { ...value, secret: 'discard' },
      revision: 0,
    });
    await post(a, 'set', { field: shared, value, revision: 0 });
    expect((await post(b, 'read')).entries).toEqual([
      { field: shared, owner: 'team', value, revision: 1 },
    ]);
    const updated = { ...value, lead: 'B', stage: 'Won', response: 'Accepted' };
    await post(b, 'set', { field: shared, value: updated, revision: 1 });
    await post(a, 'set', { field: shared, value, revision: 1 }, 409);
    expect((await post(a, 'read')).entries).toEqual(
      expect.arrayContaining([
        { field: mine, owner: 'A', value, revision: 1 },
        { field: shared, owner: 'team', value: updated, revision: 2 },
      ]),
    );
  });
  it('keeps gap practice private and rejects invalid case numbers and stale changes', async () => {
    const a = (await learner()).session_token,
      b = (await learner()).session_token;
    const team = crypto.randomUUID();
    await access(a, 'activate', await invite(team, 'A'));
    await access(b, 'activate', await invite(team, 'B'));
    const answer = { stage: 2, affected: 6, fix: 1, brief: 'Check the order log.' };
    const submit = (value: unknown, status: number, field = 'gap-access') =>
      post(a, 'set', { field, value, revision: 0, owner: 'team' }, status);
    await submit(answer, 400, 'gap-unknown');
    for (const bad of [
      { stage: -1 },
      { stage: 4 },
      { affected: 1.4 },
      { affected: 201 },
      { fix: 3 },
      { brief: '  ' },
      { brief: 'x'.repeat(641) },
    ])
      await submit({ ...answer, ...bad }, 400);
    await submit({ ...answer, extra: 1 }, 200);
    await submit(answer, 409);
    expect((await post(b, 'read')).entries).toEqual([]);
    expect((await post(a, 'read')).entries).toEqual([
      { field: 'gap-access', owner: 'A', value: answer, revision: 1 },
    ]);
  });
  it('keeps capacity and follow-ups private per account and rejects invalid or stale plans', async () => {
    const a = (await learner()).session_token,
      b = (await learner()).session_token;
    const team = crypto.randomUUID();
    await access(a, 'activate', await invite(team, 'A'));
    await access(b, 'activate', await invite(team, 'B'));
    const budget = { available: 40, effort: 8, share: 600 };
    const follow = { date: '2027-01-04', action: 'Check in with buyer A' };
    const set = (field: string, value: unknown, status = 200) =>
      post(a, 'set', { field, value, revision: 0, owner: 'team' }, status);
    await set('capacity-0', { ...budget, effort: 0 }, 400);
    await set('capacity-0', { ...budget, share: -10 }, 400);
    await set('capacity-0', { ...budget, available: 999 }, 400);
    await set('capacity-6', budget, 400);
    await set('next-followup', { ...follow, date: '2027-02-29' }, 400);
    await set('next-followup', { ...follow, action: ' ' }, 400);
    await set('capacity-0', { ...budget, extra: 'ignored' });
    await set('next-followup', follow);
    await set('capacity-0', budget, 409);
    await set('next-followup', follow, 409);
    expect((await post(b, 'read')).entries).toEqual([]);
    await post(b, 'set', { field: 'capacity-0', revision: 0, value: { ...budget, available: 0 } });
    expect((await post(a, 'read')).entries).toEqual(
      expect.arrayContaining([
        { owner: 'A', field: 'capacity-0', revision: 1, value: budget },
        { owner: 'A', field: 'next-followup', revision: 1, value: follow },
      ]),
    );
    await post(a, 'set', { field: 'next-followup', revision: 1, value: { date: '', action: '' } });
    expect(JSON.stringify(await post(a, 'read'))).not.toContain(follow.action);
  });
  it('requires a reserved email, correct proof and a fresh one-time setup link', async () => {
    const a = (await learner()).session_token,
      b = (await learner()).session_token,
      c = (await learner()).session_token;
    const team = crypto.randomUUID(),
      one = await invite(team, 'A'),
      two = await invite(team, 'B');
    await post('', 'read', {}, 401);
    await access('', 'check', { ...one, address: two.address }, 401);
    await access('', 'check', one);
    await access('', 'activate', one, 401);
    await access(a, 'activate', one);
    await access(b, 'activate', one, 401);
    await access(a, 'activate', two, 401);
    await access(b, 'activate', two);
    await access('', 'login', { ...one, proof: two.proof }, 401);
    expect((await access('', 'login', { address: one.address, proof: one.proof })).wrapped).toBe(
      one.wrapped,
    );
    expect((await post(a, 'read')).seat).toBe('A');
    expect((await post(b, 'read')).seat).toBe('B');
    await post(b, 'calendar', { start: '2027-01-11', value: start }, 403);
    await post(a, 'calendar', { start: '2027-01-12', value: start }, 400);
    await post(a, 'calendar', { start: '2027-01-11', value: start });
    expect((await post(c, 'read')).seat).toBeNull();
    await post(c, 'set', { field: 'task-0', value: true, revision: 0 }, 403);
  });
  it('keeps office drafts private by seat, shares only team sheets and rejects stale writes', async () => {
    const a = (await learner()).session_token,
      b = (await learner()).session_token;
    const team = crypto.randomUUID();
    await access(a, 'activate', await invite(team, 'A'));
    await access(b, 'activate', await invite(team, 'B'));
    const value = { fields: ['one', 'two', 'three', 'four', 'five'] };
    await post(a, 'set', { field: 'office-mine-Offer', value, revision: 0, owner: 'team' });
    expect((await post(b, 'read')).entries).toEqual([]);
    await post(a, 'set', { field: 'office-team-Offer', value, revision: 0 });
    expect((await post(b, 'read')).entries).toEqual([
      { field: 'office-team-Offer', owner: 'team', revision: 1, value },
    ]);
    await post(b, 'set', { field: 'office-team-Offer', value, revision: 0 }, 409);
    await post(b, 'set', { field: 'office-team-Offer', value, revision: 1 });
    await post(b, 'set', { field: 'office-mine-Pricing', value, revision: 0 }, 400);
    await post(
      b,
      'set',
      {
        field: 'office-mine-Offer',
        value: { fields: ['a'.repeat(1501), '', '', '', ''] },
        revision: 0,
      },
      400,
    );
    await post(
      b,
      'set',
      { field: 'office-day-mine', value: { date: '2000-01-01', mask: 32 }, revision: 0 },
      400,
    );
    await post(b, 'set', { field: 'office-A-Offer', value, revision: 0 }, 400);
  });
  it('syncs across devices, hides private data, checks revisions and ignores owner spoofing', async () => {
    const secret = generateSyncKey();
    const first = await learner(secret),
      a = first.session_token,
      b = (await learner()).session_token,
      other = (await learner(secret)).session_token;
    const team = crypto.randomUUID();
    await access(a, 'activate', await invite(team, 'A'));
    await access(b, 'activate', await invite(team, 'B'));
    for (const [field, value] of Object.entries({
      'income-0-0': 350,
      'task-0': true,
      'joint-0': true,
      'note-0': 'private entry',
      'activity-0-0': 3,
    })) {
      await post(a, 'set', { field, value, revision: 0, owner: 'B' });
    }
    expect((await post(other, 'read')).entries).toHaveLength(5);
    expect((await post(b, 'read')).entries.map((e) => e.field).sort()).toEqual([
      'activity-0-0',
      'joint-0',
      'task-0',
    ]);
    await post(b, 'set', { field: 'task-0', value: true, revision: 0 });
    await post(b, 'set', { field: 'joint-0', value: false, revision: 0 }, 409);
    await post(b, 'set', { field: 'joint-0', value: false, revision: 1 });
    await post(a, 'set', { field: 'note-0', value: 'overwrite', revision: 0 }, 409);
    await post(a, 'set', { field: 'task-187', value: true, revision: 0 }, 400);
    await post(a, 'set', { field: 'joint-0', value: 'false', revision: 2 }, 400);
    const saved = await post(a, 'read');
    expect(saved.entries.filter((e) => e.field === 'task-0')).toHaveLength(2);
    expect(saved.entries.find((e) => e.field === 'joint-0')?.value).toBe(false);
    expect(saved.entries.find((e) => e.field === 'note-0')?.value).toBe('private entry');
    await env.DB.prepare("UPDATE devices SET revoked_at='revoked' WHERE device_id=?")
      .bind(first.device_id)
      .run();
    await post(a, 'read', {}, 401);
  });
  it('isolates portfolio drafts, lab decisions and replies between partners and preserves revisions', async () => {
    const key = generateSyncKey(),
      a = (await learner(key)).session_token,
      other = (await learner(key)).session_token,
      b = (await learner()).session_token;
    const team = crypto.randomUUID();
    await access(a, 'activate', await invite(team, 'A'));
    await access(b, 'activate', await invite(team, 'B'));
    const parts = ['Problem', 'Built', 'With', 'Evidence', 'Limits'];
    for (const [field, value] of [
      ['sample-25', { parts }],
      ['lab-4', { pick: 1, repair: -1 }],
      ['rehearsal-7', 'Private draft'],
    ]) {
      await post(a, 'set', { field, value, revision: 0, owner: 'team' });
      await post(other, 'set', { field, value, revision: 0 }, 409);
      expect((await post(other, 'read')).entries.find((e) => e.field === field)?.value).toEqual(
        value,
      );
      expect((await post(b, 'read')).entries.some((e) => e.field === field)).toBe(false);
    }
    await post(other, 'set', {
      field: 'sample-25',
      value: { parts: ['', '', '', '', ''] },
      revision: 1,
    });
    for (const [field, value] of [
      ['sample-26', { parts }],
      ['sample-0', { parts: ['private'] }],
      ['lab-3', { pick: 1, repair: 0 }],
      ['lab-4', { pick: 1, repair: 3 }],
      ['rehearsal-8', 'test'],
      ['rehearsal-0', ' '],
    ])
      await post(a, 'set', { field, value, revision: 0 }, 400);
  });
  it('keeps scored work private, rejects early retests and protects first attempts', async () => {
    const key = generateSyncKey(),
      a = (await learner(key)).session_token,
      other = (await learner(key)).session_token,
      b = (await learner()).session_token;
    const team = crypto.randomUUID();
    await access(a, 'activate', await invite(team, 'A'));
    await access(b, 'activate', await invite(team, 'B'));
    const save = (field: string, value: unknown, status = 200, revision = 0) =>
      post(a, 'set', { field, value, revision, owner: 'B' }, status);
    const record = { picks: [0, 1, 2, 1, 1], date: '2001-01-01' };
    const review = { marks: [2, 1, 1, 1, 0], blocked: false, feedback: 'Personal correction' };
    await save('diagnostic-1', record, 400);
    await save('diagnostic-0', { picks: [2, 2, 2, 2, 3] }, 400);
    await save('diagnostic-0', record);
    await save('diagnostic-0', record, 409, 1);
    await save('diagnostic-1', record, 400);
    await save('diagnostic-2', record, 400);
    await save('review-0', review, 400);
    await save('practice-20', { answer: 'A private answer', pick: 1 }, 400);
    await save('practice-0', { answer: 'A private answer', pick: 1 });
    await save('practice-0', { answer: 'A replacement', pick: 1 }, 409, 1);
    await save('review-0', review);
    await save('review-0', review, 409);
    expect((await post(other, 'read')).entries).toHaveLength(3);
    const partner = await post(b, 'read');
    expect(partner.entries).toEqual([]);
    expect(partner.members[0]).toMatchObject({ assessed: true, practices: 1 });
    expect(partner.members[1]).toMatchObject({ assessed: false, practices: 0 });
    await env.DB.prepare(
      "UPDATE career_entries SET value=json_set(value,'$.date','2020-01-01') WHERE team_id=? AND field='diagnostic-0'",
    )
      .bind(team)
      .run();
    await save('diagnostic-1', record);
    await save('diagnostic-2', record);
  });
  it('rejects expired setup links and throttles repeated password failures', async () => {
    const a = (await learner()).session_token;
    await access(a, 'activate', await invite(crypto.randomUUID(), 'A', true), 401);
    const one = await invite(crypto.randomUUID(), 'A');
    await access(a, 'activate', one);
    for (let i = 0; i < 10; i++) await access('', 'login', { ...one, proof: 'f'.repeat(64) }, 401);
    await access('', 'login', one, 401);
  });
});
