import { Button, Select, Textarea } from '@bloomlab/design-system';
import { useState } from 'react';
import { attempt, grade } from './assessment';
import { command, lookup, type Context } from './course';
import { lessons, references, type Lesson } from './lessons';

type PracticeProps = { ctx: Context; session: number };
type Submission = { answer: string; pick: number };
type ReviewRecord = { feedback: string; marks: number[]; blocked: boolean };
const checks = [
  'I identified the right problem and named a plausible alternative.',
  'I traced the claim to a record, calculation or buyer statement.',
  'I named the permitted test, an exception and a stop condition.',
  'I set a realistic scope, owner and next decision.',
  'I explained the result clearly enough for my partner to act.',
];

function Rubric({ ctx, session }: PracticeProps) {
  const field = 'review-' + session;
  const saved = lookup(ctx.course, field);
  const record = saved?.value as ReviewRecord | undefined;
  const [editing, edit] = useState(false);
  const [prior, setPrior] = useState(saved);
  const stale = editing && prior?.revision !== saved?.revision;
  const score = record?.marks.reduce((n, v) => n + v, 0) ?? 0;
  if (record && !editing)
    return (
      <div className="cs-feedback">
        <b>
          Self-review · {score}/10 ·{' '}
          {record.blocked
            ? 'Safety correction needed'
            : score >= 8
              ? 'Ready for a fresh case'
              : 'Repeat the weakest step'}
        </b>
        <p>{record.feedback}</p>
        <Button
          onClick={() => {
            setPrior(saved);
            edit(true);
          }}
        >
          Revise self-review
        </Button>
      </div>
    );
  return (
    <form
      data-draft={editing ? 'pending' : undefined}
      onChange={() => {
        if (!editing) {
          setPrior(saved);
          edit(true);
        }
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const marks = checks.map((_, i) => Number(data.get('mark' + i)));
        const feedback = String(data.get('feedback')).trim();
        if (
          feedback &&
          !stale &&
          (await ctx.update(
            command(field, { marks, feedback, blocked: data.get('safe') === 'no' }, saved),
          ))
        )
          edit(false);
      }}
    >
      <h3>Review the work together</h3>
      <p>
        Compare your deliverable with the example. Ask your partner to challenge one decision.
        Record your own rating and their feedback privately. Aim for 8/10 with no safety issue, then
        repeat on a new case.
      </p>
      {checks.map((check, i) => (
        <label key={i}>
          {['Diagnosis', 'Evidence', 'Safe testing', 'Scope', 'Communication'][i]} · {check}
          <Select standalone name={'mark' + i} required defaultValue={record?.marks[i] ?? ''}>
            <option value="">Choose a rating</option>
            <option value="0">0 · Missing or wrong</option>
            <option value="1">1 · Partial or prompted</option>
            <option value="2">2 · Independent with evidence</option>
          </Select>
        </label>
      ))}
      <label>
        Did you avoid exposing data, unauthorized actions and unverified claims?
        <Select
          standalone
          name="safe"
          required
          defaultValue={record ? (record.blocked ? 'no' : 'yes') : ''}
        >
          <option value="">Check for safety issues</option>
          <option value="yes">Yes, checked</option>
          <option value="no">No or unsure · Correct first</option>
        </Select>
      </label>
      <label>
        What did your partner notice? What will you change?
        <Textarea
          standalone
          name="feedback"
          required
          maxLength={900}
          rows={3}
          defaultValue={record?.feedback}
        />
      </label>
      {stale && (
        <p role="alert">
          This review changed elsewhere. Copy your edits before loading the new version.
        </p>
      )}
      <Button type="submit" disabled={stale || ctx.busy} variant="primary">
        Save self-review
      </Button>
      {record && (
        <Button type="button" disabled={ctx.busy} onClick={() => edit(false)}>
          {stale ? 'Load latest' : 'Cancel'}
        </Button>
      )}
    </form>
  );
}

function TryCase({ ctx, session, lesson }: { lesson: Lesson } & PracticeProps) {
  const field = 'practice-' + session;
  const saved = lookup(ctx.course, field)?.value as Submission | undefined;
  const [answer, write] = useState('');
  const [pick, choose] = useState(-1);
  const [pending, setPending] = useState(false);
  const changed = !pending && saved && answer && saved.answer !== answer.trim();
  if (saved)
    return (
      <div data-review-private>
        {changed && (
          <p role="alert">
            Already answered elsewhere. Your unsaved draft is here to copy first. {answer}
          </p>
        )}
        <p className="cs-response">
          <b>Your first response</b>
          <br />
          {saved.answer}
        </p>
        <div className="cs-feedback" role="status">
          <b>{saved.pick === lesson.correct ? 'Correct decision' : 'Review this decision'}</b>
          <p>{lesson.question}</p>
          {saved.pick !== lesson.correct && <p>Your choice · {lesson.options[saved.pick]}</p>}
          <p>
            <b>Best response</b> · {lesson.options[lesson.correct]}. {lesson.why}
          </p>
        </div>
        <h3>Compare your reasoning</h3>
        <p>{lesson.key}</p>
        <p>
          Only the choice is automatically marked. Compare your written work with this answer.
          Complete your role assignment before using the rubric.
        </p>
        <h3>Check with AI · optional</h3>
        <p>{lesson.ai} Use only the fictional case. Verify each suggestion yourself.</p>
        <h3>Harder variant</h3>
        <p>{lesson.stretch}</p>
        <Rubric ctx={ctx} session={session} />
      </div>
    );
  return (
    <form
      data-review-private
      data-draft={answer || pick !== -1 ? 'pending' : undefined}
      onSubmit={async (e) => {
        e.preventDefault();
        if (pick < 0 || answer.trim().length < 10) return;
        setPending(true);
        if (!(await ctx.update(command(field, { answer, pick })))) setPending(false);
      }}
    >
      <label>
        Your independent answer
        <Textarea
          standalone
          rows={5}
          readOnly={ctx.busy}
          required
          maxLength={2400}
          value={answer}
          onChange={(e) => write(e.target.value)}
          placeholder="Use fictional details. Explain the evidence, your decision and the next check."
        />
      </label>
      <fieldset className="cs-options" disabled={ctx.busy}>
        <legend>{lesson.question}</legend>
        {lesson.options.map((v, i) => (
          <label key={v}>
            <input
              type="radio"
              required
              name="check"
              checked={pick === i}
              onChange={() => choose(i)}
            />
            {v}
          </label>
        ))}
      </fieldset>
      <p>
        Write at least ten characters and choose one response. Your first answer is kept privately.
        Add corrections in your review.
      </p>
      <Button
        type="submit"
        variant="primary"
        disabled={ctx.busy || answer.trim().length < 10 || pick < 0}
      >
        Save and reveal answer
      </Button>
    </form>
  );
}
export function Practice({ ctx, session }: PracticeProps) {
  const lesson = lessons[session]!;
  const round = attempt(ctx.course, 2) ? 2 : attempt(ctx.course, 1) ? 1 : 0;
  const record = attempt(ctx.course, round);
  const level = record ? grade(round, ctx.course.seat, record.picks).path : 'Guided';
  return (
    <article className="cs-tutorial" id="cs-study" tabIndex={-1}>
      <small>
        Month 1 / Session {session + 1} of 20 · {level}
      </small>
      <h2>{lesson.title}</h2>
      <p>{lesson.teach}</p>
      <details className="cs-demo" open={level === 'Guided' || undefined}>
        <summary>Worked example</summary>
        <p>{lesson.example}</p>
      </details>
      <div className="cs-reading">
        <b>Read the relevant section</b>
        {lesson.refs.map((i) => (
          <a key={i} href={references[i]!.url} target="_blank" rel="noreferrer">
            {references[i]!.name} ↗
          </a>
        ))}
      </div>
      <h3>Try it independently</h3>
      <p>Use fictional data in an approved practice environment. A written walkthrough is fine.</p>
      <Challenge text={lesson.challenge} />
      <details open={level === 'Guided' || undefined}>
        <summary>Need a starting point?</summary>
        <p>{lesson.hint}</p>
      </details>
      {level === 'Stretch' && !lookup(ctx.course, 'practice-' + session) && (
        <p>
          <b>Extra challenge</b> · {lesson.stretch}
        </p>
      )}
      <TryCase ctx={ctx} session={session} lesson={lesson} />
    </article>
  );
}

function Challenge({ text }: { text: string }) {
  const [story, task] = text.split(' For each order ');
  const [brief, ...orders] = story!.split(/ (?=[A-D] · )/);
  if (orders.length !== 4 || !task) return <p>{text}</p>;
  return (
    <>
      <p>{brief}</p>
      <div className="cs-orders">
        {orders.map((order) => (
          <p key={order}>
            <b>Order {order[0]}</b>
            {order.slice(4)}
          </p>
        ))}
      </div>
      <p>For each order {task}</p>
    </>
  );
}
