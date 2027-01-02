import { BandArt, IconFlag } from '@bloomlab/design-system';
import { Button } from '@bloomlab/design-system';
import { useState } from 'react';
import {
  attempt,
  grade,
  intervalDays,
  nextRound,
  questions,
  reviewSession,
  tracks,
  type Attempt,
} from './assessment';
import { command, plus, today, sessionNumber, studyPlan, type Context } from './course';
import { lessons, references } from './lessons';

type Props = { ctx: Context; go: (index: number) => void };
const labels = ['Baseline', 'Day 7', 'Day 30'];
const advice = {
  Guided: 'Start with the worked example. Explain the decision back, then solve the new case.',
  Targeted: 'Try the case first. Compare the weakest step with the example, then correct it.',
  Stretch:
    'Solve the case and the harder variant before consulting the worked example. Lead the peer review.',
};

function Round({ ctx, round }: { ctx: Context; round: number }) {
  const [picks, set] = useState<number[]>([-1, -1, -1, -1, -1]);
  const complete = picks.filter((n) => n >= 0).length;
  return (
    <article data-review-private>
      <small>
        {labels[round]} ·{' '}
        {ctx.course.seat === 'A' ? 'Systems and operations' : 'Design and content'}
      </small>
      <h2>What would you do next?</h2>
      <p>
        Take 8–12 minutes on your own, before asking your partner or AI. Choose the best next action
        in each fictional case. Your first submission is saved for comparison.
      </p>
      <form
        data-draft={complete ? 'pending' : undefined}
        onSubmit={async (e) => {
          e.preventDefault();
          if (complete === 5 && (await ctx.update(command('diagnostic-' + round, { picks }))))
            window.scrollTo(0, 0);
        }}
      >
        {questions(round, ctx.course.seat).map((q, i) => (
          <fieldset key={i} className="cs-options" disabled={ctx.busy}>
            <legend>
              <small>
                {i + 1} / 5 · {tracks[i]}
              </small>
              {q.prompt}
            </legend>
            {q.options.map((label, j) => (
              <label key={j}>
                <b aria-hidden="true" className="cs-letter">
                  {String.fromCharCode(65 + j)}
                </b>
                <input
                  required
                  type="radio"
                  name={'item' + i}
                  checked={picks[i] === j}
                  onChange={() => set(picks.map((p, k) => (k === i ? j : p)))}
                />
                {label}
              </label>
            ))}
          </fieldset>
        ))}
        <div className="cs-row">
          <Button type="submit" variant="primary" disabled={ctx.busy || complete !== 5}>
            Save and see my results
          </Button>
          <span role="status">{complete} of 5 answered</span>
        </div>
      </form>
    </article>
  );
}
function Report({ ctx, go, round, record }: { round: number; record: Attempt } & Props) {
  const result = grade(round, ctx.course.seat, record.picks);
  const { path, points, weakest } = result;
  const { next } = studyPlan(ctx.course);
  const day = points === 10 ? 0 : reviewSession[weakest]!;
  return (
    <article data-review-private>
      <small>
        {labels[round]} · {record.date} · Private results
      </small>
      <h2>
        {points} / 10 · {path} practice
      </h2>
      {result.critical && (
        <p className="cs-caution">
          Safety review needed. Correct the flagged decision before moving to independent work,
          regardless of total points.
        </p>
      )}
      <p>{advice[path]}</p>
      <div className="cs-row">
        <Button variant="primary" onClick={() => go(next ?? 0)}>
          {next === undefined
            ? 'Review Session 1'
            : next === 0
              ? 'Start Session 1'
              : 'Continue to Session ' + sessionNumber(next)}
        </Button>
        {day !== 0 && (
          <Button onClick={() => go(day)}>Review {tracks[weakest]?.toLowerCase()}</Button>
        )}
      </div>
      <p>
        Each decision earns two points for a sound response, one for a partial response or zero for
        an unsupported or unsafe choice. Below six or a safety flag starts guided practice. Six or
        seven starts targeted practice. Eight or more opens stretch work.
      </p>
      {result.items.map((q, i) => (
        <details key={i} open={q.critical || undefined}>
          <summary>
            {tracks[i]} · {q.earned}/2{q.critical ? ' · Safety flag' : ''}
          </summary>
          <p>{q.prompt}</p>
          {q.earned !== 2 && <p>Your choice · {q.options[record.picks[i]!]}</p>}
          <p>
            <b>Best response</b> · {q.options[q.points.indexOf(2)]}
          </p>
          <p>{q.why}</p>
          <Button onClick={() => go(reviewSession[i]!)}>
            Review {lessons[[0, 5, 11, 16, 17][i]!]!.title}
          </Button>
        </details>
      ))}
      <p>
        This score measures judgment in five short scenarios. Use your actual work and the later
        checks to decide when you can perform independently.
      </p>
    </article>
  );
}
export function Diagnostic({ ctx, go }: Props) {
  const [round, choose] = useState(() => nextRound(ctx.course));
  const { next } = studyPlan(ctx.course);
  const record = attempt(ctx.course, round),
    first = attempt(ctx.course, 0);
  return (
    <>
      <div className="cs-banner">
        <div className="cs-art">
          <BandArt area="diagnostic" icon={IconFlag} />
        </div>
        <small>Career Studio / Diagnostic</small>
        <h2>Find your starting point</h2>
        <p>
          Both partners take the first check separately. Only completion and practice counts are
          shared. Your answers and scores stay private.
        </p>
        {!record && (
          <Button onClick={() => go(next ?? 0)}>
            {next === undefined
              ? 'Review Session 1'
              : 'Go straight to Session ' + sessionNumber(next) + ' →'}
          </Button>
        )}
      </div>
      <div className="cs-row">
        {labels.map((label, i) => {
          const due = first ? plus(first.date, intervalDays[i]!) : '';
          const saved = attempt(ctx.course, i);
          return (
            <Button
              key={label}
              disabled={i > 0 && (!first || due > today())}
              aria-pressed={i === round}
              onClick={() => {
                if (
                  i !== round &&
                  (!document.querySelector('.career [data-draft]') ||
                    confirm('Discard unsaved answers and switch checks?'))
                )
                  choose(i);
              }}
            >
              {label}
              {saved
                ? ' · ' + grade(i, ctx.course.seat, saved.picks).points + '/10'
                : due
                  ? ' · ' + due
                  : ''}
            </Button>
          );
        })}
      </div>
      {record ? (
        <Report ctx={ctx} record={record} round={round} go={go} />
      ) : (
        <Round key={round} ctx={ctx} round={round} />
      )}
      <p>
        Follow-ups open 7 and 30 calendar days after your baseline, in Philippine time. The
        questions change.{' '}
        <a href={references[0]!.url} target="_blank" rel="noreferrer">
          Why revisit a skill?
        </a>
      </p>
    </>
  );
}
