import { HttpError, readJson } from './sync/handlers';
import {
  capacity,
  coachingPlan,
  evidenceKey,
  projectEvidence,
  followUp,
  gapAnswer,
  opportunity,
  opportunityKey,
  validSheet,
} from '@bloomlab/shared';
import { authenticate } from './sync/auth';
import schedule from '../../packages/shared/src/career-schedule.json';

const courseUnits = new Set(schedule.map((week) => week.id));
const courseCases = new Set(schedule.map((week) => week.exercise));

interface Member {
  team_id: string;
  seat: 'A' | 'B';
  display_name: string;
  learner_id: string;
}
interface Entry {
  owner: string;
  field: string;
  value: string;
  revision: number;
}
interface Input {
  action?: unknown;
  start?: unknown;
  field?: unknown;
  value?: unknown;
  revision?: unknown;
}

const dayMs = 86400000;
const manilaDate = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
const choice = (n: unknown) => Number.isInteger(n) && Number(n) >= 0 && Number(n) <= 2;
const lessonField = /^(practice|review)-([0-9]|1[0-9])$/;

function learningValue(field: string, value: unknown, revision: number) {
  if (!value || typeof value !== 'object') return fail('Complete the exercise first.');
  const { picks, answer, pick, marks, blocked, feedback } = value as Record<string, unknown>;
  if (field.startsWith('review-')) {
    if (
      !Array.isArray(marks) ||
      marks.length !== 5 ||
      !marks.every(choice) ||
      typeof blocked !== 'boolean' ||
      typeof feedback !== 'string' ||
      !feedback.trim() ||
      feedback.length > 900
    )
      return fail('Choose all five scores and add one correction.');
    return JSON.stringify({ marks, blocked, feedback: feedback.trim() });
  }
  if (revision !== 0) return fail('Your first attempt is already saved.', 409);
  if (field.startsWith('diagnostic-')) {
    if (!Array.isArray(picks) || picks.length !== 5 || !picks.every(choice))
      return fail('Answer all five questions.');
    return JSON.stringify({ picks, date: manilaDate() });
  }
  if (
    !choice(pick) ||
    typeof answer !== 'string' ||
    answer.trim().length < 10 ||
    answer.length > 2400
  )
    return fail('Write a short answer and choose a response.');
  return JSON.stringify({ pick, answer: answer.trim() });
}
const fail = (message: string, status = 400): never => {
  throw new HttpError(status, message);
};
function monday(value: unknown) {
  if (typeof value !== 'string' || !/^20\d\d-\d{2}-\d{2}$/.test(value))
    return fail('Choose a Monday.');
  const date = new Date(value + 'T12:00Z');
  if (date.getUTCDay() !== 1 || date.toISOString().slice(0, 10) !== value)
    return fail('Choose a Monday.');
  return value;
}

function entry(body: Input, member: Member) {
  const { field, value, revision } = body;
  if (
    typeof field !== 'string' ||
    typeof revision !== 'number' ||
    !Number.isSafeInteger(revision) ||
    revision < 0
  )
    return fail('Refresh this entry.');
  if (/^diagnostic-[012]$/.test(field) || lessonField.test(field)) {
    return { field, owner: member.seat, revision, value: learningValue(field, value, revision) };
  }
  if (/^sample-(?:[0-9]|1[0-9]|2[0-5])$/.test(field)) {
    const parts = (value as { parts?: unknown } | null)?.parts;
    if (
      !Array.isArray(parts) ||
      parts.length !== 5 ||
      !parts.every((p) => typeof p === 'string' && p.length <= 640)
    )
      return fail('Use five short sections for your sample.');
    return { field, owner: member.seat, revision, value: JSON.stringify({ parts }) };
  }
  if (/^lab-(?:[4-9]|1[0-9]|2[0-5])$/.test(field)) {
    const { pick, repair } = (value ?? {}) as Record<string, unknown>;
    if (!choice(pick) || !(repair === -1 || choice(repair)))
      return fail('Check both case decisions.');
    return { field, owner: member.seat, revision, value: JSON.stringify({ pick, repair }) };
  }
  if (/^rehearsal-[0-7]$/.test(field)) {
    if (typeof value !== 'string' || value.length > 1200 || !value.trim())
      return fail('Write a short buyer reply.');
    return { field, owner: member.seat, revision, value: JSON.stringify(value.trim()) };
  }
  if (/^gap-(access|mobile|followup)$/.test(field)) {
    const answer = gapAnswer(value);
    if (!answer) return fail('Check the case decisions and write a short explanation.');
    return { field, owner: member.seat, revision, value: JSON.stringify(answer) };
  }
  if (field === 'next-followup' || /^capacity-[0-5]$/.test(field)) {
    const plan = field === 'next-followup' ? followUp(value) : capacity(value);
    if (!plan) return fail('Check your planning details before saving.');
    return { field, owner: member.seat, revision, value: JSON.stringify(plan) };
  }
  if (field === 'office-day-team' || field === 'office-day-mine') {
    const { date, mask } = (value ?? {}) as Record<string, unknown>;
    if (
      date !== manilaDate() ||
      typeof mask !== 'number' ||
      !Number.isInteger(mask) ||
      mask < 0 ||
      mask > 31
    )
      return fail('Refresh today’s checklist and try again.');
    return {
      field,
      owner: field === 'office-day-team' ? 'team' : member.seat,
      revision,
      value: JSON.stringify({ date, mask }),
    };
  }
  if (field === 'bloomi-mine' || field === 'bloomi-team') {
    const plan = coachingPlan(value);
    const shared = field === 'bloomi-team';
    if (
      !plan ||
      (!shared &&
        (plan.lead !== member.seat || plan.history.some((row) => row.lead !== member.seat)))
    )
      return fail('Check your goal, next action and review date.');
    return { field, owner: shared ? 'team' : member.seat, revision, value: JSON.stringify(plan) };
  }
  if (evidenceKey.test(field)) {
    const record = projectEvidence(value);
    if (!record) return fail('Add a project title and check the length of your notes.');
    return { field, owner: member.seat, revision, value: JSON.stringify(record) };
  }
  const dealKey = opportunityKey.exec(field);
  if (dealKey) {
    const deal = opportunity(value);
    const owner = dealKey[1] === 'team' ? 'team' : member.seat;
    if (!deal || (owner !== 'team' && deal.lead !== member.seat))
      return fail('Check the opportunity, owner and next step before saving.');
    return { field, owner, revision, value: JSON.stringify(deal) };
  }
  const sheet = /^office-(team|mine)-([A-Za-z]+)$/.exec(field);
  if (sheet) {
    if (!validSheet(sheet[2]!, value)) return fail('Check the office fields before saving.');
    return {
      field,
      owner: sheet[1] === 'team' ? 'team' : member.seat,
      revision,
      value: JSON.stringify({ fields: value.fields }),
    };
  }
  const [type, day, col] = field.split('-');
  const index = Number(day);
  const daily = index < 182 && index % 7 < 5;
  const valid =
    (/^(task|joint)-\d{1,3}$/.test(field) && daily && typeof value === 'boolean') ||
    (/^note-\d{1,3}$/.test(field) &&
      index < 182 &&
      typeof value === 'string' &&
      value.length <= 2400) ||
    (/^(sales|reflection-[0-5])$/.test(field) &&
      typeof value === 'string' &&
      value.length <= 2400) ||
    (/^income-[0-5]-[01]$/.test(field) &&
      typeof value === 'number' &&
      value >= 0 &&
      value <= 10000000 &&
      Number.isFinite(value)) ||
    (/^activity-\d{1,2}-[0-5]$/.test(field) &&
      index < 26 &&
      typeof value === 'number' &&
      value >= 0 &&
      value <= 1000000 &&
      Number.isFinite(value) &&
      (col === '5' || Number.isInteger(value)));
  if (!valid) return fail('Check the entry and try again.');
  return {
    field,
    owner: type === 'joint' || type === 'activity' ? 'team' : member.seat,
    revision,
    value: JSON.stringify(value),
  };
}
async function save(db: D1Database, member: Member, body: Input) {
  const { field, owner, revision, value } = entry(body, member);
  if (field.startsWith('review-') || /^diagnostic-[12]$/.test(field)) {
    const review = field.startsWith('review-');
    const prior = await db
      .prepare('SELECT value FROM career_entries WHERE team_id=? AND owner=? AND field=?')
      .bind(member.team_id, owner, review ? field.replace('review-', 'practice-') : 'diagnostic-0')
      .first<{ value: string }>();
    if (!prior) return fail('Save the first attempt before continuing.');
    if (!review) {
      const elapsed = Date.parse(manilaDate()) - Date.parse(JSON.parse(prior.value).date);
      if (elapsed < (field === 'diagnostic-1' ? 7 : 30) * dayMs)
        return fail('This follow-up opens on the date shown in your diagnostic.');
    }
  }
  const statement =
    revision === 0
      ? db
          .prepare(
            'INSERT OR IGNORE INTO career_entries(team_id,owner,field,value) VALUES (?,?,?,?)',
          )
          .bind(member.team_id, owner, field, value)
      : db
          .prepare(
            'UPDATE career_entries SET value=?,revision=revision+1 WHERE team_id=? AND owner=? AND field=? AND revision=?',
          )
          .bind(value, member.team_id, owner, field, revision);
  const result = await statement.run();
  if (!result.meta.changes)
    fail('This item changed on another device. Check its latest value before saving again.', 409);
}

async function summary(db: D1Database, person: Member) {
  const [units, cases, learning] = await db.batch<{ id: string }>([
    db
      .prepare(
        "SELECT DISTINCT json_extract(payload,'$.source.id') AS id FROM skill_evidence WHERE learner_id=? AND deleted_at IS NULL AND json_extract(payload,'$.kind')='exposure' AND json_extract(payload,'$.source.type')='learning_unit'",
      )
      .bind(person.learner_id),
    db
      .prepare(
        "SELECT DISTINCT json_extract(payload,'$.exercise_id') AS id FROM exercise_attempts WHERE learner_id=? AND deleted_at IS NULL AND json_extract(payload,'$.completed_at') IS NOT NULL",
      )
      .bind(person.learner_id),
    db
      .prepare(
        "SELECT field AS id FROM career_entries WHERE team_id=? AND owner=? AND (field='diagnostic-0' OR field LIKE 'practice-%')",
      )
      .bind(person.team_id, person.seat),
  ]);
  const ids = (rows: { id: string }[], allowed: Set<string>) =>
    rows.map((row) => row.id).filter((id) => allowed.has(id));
  return {
    name: person.display_name,
    seat: person.seat,
    assessed: learning?.results.some((row) => row.id === 'diagnostic-0') ?? false,
    practices: learning?.results.filter((row) => row.id.startsWith('practice-')).length ?? 0,
    units: ids(units?.results ?? [], courseUnits),
    attempts: ids(cases?.results ?? [], courseCases),
  };
}
async function view(db: D1Database, member: Member) {
  const team = member.team_id;
  const [info, people, entries] = await db.batch<Record<string, unknown>>([
    db.prepare('SELECT start_date FROM career_teams WHERE id=?').bind(team),
    db.prepare('SELECT * FROM career_members WHERE team_id=? ORDER BY seat').bind(team),
    db
      .prepare(
        "SELECT owner,field,value,revision FROM career_entries WHERE team_id=? AND (owner IN ('team',?) OR field LIKE 'task-%')",
      )
      .bind(team, member.seat),
  ]);
  const members = await Promise.all(
    ((people?.results ?? []) as unknown as Member[]).map((row) => summary(db, row)),
  );
  return {
    seat: member.seat,
    start: info?.results[0]?.start_date,
    members,
    entries: ((entries?.results ?? []) as unknown as Entry[]).map((row) => ({
      ...row,
      value: JSON.parse(row.value),
    })),
  };
}
async function run(db: D1Database, id: string, body: Input) {
  const me = await db
    .prepare('SELECT * FROM career_members WHERE learner_id=?')
    .bind(id)
    .first<Member>();
  if (!me && body.action === 'read') return { seat: null };
  if (!me) return fail('Use your private account setup link first.', 403);
  if (body.action === 'set') await save(db, me, body);
  else if (body.action === 'calendar') {
    if (me.seat !== 'A') return fail('Only the course creator can adjust the calendar.', 403);
    const r = await db
      .prepare('UPDATE career_teams SET start_date=? WHERE id=? AND start_date=?')
      .bind(monday(body.start), me.team_id, monday(body.value))
      .run();
    if (!r.meta.changes) return fail('The start date changed. Refresh and try again.', 409);
  } else if (body.action !== 'read') return fail('Unknown course action.');
  return view(db, me);
}

export async function career(request: Request, db: D1Database) {
  const reply = (data: unknown, status = 200) =>
    Response.json(data, { status, headers: { 'cache-control': 'private, no-store' } });
  try {
    if (request.method !== 'POST') return reply({ error: 'Use the course dashboard.' }, 405);
    const session = await authenticate(request, db);
    if (!session) return reply({ error: 'Reconnect your learner account in Sync.' }, 401);
    const body = await readJson<Input>(request);
    if (!body || typeof body !== 'object') return fail('Check the request.');
    return reply(await run(db, session.learnerId, body));
  } catch (error) {
    if (error instanceof HttpError) return reply({ error: error.message }, error.status);
    return reply({ error: 'Could not sync the course. Refresh before trying again.' }, 500);
  }
}
