import { Button } from '@bloomlab/design-system';
import { useState } from 'react';
import { command, lookup, type Context } from './course';
import { labs, studySources } from './labs';

export interface Trial {
  pick: number;
  repair: number;
}
export function FieldLab({ ctx, week, day }: { ctx: Context; week: number; day: number }) {
  const lab = labs[week - 4]!;
  const source = studySources[lab.source]!;
  const field = 'lab-' + week;
  const saved = lookup(ctx.course, field);
  const last = saved?.value as Trial | undefined;
  const [trial, change] = useState<{ pick: number; repair: number; revision: number }>();
  const pick = trial?.pick ?? last?.pick;
  const repair = trial?.repair ?? last?.repair;
  const right = pick === lab.fault;
  const solved = right && repair === lab.fix;
  const stale = trial && trial.revision !== (saved?.revision ?? 0);
  function choose(i: number) {
    change({ pick: i, repair: -1, revision: trial?.revision ?? saved?.revision ?? 0 });
  }
  return (
    <article
      data-review-private
      data-draft={trial ? 'pending' : undefined}
      className="cs-lab"
      id="cs-study"
      tabIndex={-1}
    >
      <small>Week {week + 1} · Case lab · Fictional records</small>
      <h2>{lab.title}</h2>
      <p>{lab.teach}</p>
      <a href={source.url} target="_blank" rel="noreferrer">
        {source.name} ↗
      </a>
      <div className="cs-prompt">
        <b>Day {day + 1} of 5</b>
        <p>{lab.tasks[day]}</p>
        <span>
          {ctx.course.seat === 'A'
            ? 'Record the observed state, expected state and evidence that would change your decision.'
            : 'Sketch the before and after views. Show what a customer sees and how they recover.'}
        </span>
      </div>
      <h3>Where does the first problem appear?</h3>
      <p>
        Follow the three records. Pick the first one that needs correcting, then choose a response.
        Reuse this case throughout the week.
      </p>
      <div className="cs-trace">
        {lab.nodes.map(([name, detail], i) => (
          <Button
            key={name}
            aria-pressed={pick === i}
            disabled={ctx.busy || !!stale}
            onClick={() => choose(i)}
          >
            <span className="cs-num">{i + 1}</span>
            <b>{name}</b>
            <span>{detail}</span>
          </Button>
        ))}
      </div>
      {pick !== undefined && (
        <div role="status" className={right ? 'cs-feedback' : 'cs-caution'}>
          <b>{right ? 'You found the first issue.' : 'Look again.'}</b>
          <p>
            {right
              ? lab.why
              : pick > lab.fault
                ? 'Something earlier already needs a correction. Trace the previous record.'
                : 'This record is consistent with the brief. Read what the next step does with it.'}
          </p>
        </div>
      )}
      {right && (
        <fieldset className="cs-options" disabled={ctx.busy || !!stale}>
          <legend>What would you do first?</legend>
          {lab.options.map((v, i) => (
            <label key={v}>
              <input
                type="radio"
                name="repair"
                checked={repair === i}
                onChange={() =>
                  change({
                    pick: lab.fault,
                    repair: i,
                    revision: trial?.revision ?? saved?.revision ?? 0,
                  })
                }
              />
              {v}
            </label>
          ))}
        </fieldset>
      )}
      {right && repair !== undefined && repair >= 0 && (
        <div className={solved ? 'cs-feedback' : 'cs-caution'} role="status">
          <b>{solved ? 'Decision checked. Now prove it.' : 'That leaves the issue open.'}</b>
          <p>{solved ? lab.test : lab.why}</p>
          {solved && (
            <>
              <h3>Change one condition</h3>
              <p>{lab.variant}</p>
              <p>
                Write your retest result in Private notes. This decision alone does not complete
                your assignment.
              </p>
            </>
          )}
        </div>
      )}
      <div className="cs-row">
        {trial &&
          (stale ? (
            <p role="alert">
              Another device saved this case. Load the current answer before retrying.
            </p>
          ) : (
            <Button
              variant="primary"
              disabled={ctx.busy || (right && repair === -1)}
              onClick={async () => {
                if (
                  await ctx.update(
                    command(field, { pick: trial.pick, repair: trial.repair }, saved),
                  )
                )
                  change(undefined);
              }}
            >
              Save my decision
            </Button>
          ))}
        {trial ? (
          <Button disabled={ctx.busy} onClick={() => change(undefined)}>
            {stale ? 'Load latest' : 'Discard practice change'}
          </Button>
        ) : (
          last && <span>Saved privately · {solved ? 'Decision correct' : 'Review again'}</span>
        )}
      </div>
      {trial && (
        <p>
          Save before leaving to keep this choice. Changing the first record resets the response.
        </p>
      )}
    </article>
  );
}
