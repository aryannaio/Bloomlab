import { Button, Input, Textarea } from '@bloomlab/design-system';
import { useRef, useState } from 'react';
import { evidenceLimits, type ProjectEvidence, type EvidenceKey } from '@bloomlab/shared';
import { command, type Context, type Entry } from './course';
import { pipelineRows } from './pipelineModel';
import { blankEvidence, sections, records, questions, gaps } from './evidenceModel';
import { EvidenceReview } from './EvidenceReview';
import s from './Evidence.module.css';

type Project = { entry: Entry; record: ProjectEvidence };
type Start = (problem?: string) => void;
function Starters({ ctx, start }: { ctx: Context; start: Start }) {
  const done = [...pipelineRows(ctx.course, false), ...pipelineRows(ctx.course, true)].filter(
    (r) => r.deal.stage === 'Completed',
  );
  if (!done.length) return null;
  return (
    <details className={s.starters}>
      <summary>Start from a completed project ({done.length})</summary>
      <p>
        Copy only the business problem into a new private draft. Edit it to remove identifying
        details. No price or response history is copied.
      </p>
      {done.map(({ entry, deal }) => (
        <div key={entry.field} className="cs-row">
          <b>
            {deal.label} · {entry.owner === 'team' ? 'Bloomwired' : 'My pipeline'}
          </b>
          <Button onClick={() => start(deal.problem)}>Use problem</Button>
        </div>
      ))}
    </details>
  );
}

function Shelf({
  ctx,
  items,
  open,
  start,
}: {
  ctx: Context;
  items: Project[];
  open: (id: string) => void;
  start: Start;
}) {
  const [filter, search] = useState('');
  const found = items.filter(({ record: r }) =>
    [r.title, r.service, r.work, r.problem].some((x) =>
      x.toLowerCase().includes(filter.toLowerCase().trim()),
    ),
  );
  return (
    <>
      <header className={s.banner}>
        <div>
          <small>Private · {items.length} saved</small>
          <h2>Evidence library</h2>
          <p>Keep a record of what you built, what you tested and what changed for the client.</p>
        </div>
        <Button variant="primary" onClick={() => start()}>
          Add a project
        </Button>
      </header>
      <Starters ctx={ctx} start={start} />
      {!items.length ? (
        <div className={s.empty}>
          <h3>Pick one project you can explain</h3>
          <p>
            {ctx.course.seat === 'A'
              ? 'Try a registration or checkout you built. What showed you that access reached the right buyer?'
              : 'Try a page or video you built. What did a visitor see next? How did you check it on a phone?'}
          </p>
          <p>
            Save what you know now. You can add results later or create a draft based on the work
            you tested.
          </p>
        </div>
      ) : (
        <>
          <Input
            standalone
            className={s.find}
            aria-label="Search projects"
            type="search"
            placeholder="Find a project, problem or service"
            value={filter}
            onChange={(e) => search(e.target.value)}
          />
          {!found.length && <p>No matching projects. Try a shorter phrase.</p>}
          <div className={s.shelf}>
            {found.map(({ entry, record: r }) => {
              const missing = gaps(r);
              return (
                <div key={entry.field} className={s.tile}>
                  <small>
                    {missing.length
                      ? 'Draft · ' +
                        missing.length +
                        (missing.length === 1 ? ' field left' : ' fields left')
                      : 'Ready to review'}
                  </small>
                  <h3>{r.title}</h3>
                  <p>{r.problem || 'Describe the original problem.'}</p>
                  <Button
                    aria-label={
                      (missing.length ? 'Continue writing · ' : 'Open project · ') + r.title
                    }
                    onClick={() => open(entry.field)}
                  >
                    {missing.length ? 'Continue writing' : 'Open project'}
                  </Button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

type Edit = { base: number; record: ProjectEvidence };
type FormProps = {
  record: ProjectEvidence;
  step: number;
  busy: boolean;
  change: (key: EvidenceKey, v: string) => void;
};
function Fields({ record, step, busy, change }: FormProps) {
  const section = sections[step]!;
  const missing = gaps(record);
  const path = record.flow
    .split('\n')
    .map((v) => v.trim())
    .filter(Boolean);
  return (
    <div className={s.columns}>
      <div className={s.fields}>
        {section.keys.map((key) => {
          const [label, hint] = questions[key];
          const props = {
            value: record[key],
            placeholder: hint,
            maxLength: evidenceLimits[key],
            readOnly: busy,
            onChange: (e: { target: { value: string } }) => change(key, e.target.value),
          };
          return (
            <label key={key}>
              {label}
              {key === 'title' ? (
                <Input standalone {...props} />
              ) : (
                <Textarea standalone rows={key === 'flow' ? 4 : 3} {...props} />
              )}
            </label>
          );
        })}
      </div>
      <div className={s.guide}>
        <small>Before you share</small>
        <h3>{['Who did what?', 'Could someone repeat your test?', 'What can you prove?'][step]}</h3>
        <p>
          {
            [
              'Use first-person sentences for your work. Name roles instead of people, and explain what your partner or tools contributed.',
              'Trace the handoff, then describe one exception. Compare the expected outcome with what you saw.',
              'Keep measurements in Observed result. Add a short source reference for your own use. You decide whether to include the result in each draft.',
            ][step]
          }
        </p>
        {step === 1 && !!path.length && (
          <ol className={s.path}>
            {path.map((v, i) => (
              <li key={i}>{v}</li>
            ))}
          </ol>
        )}
        <strong>{missing.length ? 'Needed for download' : 'Core fields complete'}</strong>
        {missing.length > 0 && (
          <ul>
            {missing.map((k) => (
              <li key={k}>{questions[k][0]}</li>
            ))}
          </ul>
        )}
        <p>Leave out names, contact details, credentials and raw customer records.</p>
      </div>
    </div>
  );
}

const steps = [...sections.map((v) => v.title), 'Review drafts'];
export function EvidenceLibrary({ ctx }: { ctx: Context }) {
  const items = records(ctx.course);
  const [id, open] = useState('');
  const [draft, edit] = useState<Edit>();
  const [step, go] = useState(0);
  const navigation = useRef<HTMLDivElement>(null);
  const [error, warn] = useState('');
  const live = items.find((p) => p.entry.field === id);
  function select(field: string, step = 0) {
    warn('');
    edit(undefined);
    open(field);
    go(step);
  }
  function start(problem = '') {
    const field = 'evidence-' + crypto.randomUUID();
    select(field);
    edit({ base: 0, record: { ...blankEvidence(), problem } });
  }
  const record = draft?.record ?? live?.record;
  if (!record)
    return <Shelf ctx={ctx} items={items} open={(field) => select(field)} start={start} />;
  const stale = !!draft && draft.base !== (live?.entry.revision ?? 0);
  async function save() {
    if (!draft || stale || ctx.busy || !draft.record.title.trim()) return;
    const ok = await ctx.update(command(id, draft.record, live?.entry));
    if (ok) {
      edit(undefined);
      warn('');
    } else
      warn('Save not confirmed. Your edits are still here. Refresh to check the latest version.');
  }
  const change = (key: EvidenceKey, v: string) => {
    edit({
      base: draft?.base ?? live?.entry.revision ?? 0,
      record: { ...record, [key]: v },
    });
  };
  return (
    <div data-draft={draft ? 'pending' : undefined}>
      <div className={s.header}>
        <Button
          disabled={ctx.busy}
          onClick={() => {
            if (!draft || confirm('Discard unsaved changes and return to your library?'))
              select('');
          }}
        >
          ← Library
        </Button>
        <h2>{record.title.trim() || 'New project'}</h2>
        <span role="status">
          {!record.title.trim()
            ? 'Add a project title to save'
            : draft
              ? 'Unsaved edits'
              : 'Saved privately'}
        </span>
        <Button
          variant="primary"
          disabled={ctx.busy || !draft || stale || !record.title.trim()}
          onClick={() => void save()}
        >
          {ctx.busy ? 'Saving…' : 'Save privately'}
        </Button>
      </div>
      {stale ? (
        <p role="alert">
          This project changed on another device. Copy your edits before reloading.{' '}
          <Button
            onClick={() => {
              if (confirm('Discard local edits and load the saved project?')) select(id, step);
            }}
          >
            Load saved version
          </Button>
        </p>
      ) : (
        error && <p role="alert">{error}</p>
      )}
      <div ref={navigation} className={s.steps} role="group" aria-label="Project steps">
        {steps.map((name, i) => (
          <Button key={name} aria-pressed={step === i} onClick={() => go(i)}>
            {i + 1} · {name}
          </Button>
        ))}
      </div>
      {step === 3 ? (
        <EvidenceReview
          key={id + ':' + (live?.entry.revision ?? 0)}
          record={record}
          saved={!draft && !!live}
        />
      ) : (
        <Fields step={step} record={record} change={change} busy={ctx.busy} />
      )}
      {step < 3 && (
        <div className={s.next}>
          <Button
            onClick={() => {
              go(step + 1);
              navigation.current?.querySelectorAll('button')[step + 1]?.focus();
            }}
          >
            Next · {steps[step + 1]} →
          </Button>
        </div>
      )}
    </div>
  );
}
