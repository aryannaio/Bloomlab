import { Button } from '@bloomlab/design-system';
import { useState } from 'react';
import type { ProjectEvidence } from '@bloomlab/shared';
import { formats, gaps, outline, questions, type Format } from './evidenceModel';
import s from './Evidence.module.css';

function Download({ format, text }: { format: Format; text: string }) {
  const [approved, set] = useState(false);
  return (
    <div className={s.download}>
      <label className="cs-check">
        <input type="checkbox" checked={approved} onChange={(e) => set(e.target.checked)} />I
        checked the wording, removed identifying details and have permission to use this version.
      </label>
      {approved && (
        <a
          className="cs-main"
          download={'project-' + format.toLowerCase().replaceAll(' ', '-') + '.txt'}
          href={
            'data:text/plain;charset=utf-8,' +
            encodeURIComponent(text.replace(/[\uD800-\uDFFF]/gu, '\uFFFD'))
          }
        >
          Download draft
        </a>
      )}
      <p>Only the project title and preview text go into the file. Nothing is published.</p>
    </div>
  );
}

function ResultControl({
  r,
  include,
  toggle,
}: {
  r: ProjectEvidence;
  include: boolean;
  toggle: (v: boolean) => void;
}) {
  if (!r.result.trim())
    return (
      <p>This version uses your test observations. Add a measured result later if you have one.</p>
    );
  if (!r.source.trim())
    return (
      <p>Result omitted. Add a private source note under Results before including the figure.</p>
    );
  return (
    <div className={s.result}>
      <strong>Optional result</strong>
      <p>{r.result}</p>
      <label className="cs-check">
        <input type="checkbox" checked={include} onChange={(e) => toggle(e.target.checked)} />I
        checked this against my source and can include it in this draft.
      </label>
    </div>
  );
}

export function EvidenceReview({ record: r, saved }: { record: ProjectEvidence; saved: boolean }) {
  const [format, choose] = useState<Format>('Case study');
  const [include, toggle] = useState(false);
  const missing = gaps(r);
  const parts = outline(r, format, include).filter(([, v]) => v);
  const text = [r.title.trim(), ...parts.map(([label, value]) => label + '\n' + value)].join(
    '\n\n',
  );
  return (
    <>
      <div className={s.choices} role="group" aria-label="Draft format">
        {formats.map((f) => (
          <Button
            key={f}
            aria-pressed={format === f}
            onClick={() => {
              if (f !== format) {
                toggle(false);
                choose(f);
              }
            }}
          >
            {f}
          </Button>
        ))}
      </div>
      <div className={s.columns}>
        <div>
          <h3>Check your claims</h3>
          <ResultControl r={r} include={include} toggle={toggle} />
          {missing.length ? (
            <p>Complete these fields first. {missing.map((k) => questions[k][0]).join(' · ')}</p>
          ) : !saved ? (
            <p>Save the project before downloading a draft.</p>
          ) : (
            <Download key={format + String(include)} text={text} format={format} />
          )}
        </div>
        <section className={s.preview} aria-label="Draft preview">
          <small>{format} · Review copy</small>
          <h3>{r.title.trim() || 'Untitled project'}</h3>
          {!parts.length && <p>Start with the project, then describe one test you ran.</p>}
          {parts.map(([label, value]) => (
            <div key={label}>
              <b>{label}</b>
              <p>{value}</p>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
