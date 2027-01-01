import {
  IconArrowRight,
  IconBolt,
  IconBook,
  IconChat,
  IconReport,
  IconSearch,
} from '@bloomlab/design-system';
import {
  at,
  command,
  money,
  nameOf,
  plus,
  sessionNumber,
  stamp,
  total,
  weeks,
  type Context,
} from './course';
import { measures, personalTarget, results } from './businessResults';
import { checklist, dailyPlan, type Move } from './dailyPlan';
import { CapacityTool, NextContact } from './PlanTools';
import { dueForMe } from './pipelineModel';
import { journal } from './bloomiModel';
import { useState } from 'react';
import { EntryField } from './Review';
import styles from './Dashboard.module.css';

type Navigate = (to: Move['to'] | 'due', day?: number) => void;
type Report = ReturnType<typeof results>;
const icons = [IconBolt, IconChat, IconSearch, IconBook, IconReport];
const finished = [
  'Worked on my assignment',
  'Prepared a client conversation',
  'Reviewed my skills',
  'Saved evidence',
  'Reviewed our progress',
];

function DailyList({
  ctx,
  plan,
  navigate,
}: {
  ctx: Context;
  plan: ReturnType<typeof dailyPlan>;
  navigate: Navigate;
}) {
  const { field, date, mask, entry } = checklist(ctx.course, false);
  const count = plan.moves.filter(({ slot }) => mask & (1 << slot)).length;
  const first = plan.moves.find((move) => !(mask & (1 << move.slot)));
  return (
    <section className={styles.card} aria-label="Daily plan">
      <div className={styles.row}>
        <h2>{plan.weekend ? 'Optional catch-up' : 'Today’s plan'}</h2>
        <b aria-live="polite">
          {count} of {plan.moves.length}
        </b>
      </div>
      <div className={styles.steps} aria-hidden="true">
        {plan.moves.map(({ slot }) => (
          <i key={slot} data-done={!!(mask & (1 << slot))} />
        ))}
      </div>
      <p>
        {count === plan.moves.length
          ? 'All done for today. Your next plan opens at midnight in Manila.'
          : plan.weekend
            ? 'Rest or pick one item. There’s no weekend quota.'
            : 'Start with the highlighted step. Checks sync with My office and reset at midnight in Manila.'}
      </p>
      {plan.moves.map((move) => {
        const checked = !!(mask & (1 << move.slot));
        const Icon = icons[move.slot]!;
        return (
          <div className={styles.move} key={move.slot} data-first={first === move}>
            <label>
              <input
                type="checkbox"
                disabled={ctx.busy}
                checked={checked}
                aria-label={checked ? finished[move.slot] : move.title}
                onChange={() =>
                  void ctx.update(command(field, { date, mask: mask ^ (1 << move.slot) }, entry))
                }
              />
              <span>{checked ? finished[move.slot] : move.title}</span>
              <Icon size={18} />
            </label>
            {!checked && (
              <div>
                <p>{move.text}</p>
                <button onClick={() => navigate(move.to, move.day)}>
                  {move.action} <IconArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        );
      })}
      <p>Only the Day plan checkboxes count toward course progress.</p>
    </section>
  );
}

function Income({ report, ctx }: { report: Report; ctx: Context }) {
  const [editing, edit] = useState(false);
  const pct = Math.min(100, Math.floor((report.sum * 100) / personalTarget));
  return (
    <>
      <div className={styles.income}>
        <div className={styles.row}>
          <strong>Your income</strong>
          <span>Private · USD</span>
        </div>
        <div className={styles.amount}>
          <div>
            <b>{report.received ? money(report.sum) : 'No entries'}</b>
            <span>of {money(personalTarget)} target</span>
          </div>
          <div
            className={styles.ring}
            role="img"
            aria-label={report.received ? pct + '% of income target' : 'No payments recorded'}
          >
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="42" />
              <circle cx="50" cy="50" r="42" pathLength="100" strokeDasharray={pct + ' 100'} />
            </svg>
            <strong>{report.received ? pct + '%' : '—'}</strong>
          </div>
        </div>
        <p>
          {!report.received
            ? 'Enter your share of payments received, including zero if needed.'
            : report.gap
              ? money(report.gap) + ' left to reach your goal.'
              : 'You reached your goal for this period.'}
        </p>
        <button
          aria-expanded={editing}
          onClick={() => {
            if (editing && document.querySelector('.' + styles.receipts + ' [data-draft]')) {
              document
                .querySelector<HTMLInputElement>('.' + styles.receipts + ' [data-draft] input')
                ?.focus();
              return;
            }
            edit(!editing);
          }}
        >
          {editing ? 'Hide income fields' : report.received ? 'Update income' : 'Add income'}{' '}
          <IconArrowRight size={16} />
        </button>
      </div>
      <div className={styles.receipts} hidden={!editing}>
        <p>
          Enter totals for this training month. Only include payments you received. Save each amount
          separately.
        </p>
        <EntryField
          ctx={ctx}
          field={'income-' + report.m + '-0'}
          label="Recurring payments"
          number
        />
        <EntryField ctx={ctx} field={'income-' + report.m + '-1'} label="Project payments" number />
      </div>
    </>
  );
}

function Pair({ ctx, shared, navigate }: { ctx: Context; shared?: number; navigate: Navigate }) {
  return (
    <div className={styles.pair}>
      <h3>Pair progress</h3>
      {ctx.course.members.map((m) => {
        const n = total(ctx.course, m.seat);
        return (
          <div key={m.seat}>
            <div className={styles.row}>
              <b>
                {m.name}
                {m.seat === ctx.course.seat ? ' (you)' : ''}
              </b>
              <span>{n} / 130</span>
            </div>
            <progress aria-label={m.name + ' completed sessions'} value={n} max={130} />
            <span>{m.assessed ? 'Diagnostic complete' : 'Diagnostic pending'}</span>
          </div>
        );
      })}
      {shared !== undefined && (
        <>
          <p>
            <strong>Shared step · Session {sessionNumber(shared)}</strong>
          </p>
          <p>{weeks[Math.floor(shared / 7)]!.days[shared % 7]![3]}</p>
          <button onClick={() => navigate('session', shared)}>Open shared step</button>
        </>
      )}
    </div>
  );
}

function Activity({ report, open }: { report: Report; open: () => void }) {
  return (
    <section className={styles.card} aria-label="Shared sales activity">
      <div className={styles.row}>
        <h2>Bloomwired activity</h2>
        <button onClick={open}>Log results</button>
      </div>
      <p>Shared totals for this training month. Count each conversation once.</p>
      <dl className={styles.metrics}>
        {measures.map((label, i) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{report.totals[i]?.toLocaleString('en-US')}</dd>
          </div>
        ))}
      </dl>
      <p>
        <b>Next step</b> · {report.tip}
      </p>
    </section>
  );
}

export function Dashboard({
  ctx,
  navigate,
  checkIn,
}: {
  ctx: Context;
  navigate: Navigate;
  checkIn?: (team: boolean) => void;
}) {
  const { course } = ctx;
  const plan = dailyPlan(course);
  const report = results(course, plan.week);
  const { date } = checklist(course, false);
  const pending = dueForMe(course, date);
  const reminders = [false, true].filter((team) => {
    const { plan } = journal(course, team);
    return plan.action && plan.date <= date && plan.lead === course.seat;
  });
  const first = pending[0];
  const period =
    date < course.start
      ? 'Upcoming'
      : date >= plus(course.start, 182)
        ? 'Last training month'
        : 'Training month ' + (report.m + 1);
  const open = () => navigate('results');
  return (
    <section className={styles.dashboard} aria-label="Business dashboard" data-review-private>
      <header>
        <div>
          <small>
            {at(date).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              timeZone: 'UTC',
            })}{' '}
            · Manila
          </small>
          <h2>{nameOf(course.seat, course)}’s dashboard</h2>
        </div>
        <div>
          <b>{course.seat === 'A' ? 'Systems & operations' : 'Design & content'}</b>
          <span>
            {period} · {stamp(course.start, report.first * 7)} –{' '}
            {stamp(course.start, report.end * 7 - 1)}
          </span>
        </div>
      </header>
      {checkIn && reminders.length > 0 && (
        <div className="cs-row" data-review-private>
          <b>Bloomi · Check-in due</b>
          {reminders.map((team) => (
            <button key={String(team)} onClick={() => checkIn(team)}>
              {team ? 'Review Bloomwired plan' : 'Review my commitment'}
            </button>
          ))}
        </div>
      )}
      <div className={styles.columns}>
        <DailyList ctx={ctx} plan={plan} navigate={navigate} />
        <div className={styles.side}>
          <div className={styles.moneyCard}>
            <Income key={'income-' + report.m} report={report} ctx={ctx} />
            <CapacityTool
              key={report.m}
              ctx={ctx}
              month={report.m}
              gap={report.gap}
              recorded={report.received}
            />
          </div>
          <NextContact ctx={ctx} />
          {first && (
            <div className={styles.contact}>
              <h3>Pipeline actions due · {pending.length}</h3>
              <strong>
                {first.entry.owner === 'team' ? 'Bloomwired' : 'My pipeline'} · {first.deal.label}
              </strong>
              <p>
                {first.deal.date} · {first.deal.action}
              </p>
              <button onClick={() => navigate('due')}>Open due actions</button>
            </div>
          )}
          <Pair ctx={ctx} shared={plan.shared} navigate={navigate} />
        </div>
      </div>
      <Activity report={report} open={open} />
    </section>
  );
}
