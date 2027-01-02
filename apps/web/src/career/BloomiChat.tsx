import { Button, Textarea } from '@bloomlab/design-system';
import { useState } from 'react';
import type { CoachingPlan, CoachingMode, CoachReview, Desk } from '@bloomlab/shared';
import { CoachPractice } from './CoachPractice';
import { practiceRecord } from './recommend';
import { resultLine } from './bloomiModel';
import { Explain } from '../content/Explain';
import { attempt, grade, tracks } from './assessment';
import type { Course } from './course';
import { useReview } from './useReview';
import { reviewCopy } from './coachModel';
import type { Focus } from './bloomiModel';
import s from './Bloomi.module.css';

type Turn = { sent: string; reply: CoachReview };
function Advice({ reply, mode }: { reply: CoachReview; mode?: CoachingMode }) {
  const buyer = mode === 'buyer';
  const lines = reply.observation.split('\n');
  const math = lines.filter((line) => /^(?:\$.* costs = |(?:You|Partner) \(\d+%\) · )/.test(line));
  const answer = lines.filter((line) => !math.includes(line)).join('\n');
  return (
    <div className={s.advice}>
      <p className={s.lines}>
        <b>{buyer ? 'Client replies' : mode === 'review' ? 'Work review' : 'Short answer'}</b>
        <Explain>{buyer ? reply.question : answer}</Explain>
      </p>
      {math.length > 0 && (
        <details>
          <summary>Show the math</summary>
          <p className={s.lines}>{math.join('\n')}</p>
        </details>
      )}
      {buyer ? (
        <details>
          <summary>Coach’s feedback</summary>
          <p>
            <Explain>{answer}</Explain>
          </p>
        </details>
      ) : (
        <p className={s.lines}>
          <b>Think about this</b>
          <Explain>{reply.question}</Explain>
        </p>
      )}
      <details>
        <summary>{mode === 'review' ? 'Suggested edit' : 'See an example'}</summary>
        <p className={s.example}>
          <Explain>{reply.revision}</Explain>
        </p>
      </details>
      <details>
        <summary>{mode === 'review' ? 'How to verify' : 'Try it yourself'}</summary>
        <p className={s.lines}>
          <Explain>{reply.test}</Explain>
        </p>
      </details>
    </div>
  );
}

function Composer({
  desk,
  mode,
  initial,
  done,
  close,
  schedule,
}: {
  desk: Desk;
  mode?: CoachingMode;
  initial: string;
  done: (turn: Turn) => void;
  close: () => void;
  schedule: ((text: string) => void) | undefined;
}) {
  const [text, write] = useState(initial);
  const [consent, approve] = useState(false);
  const { phase, prepare, send, notice, review } = useReview(desk, mode ?? true);
  const busy = phase === 'checking' || phase === 'sending';
  const ready = phase === 'ready' || phase === 'sending';
  const valid = !!text.trim() && text.length <= 4500;
  if (review)
    return (
      <div role="status">
        <details>
          <summary>What I sent</summary>
          <p className={s.lines}>{text}</p>
        </details>
        <Advice reply={review} mode={mode} />
        {desk === 'Pricing' && <p>Check the hours, costs and agreed work before quoting.</p>}
        <div className="cs-row">
          <Button variant="primary" onClick={() => done({ sent: text, reply: review })}>
            {mode === 'buyer' ? 'Reply to client' : 'Ask a follow-up'}
          </Button>
          {schedule && <Button onClick={() => schedule(review.test)}>Plan this assignment</Button>}
          <Button onClick={close}>End conversation</Button>
        </div>
        <p>
          {schedule
            ? 'Review the assignment and check-in date before saving.'
            : 'Your notebook has an open commitment or draft. Review it before planning another assignment.'}
        </p>
      </div>
    );
  return (
    <div data-draft={busy || mode || text !== initial ? 'pending' : undefined}>
      <label>
        Message to Bloomi
        <Textarea
          standalone
          rows={6}
          value={text}
          readOnly={busy}
          onChange={(e) => {
            write(e.target.value);
            approve(false);
          }}
        />
      </label>
      <p>
        {text.length.toLocaleString()} / 4,500 characters.{' '}
        {text.length > 4500 ? 'Shorten the message. ' : ''}Use anonymous examples. Remove client
        details, links and private numbers.
      </p>
      {notice && <p role="status">{notice}</p>}
      {ready && (
        <label className="cs-check">
          <input
            type="checkbox"
            checked={consent}
            disabled={busy}
            onChange={(e) => approve(e.target.checked)}
          />
          Send only this message and the {desk === 'Portfolio' ? 'Work samples' : desk} topic
          {mode === 'buyer' ? ' (client practice)' : mode === 'review' ? ' (work review)' : ''} to
          Anthropic for one AI reply using my budget.
        </label>
      )}
      <div className="cs-row">
        {ready ? (
          <Button
            variant="primary"
            disabled={busy || !consent || !valid}
            onClick={() => void send(text)}
          >
            {busy ? 'Thinking…' : 'Ask Bloomi'}
          </Button>
        ) : (
          <Button
            disabled={busy || !valid}
            variant="primary"
            onClick={() => {
              approve(false);
              void prepare();
            }}
          >
            {busy ? 'Checking…' : 'Check AI availability'}
          </Button>
        )}
        <a href="/settings/ai" target="_blank" rel="noopener">
          AI settings ↗
        </a>
        <Button disabled={busy} onClick={close}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function practiceSummary(course: Course) {
  for (const round of [2, 1, 0]) {
    const record = attempt(course, round);
    if (!record) continue;
    const { items } = grade(round, course.seat, record.picks);
    return tracks.map((track, i) => track + ' ' + items[i]!.earned + '/2').join(', ');
  }
  return 'Not assessed';
}
function suggestedText(focus: Focus, plan: CoachingPlan, team: boolean, course: Course) {
  const systems = course.seat === 'A';
  const role = team
    ? 'We run a two-person studio.'
    : systems
      ? 'I work on business systems and automation.'
      : 'I work on websites, design and content.';
  const recent = plan.history
    .slice(0, 3)
    .map(
      (row) =>
        row.action +
        ' → ' +
        row.outcome +
        (row.measurement ? ' · ' + resultLine(row.measurement) : ''),
    )
    .join(' | ');
  return reviewCopy(
    'Mentor',
    [
      'Background',
      'Skills',
      'Decisions',
      ...(team ? [] : ['Practice scores']),
      'Goal',
      'Current task',
      'Recent check-ins (newest first)',
      'My question',
    ],
    [
      role,
      plan.skills || 'Not specified',
      plan.decisions || 'None recorded',
      ...(team
        ? []
        : [
            [practiceSummary(course), practiceRecord(course).repeat?.why]
              .filter(Boolean)
              .join(' · '),
          ]),
      plan.goal || 'Still deciding',
      focus.to === 'results' && focus.desk === 'Mentor' && !plan.action
        ? focus.why + ' ' + focus.action
        : focus.action,
      recent || 'No outcome yet',
      'What should I test in ' +
        plan.minutes +
        ' minutes? Challenge one assumption and explain how to tell if I am wrong.',
    ],
  );
}
export function BloomiChat({
  focus,
  plan,
  team,
  course,
  schedule,
}: {
  focus: Focus;
  plan: CoachingPlan;
  team: boolean;
  course: Course;
  schedule: ((text: string) => void) | undefined;
}) {
  const [session, set] = useState<{
    mode?: CoachingMode;
    desk: Desk;
    title: string;
    initial: string;
    turns: Turn[];
  }>();
  function start(initial: string, desk = focus.desk, mode?: CoachingMode) {
    set({ desk, mode, title: focus.title, initial, turns: [] });
  }
  function close() {
    if (confirm('Clear this conversation? Save any takeaway separately first.')) set(undefined);
  }
  function follow(turn: Turn) {
    if (!session) return;
    const { sent, reply } = turn;
    const previous = sent
      .replace(/^Previous message\n/, '')
      .split('\nBloomi’s feedback\n')
      .map((part, i) => (i ? part.split('My answer or next question\n').at(-1) : part))
      .join('\n')
      .trim();
    const history =
      session.mode && previous.length > 1700
        ? previous.slice(0, 220) + '\n[…]\n' + previous.slice(-1450)
        : previous.slice(-1700);
    const initial = [
      'Previous message',
      history,
      'Bloomi’s feedback',
      reply.observation,
      reply.revision,
      reply.test,
      reply.question,
      'My answer or next question',
      '',
    ].join('\n');
    set({ ...session, initial, turns: [...session.turns, turn] });
  }
  return (
    <section className={s.chat} aria-label="Optional AI conversation">
      <small>
        Private · Optional Claude API
        {session ? ' · ' + (session.desk === 'Portfolio' ? 'Work samples' : session.desk) : ''}
      </small>
      <h3>
        {session?.mode === 'buyer'
          ? 'Client practice'
          : session?.mode === 'review'
            ? 'Review my work'
            : 'Talk it through with Bloomi'}
      </h3>
      {!session && <p>Each reply uses credits. Chats clear when you leave.</p>}
      {!session ? (
        <CoachPractice start={start}>
          <p>
            {team
              ? 'Context includes shared notes only.'
              : 'Context includes your plan, scores and up to three check-ins.'}{' '}
            Review before sending.
          </p>
          <div className="cs-row">
            <Button onClick={() => start(suggestedText(focus, plan, team, course))}>
              Preview with context
            </Button>
            <Button onClick={() => start('')}>Start blank</Button>
          </div>
        </CoachPractice>
      ) : (
        <>
          {!session.mode && session.title !== focus.title && (
            <p role="status">
              You’re still discussing “{session.title}”. Finish this conversation before starting a
              new topic.
            </p>
          )}
          {session.turns.map(({ sent, reply }, i) => (
            <details key={i}>
              <summary>Exchange {i + 1}</summary>
              <p className={s.lines}>{sent}</p>
              <Advice reply={reply} mode={session.mode} />
            </details>
          ))}
          <Composer
            key={session.turns.length}
            {...session}
            done={follow}
            close={close}
            schedule={schedule}
          />
        </>
      )}
    </section>
  );
}
