import { Select, Input } from '@bloomlab/design-system';
import { outcomeMeasures, type CoachingPlan } from '@bloomlab/shared';
import type { Course } from './course';
import { resultLine } from './bloomiModel';
import { practiceRecord } from './recommend';
import s from './Bloomi.module.css';

export type Comparison = { measure: string; before: string; after: string };
export function Compare({
  value,
  change,
}: {
  value: Comparison;
  change: (next: Comparison) => void;
}) {
  return (
    <>
      <label>
        Compare results (optional)
        <Select
          standalone
          value={value.measure}
          onChange={(e) => change({ measure: e.target.value, before: '', after: '' })}
        >
          <option value="">Skip the numbers</option>
          {outcomeMeasures.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </Select>
      </label>
      {value.measure && (
        <>
          <p>Use the same task or equal time periods. Include sample sizes in your note.</p>
          <div className={s.pair}>
            {(['before', 'after'] as const).map((key) => (
              <label key={key}>
                {key === 'before' ? 'Before' : 'After'}
                <Input
                  standalone
                  type="number"
                  min={0}
                  max={Number.MAX_SAFE_INTEGER}
                  step={1}
                  required
                  value={value[key]}
                  onChange={(e) => change({ ...value, [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
        </>
      )}
    </>
  );
}
export function Progress({
  course,
  plan,
  team,
}: {
  course: Course;
  plan: CoachingPlan;
  team: boolean;
}) {
  const { rows, repeat } = team ? { rows: [] } : practiceRecord(course);
  const measured = plan.history.filter((row) => row.measurement);
  if (!rows.length && !measured.length) return null;
  return (
    <details className={s.progress}>
      <summary>{team ? 'How are we doing?' : 'How am I doing?'}</summary>
      {rows.length > 0 && (
        <>
          <p>My self-ratings · in session order</p>
          {rows.slice(-4).map((row) => (
            <div className={s.score} key={row.session}>
              <span>Session {row.session}</span>
              <meter
                min={0}
                max={10}
                value={row.total}
                aria-label={'Session ' + row.session + ' score'}
              />
              <b>{row.total}/10</b>
            </div>
          ))}
          {rows.some((row) => row.blocked) ? (
            <p>Review the flagged safety issue first.</p>
          ) : (
            repeat && (
              <p>
                {repeat.why} {repeat.task}
              </p>
            )
          )}
        </>
      )}
      {measured.length > 0 ? (
        <>
          <p>Other changes can affect these numbers too.</p>
          {measured.map((row, i) => (
            <div className={s.result} key={i}>
              <small>{row.date}</small>
              <b>{resultLine(row.measurement!)}</b>
              {row.action}
            </div>
          ))}
        </>
      ) : (
        <p>Choose “Compare results” at check-in to see what changed.</p>
      )}
    </details>
  );
}
