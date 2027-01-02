import { Textarea, Button, Select } from '@bloomlab/design-system';
import { useState } from 'react';
import { command, lookup, weeks, done, type Context, type Course } from './course';
import { samples } from './workSamples';
import { EvidenceLibrary } from './EvidenceLibrary';

const prompts = [
  ['Problem', 'What was promised? Where did the customer get stuck?'],
  ['My contribution', 'What did you personally build or change?'],
  ['Other contributions', 'What came from a partner, supplied materials or AI?'],
  [
    'Evidence',
    'Describe a before and after test. Include counts or results you actually observed.',
  ],
  ['Limits', 'What is still unknown or outside the scope?'],
];
export type Piece = { parts: string[] };
const piece = (course: Course, w: number) =>
  lookup(course, 'sample-' + w)?.value as Piece | undefined;
function sampleText(w: number, parts: string[]) {
  return [
    'Training simulation · ' + samples[w]!.title,
    ...prompts.map(([heading], i) => heading + '\n' + (parts[i] ?? '').trim()),
  ].join('\n\n');
}
function Editor({ ctx, w }: { ctx: Context; w: number }) {
  const sample = samples[w]!;
  const field = 'sample-' + w;
  const saved = lookup(ctx.course, field);
  const [draft, edit] = useState<{ parts: string[]; revision: number }>();
  const [approved, confirmSafe] = useState<number>();
  const confirmed = approved !== undefined && approved === saved?.revision;
  const parts = draft?.parts ?? piece(ctx.course, w)?.parts ?? prompts.map(() => '');
  const stale = draft && draft.revision !== (saved?.revision ?? 0);
  const count = parts.filter((s) => s.trim()).length;
  const ready = count === prompts.length && !draft && !!saved;
  const notes = weeks[w]!.days.map((d, i) => [
    d[0],
    lookup(ctx.course, 'note-' + (7 * w + i))?.value,
  ]).filter((v) => typeof v[1] === 'string' && v[1].trim());
  const url =
    'data:text/plain;charset=utf-8,' +
    encodeURIComponent(sampleText(w, parts).replace(/[\uD800-\uDFFF]/gu, '\uFFFD'));
  return (
    <div className="cs-columns" data-review-private data-draft={draft ? 'pending' : undefined}>
      <article>
        <small>Week {w + 1} · Private draft</small>
        <h2>{sample.title}</h2>
        <p>{ctx.course.seat === 'A' ? sample.systems : sample.creative}</p>
        <details>
          <summary>Review your saved work ({notes.length} notes)</summary>
          <p>{sample.scenario}</p>
          {notes.length === 0 && (
            <p>
              Use Private notes in your day plan to capture your own tests. Nothing is imported
              automatically.
            </p>
          )}
          {notes.map(([title, note]) => (
            <p key={String(title)} className="cs-response">
              <strong>{String(title)}</strong>
              <br />
              {String(note)}
            </p>
          ))}
          <b>Partner check</b>
          <p>{sample.question}</p>
        </details>
        <h3>Completed assignments</h3>
        <p>
          Use a finished task as a starting point. Replace the instructions with what you actually
          did before exporting.
        </p>
        {weeks[w]!.days.every((_, i) => !done(ctx.course, ctx.course.seat, w * 7 + i)) && (
          <p>No shared sessions completed yet. You can start a draft now.</p>
        )}
        {weeks[w]!.days.map((day, i) =>
          done(ctx.course, ctx.course.seat, w * 7 + i) ? (
            <details key={i}>
              <summary>✓ {day[0]}</summary>
              <p>{day[ctx.course.seat === 'A' ? 1 : 2]}</p>
              <p>What changed? What evidence could someone else verify?</p>
            </details>
          ) : null,
        )}
        {prompts.map(([label, hint], i) => (
          <label key={label}>
            {label}
            <Textarea
              standalone
              rows={3}
              readOnly={ctx.busy}
              maxLength={640}
              placeholder={hint}
              value={parts[i]}
              onChange={(e) => {
                confirmSafe(undefined);
                edit({
                  revision: draft?.revision ?? saved?.revision ?? 0,
                  parts: parts.map((s, j) => (i === j ? e.target.value : s)),
                });
              }}
            />
          </label>
        ))}
        <div className="cs-row">
          {stale ? (
            <p role="alert">
              Another device saved this draft. Copy your edits first, then load the latest version.
            </p>
          ) : (
            <Button
              variant="primary"
              disabled={ctx.busy || !draft}
              onClick={async () => {
                if (draft && (await ctx.update(command(field, { parts }, saved)))) edit(undefined);
              }}
            >
              Save private draft
            </Button>
          )}
          {draft ? (
            <Button disabled={ctx.busy} onClick={() => edit(undefined)}>
              {stale ? 'Load latest' : 'Discard edits'}
            </Button>
          ) : (
            saved && <span role="status">Saved privately</span>
          )}
        </div>
      </article>
      <article className="cs-print">
        <small>Preview · Training simulation</small>
        <h2>{sample.title}</h2>
        <progress aria-label="Sections written" value={count} max={5} />
        <p>{count} of 5 sections written</p>
        {prompts.map(([label], i) => (
          <section key={label}>
            <h3>{label}</h3>
            <p className="cs-response">{parts[i]?.trim() || 'Still to write'}</p>
          </section>
        ))}
        <p>
          Only the five sections above and the simulation title go into the file. Leave out contact
          details, private figures and real customer records.
        </p>
        {ready ? (
          <>
            <label className="cs-check">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => confirmSafe(e.target.checked ? saved?.revision : undefined)}
              />
              I checked the claims and removed identifying details.
            </label>
            {confirmed && (
              <a
                className="cs-main"
                download={'training-sample-week-' + (w + 1) + '.txt'}
                href={url}
              >
                Download sample
              </a>
            )}
          </>
        ) : (
          <p>Complete and save all five sections to unlock a local download.</p>
        )}
      </article>
    </div>
  );
}
export function Portfolio({
  ctx,
  initial,
  evidence = false,
}: {
  ctx: Context;
  initial: number;
  evidence?: boolean;
}) {
  const [w, select] = useState(initial);
  const [real, setReal] = useState(evidence);
  return (
    <>
      <div role="group" aria-label="Work samples workspace" className="cs-row">
        {['Training samples', 'Evidence library'].map((name, i) => (
          <Button
            key={name}
            aria-pressed={real === !!i}
            disabled={ctx.busy}
            onClick={() => {
              if (
                real !== !!i &&
                (!document.querySelector('.career [data-draft]') ||
                  confirm('Discard unsaved edits and switch workspaces?'))
              )
                setReal(!!i);
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      {real ? (
        <article data-review-private aria-label="Private project library">
          <EvidenceLibrary ctx={ctx} />
        </article>
      ) : (
        <>
          <article>
            <div className="cs-rolehead">
              <h2>Build a work sample</h2>
              <Select
                standalone
                value={w}
                disabled={ctx.busy}
                aria-label="Work samples week"
                onChange={(e) => {
                  if (
                    !document.querySelector('.career [data-draft]') ||
                    confirm('Discard unsaved edits and change weeks?')
                  )
                    select(+e.target.value);
                }}
              >
                {samples.map((s, i) => (
                  <option key={s.title} value={i}>
                    Week {i + 1} · {s.title}
                    {piece(ctx.course, i)?.parts.some((p) => p.trim()) ? ' · Saved' : ''}
                  </option>
                ))}
              </Select>
            </div>
            <p>
              Turn your own practice into a case study. Drafts belong to your account. Downloading a
              file does not publish it.
            </p>
          </article>
          <Editor key={w} ctx={ctx} w={w} />
        </>
      )}
    </>
  );
}
