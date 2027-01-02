import { Tabs, Button, Input, Textarea } from '@bloomlab/design-system';
import { useState } from 'react';
import { money } from './course';
import { personalTarget } from './businessResults';
import {
  examplePlan,
  issue,
  labels,
  plan,
  type Estimate,
  type Field,
  type Inputs,
} from './retainerPlan';
import styles from './PricingPlanner.module.css';

function Choice({
  label,
  options,
  second,
  change,
}: {
  label: string;
  options: [string, string];
  second: boolean;
  change: (v: boolean) => void;
}) {
  return (
    <Tabs variant="segment" role="group" aria-label={label}>
      {options.map((name, index) => (
        <button
          key={name}
          aria-pressed={second === (index === 1)}
          onClick={() => change(index === 1)}
        >
          {name}
        </button>
      ))}
    </Tabs>
  );
}

type FormProps = { input: Inputs; change: (key: Field, value: string) => void };
function Fields({ input, change, keys }: FormProps & { keys: Field[] }) {
  return (
    <div className={styles.fields}>
      {keys.map((key) => {
        const warning = issue(key, input[key]);
        return (
          <label key={key}>
            {labels[key]}
            <Input
              standalone
              autoComplete="off"
              inputMode="decimal"
              maxLength={10}
              value={input[key]}
              aria-invalid={!!warning}
              aria-describedby={warning ? 'plan-' + key : undefined}
              onChange={(e) => change(key, e.target.value)}
            />
            {warning && <span id={'plan-' + key}>{warning}</span>}
          </label>
        );
      })}
    </div>
  );
}
function Forecast({ result, monthly }: { result: Estimate; monthly: boolean }) {
  return (
    <div className={styles.forecast}>
      <h3>My three-month outlook</h3>
      <p>
        Your share before costs is <b>{money(result.gross)}</b>
        {monthly ? ' each month for three months' : ' in month one only'}. The chart adds that to
        other income toward your {money(personalTarget)} monthly goal.
      </p>
      {result.forecast.map(({ month, total, gap }) => (
        <div key={month} className={styles.month}>
          <span>Month {month}</span>
          <strong>{money(total)}</strong>
          <span>{gap ? money(gap) + ' short' : 'Goal met'}</span>
          <div aria-hidden="true">
            <i style={{ width: Math.min(100, (total / personalTarget) * 100) + '%' }} />
          </div>
        </div>
      ))}
      <p>
        Without this work,{' '}
        {result.without
          ? money(result.without) + ' remains to reach your monthly goal.'
          : 'your other income covers the goal.'}
      </p>
    </div>
  );
}

function Person({
  name,
  hours,
  pay,
  rate,
  left,
}: {
  name: string;
  hours: number;
  pay: number;
  rate: number;
  left: number;
}) {
  return (
    <div>
      <b>
        {name} · {money(pay)}
      </b>
      <span>
        {hours} h at {money(rate)}/h
      </span>
      <strong>
        {Math.abs(left)} h {left < 0 ? 'over capacity' : 'still available'}
      </strong>
    </div>
  );
}

function Decision({
  result: r,
  pair,
  monthly,
}: {
  result: Estimate;
  pair: boolean;
  monthly: boolean;
}) {
  const headline = !r.fits ? 'Rescope the work' : r.short ? 'Revisit the fee' : 'Fits your limits';
  return (
    <div className={styles.ticket}>
      <div role="status">
        <small>{headline}</small>
        <strong>
          {money(r.fee)}
          {monthly ? ' / mo' : ''}
        </strong>
        <p>
          Minimum fee <b>{money(r.floor)}</b> ·{' '}
          {r.short ? money(r.short) + ' below minimum' : 'Rate covered'}
        </p>
      </div>
      <div className={styles.payout}>
        <Person name="You" hours={r.mine} pay={r.pay} rate={r.hourly} left={r.left} />
        {pair && (
          <Person
            name="Partner"
            hours={r.partner}
            pay={r.otherPay}
            rate={r.otherHourly}
            left={r.otherLeft}
          />
        )}
      </div>
      <p>
        Payouts are after direct costs and before taxes.{' '}
        {pair && 'The minimum protects both people at the same target rate.'}
      </p>
    </div>
  );
}

function Reply({
  result: r,
  monthly,
  scope,
}: {
  result: Estimate;
  monthly: boolean;
  scope: string;
}) {
  const period = monthly ? ' per month' : '';
  const advice = !r.fits
    ? 'Move part of the work to a later date or narrow the scope before quoting. A higher price alone won’t free up time.'
    : r.short
      ? 'Keep the scope and counter at the minimum fee, or remove a deliverable and check the hours again.'
      : 'Confirm the deliverables and agree on how to handle extra requests before accepting.';
  const price = Math.max(r.fee, r.floor);
  const quote = !r.fits
    ? 'Which deliverable needs to go live first? I can split the work into phases and confirm timing before we agree on a fee.'
    : 'For ' +
      money(price) +
      period +
      ', I can cover ' +
      scope.trim() +
      ' within ' +
      r.combined +
      ' total hours' +
      period +
      ', including review and testing. I’ll quote extra work for approval before starting it.' +
      (monthly ? ' Let’s agree on how to handle unused hours before we start.' : '');
  return (
    <div className={styles.reply}>
      <h3>How to respond</h3>
      <p>{advice}</p>
      {scope.trim() ? (
        <blockquote>{quote}</blockquote>
      ) : (
        <p>Describe the deliverables to see a sample reply.</p>
      )}
      <p>Draft only. Check terms before sharing.</p>
      {scope.trim() && (
        <a
          className="cs-main"
          download="bloomdeck-scope.txt"
          href={
            'data:text/plain;charset=utf-8,' +
            encodeURIComponent(quote.replace(/[\uD800-\uDFFF]/gu, '\uFFFD'))
          }
        >
          Download reply
        </a>
      )}
    </div>
  );
}

const soloFields: Field[] = ['fee', 'cost', 'hours', 'available', 'rate', 'income'];
const pairFields: Field[] = ['partner', 'room', 'share'];
export function PricingPlanner({ sheet }: { sheet?: string[] }) {
  const [input, set] = useState(examplePlan);
  const [pair, split] = useState(false);
  const [monthly, repeat] = useState(false);
  const [challenge, test] = useState(false);
  const [scope, describe] = useState('one workshop registration page and its reminder emails');
  const result = plan(input, pair, monthly, challenge);
  const base = plan(input, pair, monthly, false);
  const props = { input, change: (key: Field, value: string) => set({ ...input, [key]: value }) };
  function loadQuote() {
    if (!sheet) return;
    const [delivery = 0, review = 0, rate, cost, fee] = sheet.map(Number);
    set({
      ...input,
      hours: String(Math.round((delivery + review) * 100) / 100),
      rate: String(rate),
      cost: String(cost),
      fee: String(fee),
    });
    split(false);
    test(false);
    repeat(false);
  }
  return (
    <section aria-label="Pricing planner" className={styles.planner} data-review-private>
      <div className={styles.controls}>
        <Choice
          label="Billing"
          options={['One project', 'Monthly retainer']}
          second={monthly}
          change={repeat}
        />
        <Choice label="Team" options={['Solo', 'With a partner']} second={pair} change={split} />
      </div>
      <p>
        Private practice in USD. Examples reset when you leave. Nothing is saved, shared or sent to
        AI.
      </p>
      <div className={styles.layout}>
        <div>
          <h3>{monthly ? 'One month of support' : 'One project this month'}</h3>
          {sheet && (
            <Button onClick={loadQuote}>Load hours, rate, costs and fee from my estimate</Button>
          )}
          <label>
            Included work
            <Textarea
              standalone
              rows={2}
              value={scope}
              maxLength={240}
              autoComplete="off"
              onChange={(e) => describe(e.target.value)}
            />
          </label>
          <p>
            Include calls, revisions and QA. Count only unbooked hours and leave this deal out of
            other income.
          </p>
          <Fields {...props} keys={soloFields} />
          {pair && (
            <>
              <h3>Divide the work</h3>
              <p>
                Split the fee and costs by the same percentage. Your partner gets the remainder.
              </p>
              <Fields {...props} keys={pairFields} />
            </>
          )}
          <h3>Practice a negotiation</h3>
          <label className="cs-check">
            <input type="checkbox" checked={challenge} onChange={(e) => test(e.target.checked)} />
            “Can you add a revision and bring the price down?”
          </label>
          {challenge && (
            <>
              <Fields {...props} keys={['extra', 'discount']} />
              {base && (
                <p>
                  Original fee {money(base.fee)} · Your rate {money(base.hourly)}/h
                </p>
              )}
            </>
          )}
        </div>
        {result && base ? (
          <div>
            <Decision result={result} pair={pair} monthly={monthly} />
            <Forecast result={result} monthly={monthly} />
            <Reply result={result} monthly={monthly} scope={scope} />
          </div>
        ) : (
          <p role="alert">Check the highlighted amounts to see your estimate.</p>
        )}
      </div>
    </section>
  );
}
