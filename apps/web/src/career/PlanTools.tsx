import { Button, Input } from '@bloomlab/design-system';
import { useState } from 'react';
import { capacity, followUp, type Capacity } from '@bloomlab/shared';
import { command, lookup, money, today, type Context } from './course';
import { estimate } from './businessResults';
import styles from './Dashboard.module.css';

function usePrivateEdit(ctx: Context, field: string) {
  const entry = lookup(ctx.course, field);
  const revision = entry?.revision ?? 0;
  const [start, set] = useState<number>();
  const stale = start !== undefined && start !== revision;
  const editing = start !== undefined;
  async function save(value: Record<string, unknown>) {
    if (stale || ctx.busy) return;
    if (await ctx.update(command(field, value, entry))) set(undefined);
  }
  return { entry, stale, editing, save, begin: () => set(revision), cancel: () => set(undefined) };
}

function Controls({
  editor,
  busy,
  disabled = false,
}: {
  editor: ReturnType<typeof usePrivateEdit>;
  busy: boolean;
  disabled?: boolean;
}) {
  return (
    <>
      {editor.stale && (
        <p role="alert">
          You saved a newer version on another device. Copy your changes before reloading.
        </p>
      )}
      <div className="cs-row">
        <Button type="submit" variant="primary" disabled={busy || disabled || editor.stale}>
          Save privately
        </Button>
        <Button type="button" disabled={busy} onClick={editor.cancel}>
          {editor.stale ? 'Reload saved version' : 'Cancel'}
        </Button>
      </div>
    </>
  );
}

export function NextContact({ ctx }: { ctx: Context }) {
  const ed = usePrivateEdit(ctx, 'next-followup');
  const note = followUp(ed.entry?.value);
  const scheduled = !!note?.date;
  const when = !scheduled
    ? ''
    : note.date === today()
      ? 'Today'
      : note.date < today()
        ? 'Overdue'
        : 'Upcoming';
  if (!ed.editing)
    return (
      <div className={styles.contact}>
        <h3>Next follow-up</h3>
        {scheduled ? (
          <>
            <strong>
              {when} · {note.date}
            </strong>
            <p>{note.action}</p>
          </>
        ) : (
          <p>Keep one agreed next step here. Only you see it.</p>
        )}
        <div className="cs-row">
          <Button variant="link" onClick={ed.begin} disabled={ctx.busy}>
            {scheduled ? 'Reschedule or edit' : 'Set a follow-up'}
          </Button>
          {scheduled && (
            <Button disabled={ctx.busy} onClick={() => void ed.save({ date: '', action: '' })}>
              Clear reminder
            </Button>
          )}
        </div>
      </div>
    );
  return (
    <form
      data-draft="pending"
      className={styles.contact}
      onSubmit={(e) => {
        e.preventDefault();
        const value = followUp(Object.fromEntries(new FormData(e.currentTarget)));
        if (value) void ed.save({ ...value });
      }}
    >
      <h3>Next follow-up</h3>
      <label>
        Next action · use an alias
        <Input
          standalone
          name="action"
          required
          pattern=".*\S.*"
          maxLength={140}
          defaultValue={note?.action}
          readOnly={ctx.busy}
        />
      </label>
      <label>
        Agreed date in Manila
        <Input
          standalone
          type="date"
          name="date"
          required
          min="2000-01-01"
          max="2099-12-31"
          defaultValue={note?.date || today()}
          readOnly={ctx.busy}
        />
      </label>
      <p>Private reminder only. Nothing is sent.</p>
      <Controls editor={ed} busy={ctx.busy} />
    </form>
  );
}

function Forecast({ gap, values }: { gap: number; values: Capacity }) {
  const { needed, slots, minimum, rate, shortfall } = estimate(gap, values);
  if (!gap) return <p>You’ve reached your target. Check delivery time before taking more work.</p>;
  if (!slots)
    return (
      <p>No full project fits. Free up time or reduce the scope before making a commitment.</p>
    );
  return (
    <div className={styles.forecast} aria-live="polite">
      <b>
        {needed} {needed === 1 ? 'project' : 'projects'} needed · {slots} fit
      </b>
      <p>
        {shortfall
          ? money(shortfall) + ' would still be missing.'
          : 'That fits your available hours.'}{' '}
        To close the gap across all {slots} {slots === 1 ? 'slot' : 'slots'}, your share needs to
        average at least {money(minimum!)} per project.
      </p>
      <p>Across all available hours, that’s {money(rate!)} an hour before expenses.</p>
    </div>
  );
}

const inputs = [
  ['available', 'Free hours left this period', 840],
  ['effort', 'Your hours per project, including QA', 840],
  ['share', 'Your expected share per project (USD)', 1000000],
] as const;

export function CapacityTool({
  ctx,
  month,
  gap,
  recorded,
}: {
  ctx: Context;
  month: number;
  gap: number;
  recorded: boolean;
}) {
  const ed = usePrivateEdit(ctx, 'capacity-' + month);
  const saved = capacity(ed.entry?.value);
  const [draft, edit] = useState<Record<string, string>>({});
  const preview = capacity(
    Object.fromEntries(
      inputs.map(([key]) => [key, draft[key]?.trim() ? Number(draft[key]) : undefined]),
    ),
  );
  function begin() {
    edit(Object.fromEntries(inputs.map(([key]) => [key, saved ? String(saved[key]) : ''])));
    ed.begin();
  }
  return (
    <div className={styles.capacity}>
      <h3>What fits this month?</h3>
      {!recorded && <p>Until you enter income, estimates use the full target.</p>}
      {!ed.editing ? (
        <>
          {saved ? (
            <>
              <p>
                {saved.available} hours free · {saved.effort} hours each · {money(saved.share)} each
              </p>
              <Forecast gap={gap} values={saved} />
            </>
          ) : (
            <p>
              See how many projects fit your remaining hours and what your share would need to be.
            </p>
          )}
          <Button variant="link" onClick={begin} disabled={ctx.busy}>
            {saved ? 'Adjust estimates' : 'Plan my capacity'}
          </Button>
        </>
      ) : (
        <form
          data-draft="pending"
          onSubmit={(e) => {
            e.preventDefault();
            if (preview) void ed.save({ ...preview });
          }}
        >
          <p>
            Estimate only your own hours and share of new work. These estimates never count as
            payments.
          </p>
          {inputs.map(([key, label, max]) => (
            <label key={key}>
              {label}
              <Input
                standalone
                type="number"
                min={key === 'available' ? 0 : 0.01}
                step="0.01"
                max={max}
                required
                readOnly={ctx.busy}
                value={draft[key]}
                onChange={(e) => edit({ ...draft, [key]: e.target.value })}
              />
            </label>
          ))}
          {preview ? (
            <Forecast gap={gap} values={preview} />
          ) : (
            <p>Enter all three amounts. Hours left can be zero.</p>
          )}
          <Controls editor={ed} busy={ctx.busy} disabled={!preview} />
        </form>
      )}
    </div>
  );
}
