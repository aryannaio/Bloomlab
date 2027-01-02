import { Select, Button, Textarea } from '@bloomlab/design-system';
import { useState } from 'react';
import { command, lookup, type Context } from './course';

import { objections } from './objections';
export function Rehearsal({ ctx }: { ctx: Context }) {
  const [index, select] = useState(0);
  const [move, pick] = useState<number>();
  const [reply, write] = useState<string>();
  const [baseline, setBase] = useState(0);
  const field = 'rehearsal-' + index;
  const item = lookup(ctx.course, field);
  const scene = objections[index]!;
  const stale = reply !== undefined && baseline !== (item?.revision ?? 0);
  const good = move === scene.best;
  return (
    <article
      className="cs-roleplay"
      data-review-private
      data-draft={reply !== undefined ? 'pending' : undefined}
    >
      <div className="cs-rolehead">
        <h2>Practise a buyer conversation</h2>
        <Select
          standalone
          aria-label="Buyer objection"
          value={index}
          disabled={ctx.busy}
          onChange={(e) => {
            if (reply !== undefined && !confirm('Discard your unsaved reply?')) return;
            select(Number(e.target.value));
            pick(undefined);
            write(undefined);
          }}
        >
          {objections.map((o, i) => (
            <option key={o.label} value={i}>
              {i + 1}. {o.label}
              {lookup(ctx.course, 'rehearsal-' + i) ? ' ✓' : ''}
            </option>
          ))}
        </Select>
      </div>
      <p>
        Try it in writing or aloud. Switch roles after each round. Checkmarks mean you saved a
        reply.
      </p>
      <div className="cs-dialog">
        <span className="cs-num">1</span>
        <b>{scene.buyer}</b>
      </div>
      <div className="cs-moves">
        {scene.moves.map((v, i) => (
          <Button
            key={v}
            aria-pressed={i === move}
            disabled={ctx.busy || reply !== undefined}
            onClick={() => pick(i)}
          >
            {v}
          </Button>
        ))}
      </div>
      {move !== undefined && (
        <p role="status" className={good ? 'cs-feedback' : 'cs-caution'}>
          {good
            ? 'Good opening. Listen to the follow-up.'
            : scene.risk + ' Try a different approach.'}
        </p>
      )}
      {good && (
        <>
          <div className="cs-dialog">
            <span className="cs-num">2</span>
            <b>{scene.push}</b>
          </div>
          <p>{scene.close}</p>
          <label>
            Your reply and one next question
            <Textarea
              standalone
              rows={3}
              maxLength={1200}
              readOnly={ctx.busy}
              value={reply ?? String(item?.value ?? '')}
              onChange={(e) => {
                if (reply === undefined) setBase(item?.revision ?? 0);
                write(e.target.value);
              }}
            />
          </label>
          <div className="cs-row">
            {stale ? (
              <span role="alert">
                Saved elsewhere. Copy your draft before loading the latest reply.
              </span>
            ) : (
              <Button
                variant="primary"
                disabled={ctx.busy || !reply?.trim()}
                onClick={async () => {
                  if (reply && (await ctx.update(command(field, reply.trim(), item))))
                    write(undefined);
                }}
              >
                Save private reply
              </Button>
            )}
            {reply !== undefined ? (
              <Button disabled={ctx.busy} onClick={() => write(undefined)}>
                {stale ? 'Load latest' : 'Discard changes'}
              </Button>
            ) : (
              item && <span>Saved privately</span>
            )}
          </div>
          <details key={index}>
            <summary>Compare with a sample reply</summary>
            <blockquote>{scene.example}</blockquote>
            <p>
              Ask your partner to identify the boundary, what you can verify and the next decision.
              Rewrite any part they missed.
            </p>
          </details>
        </>
      )}
      {!good && item && (
        <details>
          <summary>Read your saved reply</summary>
          <p>{String(item.value)}</p>
        </details>
      )}
    </article>
  );
}
