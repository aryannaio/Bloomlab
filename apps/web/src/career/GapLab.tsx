import { Button, Select, Input, Textarea } from '@bloomlab/design-system';
import { useEffect, useRef, useState } from 'react';
import { gapAnswer, type GapAnswer } from '@bloomlab/shared';
import { command, lookup, type Context } from './course';
import { gapCases, checkGap, type GapCase } from './gapCases';
import styles from './GapLab.module.css';

function Evidence({ item }: { item: GapCase }) {
  const [step, inspect] = useState(0);
  const record = item.stages[step]!;
  return (
    <div>
      <small>01 · Inspect the records</small>
      <h3>What actually happened?</h3>
      <p>{item.agreement}</p>
      <div className={styles.map} role="group" aria-label="Customer journey">
        {item.stages.map((stage, i) => (
          <Button
            type="button"
            key={stage.name}
            aria-pressed={step === i}
            onClick={() => inspect(i)}
          >
            <span>{stage.name}</span>
            <strong>{stage.count}</strong>
            <span aria-hidden="true" className={styles.bar}>
              <i style={{ width: (stage.count / item.stages[0].count) * 100 + '%' }} />
            </span>
          </Button>
        ))}
      </div>
      <div className={styles.record} aria-live="polite">
        <b>
          {record.name} · Record {step + 1} of 4
        </b>
        <p>{record.evidence}</p>
      </div>
      <p>
        Select each row to read its record. Compare the counts with what the customer was promised.
      </p>
    </div>
  );
}

function Decisions({ item, busy }: { item: GapCase; busy: boolean }) {
  return (
    <fieldset className={styles.choices} disabled={busy}>
      <legend>02 · Make a diagnosis</legend>
      <label>
        Where does the first confirmed issue appear?
        <Select standalone name="stage" required defaultValue="">
          <option value="" disabled>
            Choose a step
          </option>
          {item.stages.map((s, i) => (
            <option key={s.name} value={i}>
              {s.name}
            </option>
          ))}
        </Select>
      </label>
      <label>
        How many people were affected?
        <Input
          standalone
          required
          type="number"
          min={0}
          max={item.stages[0].count}
          step={1}
          name="affected"
        />
      </label>
      <fieldset className={styles.choices}>
        <legend>What would you try first?</legend>
        {item.options.map((o, i) => (
          <label key={o.action} className="cs-check">
            <input type="radio" required name="fix" value={i} />
            {o.action}
          </label>
        ))}
      </fieldset>
    </fieldset>
  );
}

function Debrief({
  item,
  answer,
  ctx,
  saved,
  reset,
  save,
  stale,
}: {
  item: GapCase;
  answer: GapAnswer;
  ctx: Context;
  saved: boolean;
  reset: () => void;
  save: () => void;
  stale: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!saved) heading.current?.focus();
  }, [saved]);
  return (
    <div>
      <small>03 · Explain the decision</small>
      <h3 ref={heading} tabIndex={-1}>
        {saved ? 'Saved privately' : 'Diagnosis checked'}
      </h3>
      <p>{item.proof}</p>
      <b>Simulated result</b>
      <p>{item.options[answer.fix]!.result}</p>
      <b>How to test the fix</b>
      <p>{item.verify}</p>
      <b>Your client explanation</b>
      <p className={styles.brief}>{answer.brief}</p>
      <p>
        Only the step, count and action were graded. Compare your explanation with the records. Did
        you separate what happened from what you still need to test?
      </p>
      <b>Try this together</b>
      <p>
        {ctx.course.seat === 'A'
          ? 'Explain the test and who can approve the change. Ask your partner to challenge one assumption.'
          : item.partner}
      </p>
      <div className="cs-row">
        {!saved && (
          <Button variant="primary" disabled={ctx.busy || stale} onClick={save}>
            Save privately
          </Button>
        )}
        <Button disabled={ctx.busy || stale} onClick={reset}>
          {saved ? 'Try again' : 'Revise answer'}
        </Button>
      </div>
    </div>
  );
}

function useCaseAnswer(item: GapCase, ctx: Context) {
  const field = 'gap-' + item.id;
  const entry = lookup(ctx.course, field);
  const saved = gapAnswer(entry?.value);
  const [version, setVersion] = useState<number>();
  const [checked, setChecked] = useState<GapAnswer>();
  const [issue, report] = useState('');
  const revision = entry?.revision ?? 0;
  const editing = version !== undefined;
  const stale = editing && version !== revision;
  const answer = editing ? checked : saved && !checkGap(item, saved) ? saved : undefined;
  function check(form: HTMLFormElement) {
    const input = new FormData(form);
    const draft = gapAnswer({
      stage: Number(input.get('stage')),
      affected: Number(input.get('affected')),
      fix: Number(input.get('fix')),
      brief: input.get('brief'),
    });
    if (!draft) return report('Write a short client explanation before checking.');
    const problem = checkGap(item, draft);
    report(problem || '');
    if (!problem) {
      setVersion(revision);
      setChecked(draft);
    }
  }
  async function save() {
    if (!checked || stale || ctx.busy) return;
    if (await ctx.update(command(field, { ...checked }, entry))) reset();
  }
  function reset(next?: number) {
    setVersion(next);
    setChecked(undefined);
    report('');
  }
  return { answer, stale, editing, revision, version, issue, check, save, reset };
}

function DiagnosisForm({
  ctx,
  item,
  state,
}: {
  ctx: Context;
  item: GapCase;
  state: ReturnType<typeof useCaseAnswer>;
}) {
  const { answer, version, editing, revision, issue, stale, check, reset } = state;
  return (
    <form
      hidden={!!answer}
      key={version ?? revision}
      onChange={() => reset(version ?? revision)}
      onSubmit={(e) => {
        e.preventDefault();
        check(e.currentTarget);
      }}
    >
      <Decisions item={item} busy={ctx.busy || stale} />
      <label>
        Explain it to the owner in two sentences
        <Textarea
          standalone
          name="brief"
          required
          maxLength={640}
          rows={3}
          readOnly={ctx.busy}
          placeholder="Who needs help? What would you check before changing anything?"
        />
      </label>
      <p>Use fictional details. Only you can see your saved answer.</p>
      {issue && <p role="alert">{issue}</p>}
      <div className="cs-row">
        <Button type="submit" variant="primary" disabled={ctx.busy || stale}>
          Check diagnosis
        </Button>
        {editing && !stale && (
          <Button type="reset" disabled={ctx.busy} onClick={() => reset()}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

function Exercise({ item, ctx }: { item: GapCase; ctx: Context }) {
  const state = useCaseAnswer(item, ctx);
  const { answer, editing, stale, revision, save, reset } = state;
  return (
    <div data-draft={editing ? 'pending' : undefined} className={styles.grid}>
      <Evidence item={item} />
      <div>
        {stale && (
          <div role="alert">
            Another device saved a new answer. Copy your draft before reloading.
            <Button onClick={() => reset()}>Reload saved answer</Button>
          </div>
        )}
        {answer && (
          <Debrief
            answer={answer}
            item={item}
            ctx={ctx}
            saved={!editing}
            save={() => void save()}
            stale={stale}
            reset={() => reset(revision)}
          />
        )}
        <DiagnosisForm ctx={ctx} item={item} state={state} />
      </div>
    </div>
  );
}

export function GapLab({ ctx, close }: { ctx: Context; close: () => void }) {
  const lab = useRef<HTMLElement>(null);
  const [index, choose] = useState(ctx.course.seat === 'A' ? 0 : 1);
  const item = gapCases[index]!;
  function open(next?: number) {
    if (index === next || ctx.busy) return;
    if (
      lab.current?.querySelector('[data-draft]') &&
      !confirm('Leave this case and discard unsaved changes?')
    )
      return;
    if (next === undefined) close();
    else choose(next);
  }
  return (
    <article ref={lab} data-review-private className={styles.lab}>
      <div className={styles.top}>
        <small>Gap analysis · Fictional practice</small>
        <Button disabled={ctx.busy} onClick={() => open()}>
          Back to skills lab
        </Button>
      </div>
      <div className={styles.cases} role="group" aria-label="Practice cases">
        {gapCases.map((c, i) => {
          const saved = gapAnswer(lookup(ctx.course, 'gap-' + c.id)?.value);
          return (
            <Button
              key={c.id}
              disabled={ctx.busy}
              aria-pressed={i === index}
              onClick={() => open(i)}
            >
              {c.name}
              {saved && !checkGap(c, saved) ? ' ✓ Saved' : ''}
            </Button>
          );
        })}
      </div>
      <header className={styles.banner}>
        <h2>{item.title}</h2>
        <p>{item.request}</p>
      </header>
      <Exercise key={item.id} item={item} ctx={ctx} />
    </article>
  );
}
