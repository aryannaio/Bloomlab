import { displayTime } from '../app/displayTime';
import { useState } from 'react';
import {
  assignmentLimit,
  coachingHistoryLimit,
  coachingPlan,
  validMeasurement,
  type CoachingPlan,
} from '@bloomlab/shared';
import {
  IconArrowRight,
  IconChat,
  Textarea,
  Input,
  Select,
  Button,
  Tabs,
} from '@bloomlab/design-system';
import { command, nameOf, plus, today, type Context } from './course';
import { coaching, journal, type Destination, type Focus } from './bloomiModel';
import { Explain } from '../content/Explain';
import { Compare, Progress, type Comparison } from './CoachingResults';
import { BloomiChat } from './BloomiChat';
import { practiceSteps } from './practiceSteps';
import s from './Bloomi.module.css';

type Props = { ctx: Context; go: (to: Destination, day?: number, team?: boolean) => void };
type Space = Props & { team: boolean };
type Notes = ReturnType<typeof journal>;
type Draft = { value: CoachingPlan; revision: number; closing: boolean; outcome: string };
function History({ ctx, plan }: { ctx: Context; plan: CoachingPlan }) {
  return (
    <div className={s.history}>
      <h3>Recent check-ins</h3>
      {!plan.history.length && (
        <p>Finish a commitment to keep your first takeaway here. Bloomi keeps the last six.</p>
      )}
      {plan.history.map((row, i) => (
        <details key={i} open={i === 0}>
          <summary>
            {displayTime(row.date, 'UTC', 'day')} · {nameOf(row.lead, ctx.course)}
          </summary>
          <p>{row.action}</p>
          <b>{row.outcome}</b>
        </details>
      ))}
    </div>
  );
}
function Editor({
  ctx,
  notes,
  team,
  draft,
  set,
  report,
}: {
  ctx: Context;
  notes: Notes;
  team: boolean;
  draft: Draft;
  set: (value?: Draft) => void;
  report: (v: string) => void;
}) {
  const { value, closing, outcome, revision } = draft;
  const [pair, compare] = useState<Comparison>({ measure: '', before: '', after: '' });
  const measurement = {
    measure: pair.measure,
    before: Number(pair.before),
    after: Number(pair.after),
  };
  const measuring = closing && !!pair.measure;
  const incomplete = measuring && (!pair.before || !pair.after || !validMeasurement(measurement));
  const { field, saved } = notes;
  const stale = (saved?.revision ?? 0) !== revision;
  const change = (patch: Partial<CoachingPlan>) => set({ ...draft, value: { ...value, ...patch } });
  async function save() {
    if (incomplete) return;
    const record = closing
      ? {
          ...value,
          action: '',
          date: '',
          history: [
            {
              date: today(),
              action: value.action,
              lead: value.lead,
              outcome,
              ...(measuring ? { measurement } : {}),
            },
            ...value.history,
          ].slice(0, coachingHistoryLimit),
        }
      : value;
    const clean = coachingPlan(record);
    if (!clean || stale || ctx.busy) return;
    const ok = await ctx.update(command(field, clean, saved));
    if (ok) set();
    report(
      ok
        ? team
          ? 'Saved for both partners.'
          : 'Saved privately.'
        : 'Could not confirm the save. Your draft is still here.',
    );
  }
  return (
    <form
      data-draft="pending"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      {closing ? (
        <>
          <p>{value.action}</p>
          <label>
            What happened? What will you try next?
            <Textarea
              standalone
              required
              maxLength={300}
              rows={4}
              value={outcome}
              onChange={(e) => set({ ...draft, outcome: e.target.value })}
            />
          </label>
          <Compare value={pair} change={compare} />
          <p>
            Keep an observation or a blocker. Closing this action adds it to the last six check-ins.
          </p>
        </>
      ) : (
        <>
          <label>
            Goal
            <Input
              standalone
              maxLength={160}
              value={value.goal}
              placeholder="What do you want to improve?"
              onChange={(e) => change({ goal: e.target.value })}
            />
          </label>
          <label>
            Skills and strengths
            <Textarea
              standalone
              rows={2}
              maxLength={300}
              placeholder="What can you deliver independently?"
              value={value.skills ?? ''}
              onChange={(e) => change({ skills: e.target.value })}
            />
          </label>
          <label>
            Decisions to remember
            <Textarea
              standalone
              rows={2}
              maxLength={300}
              placeholder="What did you decide, and why?"
              value={value.decisions ?? ''}
              onChange={(e) => change({ decisions: e.target.value })}
            />
          </label>
          <label>
            Next commitment
            <Textarea
              standalone
              rows={Math.max(3, Math.ceil(value.action.length / 30))}
              required
              maxLength={assignmentLimit}
              name="assignment"
              value={value.action}
              onChange={(e) => change({ action: e.target.value })}
            />
          </label>
          <label>
            Check-in date · Manila
            <Input
              standalone
              type="date"
              required
              min={today()}
              max="2099-12-31"
              value={value.date}
              onChange={(e) => change({ date: e.target.value })}
            />
          </label>
          {team && (
            <label>
              Owner
              <Select
                standalone
                value={value.lead}
                onChange={(e) => change({ lead: e.target.value === 'A' ? 'A' : 'B' })}
              >
                {(['A', 'B'] as const).map((k) => (
                  <option key={k} value={k}>
                    {nameOf(k, ctx.course)}
                  </option>
                ))}
              </Select>
            </label>
          )}
          <label>
            Time for a session
            <Select
              standalone
              value={value.minutes}
              onChange={(e) =>
                change({ minutes: Number(e.target.value) as CoachingPlan['minutes'] })
              }
            >
              {[15, 30, 60].map((n) => (
                <option key={n} value={n}>
                  {n} minutes
                </option>
              ))}
            </Select>
          </label>
        </>
      )}
      <p>
        {team ? 'Both partners can see and change this plan.' : 'Only you can see this plan.'} Leave
        out confidential details.
      </p>
      {stale && (
        <p role="alert">
          This plan changed elsewhere. Copy your edits and cancel to see the latest version.
        </p>
      )}
      <div className="cs-row">
        <Button
          type="submit"
          variant="primary"
          disabled={ctx.busy || stale || incomplete || !(closing ? outcome : value.action).trim()}
        >
          {team ? 'Save for both partners' : 'Save privately'}
        </Button>
        <Button
          type="button"
          disabled={ctx.busy}
          onClick={() => {
            set();
            report('');
          }}
        >
          Cancel edit
        </Button>
      </div>
    </form>
  );
}

function Commitments({
  ctx,
  team,
  notes,
  focus,
  draft,
  set,
}: {
  ctx: Context;
  team: boolean;
  notes: Notes;
  focus: Focus;
  draft: Draft | undefined;
  set: (v?: Draft) => void;
}) {
  const { plan, saved } = notes;
  const [message, report] = useState('');
  function begin(closing: boolean) {
    const action = plan.action || (focus.action.length <= assignmentLimit ? focus.action : '');
    const date = closing || plan.date >= today() ? plan.date : plus(today(), 1);
    report('');
    set({ revision: saved?.revision ?? 0, closing, outcome: '', value: { ...plan, action, date } });
  }
  return (
    <aside className={s.notes} aria-label="Coaching notebook">
      <small>{team ? 'Shared with both partners' : 'Your private notebook'}</small>
      <h3>{draft?.closing ? 'Record the outcome' : 'Next commitment'}</h3>
      {draft ? (
        <Editor {...{ ctx, team, notes, draft, set, report }} />
      ) : (
        <>
          {plan.goal && (
            <p>
              <b>Goal</b> · {plan.goal}
            </p>
          )}
          {(plan.skills || plan.decisions) && (
            <details>
              <summary>Coaching context</summary>
              {plan.skills && (
                <p>
                  <b>Skills</b> · {plan.skills}
                </p>
              )}
              {plan.decisions && (
                <p>
                  <b>Decisions</b> · {plan.decisions}
                </p>
              )}
            </details>
          )}
          {plan.action ? (
            <>
              <strong>{plan.action}</strong>
              <p>
                {nameOf(plan.lead, ctx.course)} · {plan.date}{' '}
                {plan.date < today() ? '· Overdue' : plan.date === today() ? '· Due today' : ''}
              </p>
            </>
          ) : (
            <p>Choose one action and a date. Bloomi will bring it back here when you return.</p>
          )}
          <div className="cs-row">
            {plan.action && (
              <Button variant="primary" onClick={() => begin(true)}>
                Check in
              </Button>
            )}
            <Button onClick={() => begin(false)}>
              {plan.action ? 'Edit plan' : 'Set a commitment'}
            </Button>
          </div>
        </>
      )}
      <span role="status">{message}</span>
      <Progress course={ctx.course} plan={plan} team={team} />
      <History ctx={ctx} plan={plan} />
    </aside>
  );
}

function Exercise({
  focus,
  minutes,
  onOpen,
  committed,
}: {
  focus: Focus;
  minutes: number;
  onOpen: () => void;
  committed: boolean;
}) {
  const [detail, show] = useState(false);
  const steps = practiceSteps(focus, committed);
  return (
    <div className={s.exercise}>
      <small>Guided practice · {minutes} min · No API credits</small>
      <h3>{focus.title}</h3>
      <p>
        <Explain>{focus.why}</Explain>
      </p>
      <div className={s.action}>
        <Explain>{focus.action}</Explain>
      </div>
      <Button aria-expanded={detail} onClick={() => show(!detail)}>
        {detail ? 'Hide steps' : 'Break it down'}
      </Button>
      {detail && (
        <ol>
          <li>
            <b>{minutes / 5} min</b> · {steps[0]}
          </li>
          <li>
            <b>{(minutes * 3) / 5} min</b> · {steps[1]}
          </li>
          <li>
            <b>{minutes / 5} min</b> · {steps[2]}
          </li>
        </ol>
      )}
      <p>
        <b>How to check</b> · <Explain>{focus.test}</Explain>
      </p>
      {!committed && (
        <Button variant="primary" onClick={onOpen}>
          {focus.button} <IconArrowRight size={15} />
        </Button>
      )}
    </div>
  );
}

function Session({ ctx, team, go }: Space) {
  const notes = journal(ctx.course, team);
  const { plan } = notes;
  const options = coaching(ctx.course, team, plan);
  const [draft, set] = useState<Draft>();
  function schedule(action: string) {
    if (draft || plan.action || ctx.busy) return;
    set({
      value: { ...plan, action, date: plus(today(), 1), lead: ctx.course.seat },
      revision: notes.saved?.revision ?? 0,
      closing: false,
      outcome: '',
    });
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLTextAreaElement>(
          '.career [aria-label="Coaching notebook"] textarea[name="assignment"]',
        )
        ?.focus(),
    );
  }
  const [topic, pick] = useState('Today');
  const focus: Focus = Object.entries(options).find(([key]) => key === topic)?.[1] ?? options.Today;
  return (
    <>
      <div className={s.topics} role="group" aria-label="Coaching focus">
        {Object.keys(options).map((key) => (
          <Button key={key} aria-pressed={topic === key} onClick={() => pick(key)}>
            {key === 'Portfolio' ? 'Work samples' : key}
          </Button>
        ))}
      </div>
      <div className={s.grid}>
        <div>
          <Exercise
            key={topic}
            focus={focus}
            minutes={plan.minutes}
            committed={topic === 'Today' && !!plan.action}
            onOpen={() => go(focus.to, focus.day, team)}
          />
          <Commitments {...{ ctx, team, notes, focus, draft, set }} />
        </div>
        <BloomiChat
          focus={focus}
          plan={plan}
          team={team}
          course={ctx.course}
          schedule={draft || plan.action || ctx.busy ? undefined : schedule}
        />
      </div>
    </>
  );
}
export function Bloomi({ ctx, go, initialTeam = false }: Props & { initialTeam?: boolean }) {
  const [team, share] = useState(initialTeam);
  function switchSpace(next: boolean) {
    if (
      next !== team &&
      !ctx.busy &&
      (!document.querySelector('.career [data-draft]') ||
        confirm('Discard unsaved edits and switch coaching spaces?'))
    )
      share(next);
  }
  return (
    <section className={s.bloomi} data-review-private aria-label="Bloomi coaching">
      <header className={s.hero}>
        <div className={s.mark} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <i key={n} style={{ transform: 'rotate(' + n * 60 + 'deg)' }} />
          ))}
        </div>
        <div>
          <small>
            <IconChat size={15} /> Bloomi · Business coach
          </small>
          <h2>
            {team
              ? 'Bloomwired check-in'
              : nameOf(ctx.course.seat, ctx.course) + '’s coaching session'}
          </h2>
        </div>
        <Tabs variant="segment" role="group" aria-label="Coaching space">
          <button aria-pressed={!team} onClick={() => switchSpace(false)}>
            Just me
          </button>
          <button aria-pressed={team} onClick={() => switchSpace(true)}>
            Bloomwired
          </button>
        </Tabs>
      </header>
      <Session key={String(team) + ctx.course.seat} {...{ ctx, team, go }} />
    </section>
  );
}
