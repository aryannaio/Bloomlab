import { useState } from 'react';
import type { CoachingPlan, CoachReview, Desk } from '@bloomlab/shared';
import { useReview } from './useReview';
import { reviewCopy } from './coachModel';
import type { Focus } from './bloomiModel';
import s from './Bloomi.module.css';

type Turn = { sent: string; reply: CoachReview };
const labels = {
  observation: 'My read',
  question: 'A question for you',
  revision: 'Try this',
  test: 'How to check',
};
function Advice({ reply }: { reply: CoachReview }) {
  return (
    <div className={s.advice}>
      {(Object.keys(labels) as (keyof CoachReview)[]).map((k) => (
        <p key={k}>
          <b>{labels[k]}</b> {reply[k]}
        </p>
      ))}
    </div>
  );
}

function Composer({
  desk,
  initial,
  done,
  close,
}: {
  desk: Desk;
  initial: string;
  done: (turn: Turn) => void;
  close: () => void;
}) {
  const [text, write] = useState(initial);
  const [consent, approve] = useState(false);
  const { phase, prepare, send, notice, review } = useReview(desk, true);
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
        <Advice reply={review} />
        <div className="cs-row">
          <button className="cs-main" onClick={() => done({ sent: text, reply: review })}>
            Ask a follow-up
          </button>
          <button onClick={close}>End conversation</button>
        </div>
        <p>Save a takeaway in your check-in if you want to revisit it.</p>
      </div>
    );
  return (
    <div data-draft={busy || text !== initial ? 'pending' : undefined}>
      <label>
        Message to Bloomi
        <textarea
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
          Send only this message and the {desk} topic to Anthropic for one AI reply using my budget.
        </label>
      )}
      <div className="cs-row">
        {ready ? (
          <button
            className="cs-main"
            disabled={busy || !consent || !valid}
            onClick={() => void send(text)}
          >
            {busy ? 'Thinking…' : 'Ask Bloomi'}
          </button>
        ) : (
          <button
            disabled={busy || !valid}
            className="cs-main"
            onClick={() => {
              approve(false);
              void prepare();
            }}
          >
            {busy ? 'Checking…' : 'Check AI availability'}
          </button>
        )}
        <a href="/settings/ai" target="_blank" rel="noopener">
          AI settings ↗
        </a>
        <button disabled={busy} onClick={close}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function suggestedText(focus: Focus, plan: CoachingPlan, team: boolean, systems: boolean) {
  const role = team
    ? 'We run a two-person studio.'
    : systems
      ? 'I work on business systems and automation.'
      : 'I work on websites, design and content.';
  const last = plan.history[0];
  return reviewCopy(
    'Mentor',
    ['Background', 'Goal', 'Current task', 'Last check-in', 'My question'],
    [
      role,
      plan.goal || 'Still deciding',
      focus.to === 'results' && focus.desk === 'Mentor' && !plan.action
        ? focus.why + ' ' + focus.action
        : focus.action,
      last ? last.action + ' → ' + last.outcome : 'No outcome yet',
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
  systems,
}: {
  focus: Focus;
  plan: CoachingPlan;
  team: boolean;
  systems: boolean;
}) {
  const [session, set] = useState<{ desk: Desk; title: string; initial: string; turns: Turn[] }>();
  function start(initial: string) {
    set({ desk: focus.desk, title: focus.title, initial, turns: [] });
  }
  function close() {
    if (confirm('Clear this conversation? Save any takeaway separately first.')) set(undefined);
  }
  function follow(turn: Turn) {
    if (!session) return;
    const { sent, reply } = turn;
    const initial = [
      'Previous message',
      sent.slice(-1350),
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
      <small>Private · Optional Claude API{session ? ' · ' + session.desk : ''}</small>
      <h3>Talk it through with Bloomi</h3>
      <p>
        Full mode uses API credits. Preview each message before sending. This conversation clears
        when you leave. Only saved check-ins carry over.
      </p>
      {!session ? (
        <div className="cs-row">
          <button onClick={() => start(suggestedText(focus, plan, team, systems))}>
            Preview with context
          </button>
          <button onClick={() => start('')}>Start blank</button>
        </div>
      ) : (
        <>
          {session.title !== focus.title && (
            <p role="status">
              You’re still discussing “{session.title}”. Finish this conversation before starting a
              new topic.
            </p>
          )}
          {session.turns.map(({ sent, reply }, i) => (
            <details key={i}>
              <summary>Exchange {i + 1}</summary>
              <p className={s.lines}>{sent}</p>
              <Advice reply={reply} />
            </details>
          ))}
          <Composer key={session.turns.length} {...session} done={follow} close={close} />
        </>
      )}
    </section>
  );
}
