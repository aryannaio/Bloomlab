import { Select, Input } from '@bloomlab/design-system';
import { useState } from 'react';
import { money } from './course';

const scopes = [
  ['review', 'One-path review'],
  ['checkout', 'Checkout setup'],
  ['course', 'Course launch'],
  ['group', 'Group launch'],
] as const;
type Scope = (typeof scopes)[number][0];
type Fees = Record<Scope, number>;

const DEPOSIT_SHARE = 0.5;

function estimate(fee: number, hours: number, extra: number) {
  const originalRate = fee / hours;
  const revisedRate = fee / (hours + extra);
  const revisionFee = originalRate * extra;
  if (![originalRate, revisedRate, revisionFee].every(Number.isFinite)) return null;
  return { originalRate, revisedRate, revisionFee, deposit: fee * DEPOSIT_SHARE };
}

export function QuotePractice({ fees }: { fees: Fees }) {
  const [scope, select] = useState<Scope>('review');
  const [systems, setSystems] = useState('2');
  const [creative, setCreative] = useState('2');
  const [extra, setExtra] = useState('1');
  const hours = Number(systems) + Number(creative);
  const revised = hours + Number(extra);
  const valid =
    [systems, creative, extra].every(
      (s) => s !== '' && Number(s) >= 0 && Number.isFinite(Number(s)),
    ) &&
    hours > 0 &&
    Number.isFinite(revised);
  const quote = valid ? estimate(fees[scope], hours, Number(extra)) : null;
  const over = scope === 'review' && hours > 4;
  const change = scope === 'review' && revised > 4;
  return (
    <section className="cs-quote" aria-label="Quote practice">
      <h3>Would you take this project?</h3>
      <p>
        Estimate both people’s time, including testing and handoff. Then try a buyer asking for one
        more revision. These practice numbers reset when you leave this tab.
      </p>
      <div className="cs-calc">
        <div>
          <label>
            Example project
            <Select standalone value={scope} onChange={(e) => select(e.target.value as Scope)}>
              {scopes.map(([id, name]) => (
                <option key={id} value={id}>
                  {name} · {money(fees[id])}
                </option>
              ))}
            </Select>
          </label>
          <div className="cs-pair">
            <label>
              Systems hours
              <Input
                standalone
                type="number"
                min="0"
                step="any"
                value={systems}
                onChange={(e) => setSystems(e.target.value)}
              />
            </label>
            <label>
              Creative hours
              <Input
                standalone
                type="number"
                min="0"
                step="any"
                value={creative}
                onChange={(e) => setCreative(e.target.value)}
              />
            </label>
          </div>
          <label>
            Extra hours for both of you combined
            <Input
              standalone
              type="number"
              min="0"
              step="any"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
            />
          </label>
        </div>
        <div role="status">
          {quote ? (
            <>
              <dl>
                <div>
                  <dt>Original · {hours} hours</dt>
                  <dd>{money(quote.originalRate)}/hr</dd>
                </div>
                <div>
                  <dt>With revision · {revised} hours</dt>
                  <dd>{money(quote.revisedRate)}/hr</dd>
                </div>
                <div>
                  <dt>{DEPOSIT_SHARE * 100}% deposit</dt>
                  <dd>{money(quote.deposit)}</dd>
                </div>
              </dl>
              <p>Gross fee per combined hour, before expenses. A deposit is part of the fee.</p>
              {(over || change) && (
                <p className="cs-caution">
                  {over
                    ? 'The original scope exceeds the four-hour review cap.'
                    : 'The revision takes you over the four-hour review cap.'}{' '}
                  Keep the review to one path and quote additional work separately.
                </p>
              )}
              {Number(extra) > 0 && (
                <p>
                  To keep your original hourly rate, the extra time would cost{' '}
                  <strong>{money(quote.revisionFee)}</strong>. Agree on the change before starting.
                </p>
              )}
            </>
          ) : (
            <p>
              Fill in all three estimates. Use zero for unused time and allow some time for the
              original work.
            </p>
          )}
        </div>
      </div>
      <details>
        <summary>Practise the reply</summary>
        <p>
          One of you asks for an extra checkout. The other explains the original scope, what would
          change, the fee and when it could be ready. Switch roles and try it in writing.
        </p>
        <blockquote>
          We agreed to check the current checkout and welcome email. I can also test the second
          checkout. Would you like a separate estimate for that, or should we stick to the first
          one?
        </blockquote>
      </details>
    </section>
  );
}
