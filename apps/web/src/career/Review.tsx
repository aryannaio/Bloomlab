import { QuotePractice } from './QuotePractice';
import { useState } from 'react';
import {
  command,
  lookup,
  money,
  monthOf,
  monthStarts,
  months,
  weeks,
  stamp,
  type Context,
  type Entry,
} from './course';

export function EntryField({
  ctx,
  field,
  label,
  number = false,
  shared = false,
}: {
  ctx: Context;
  field: string;
  label: string;
  number?: boolean;
  shared?: boolean;
}) {
  const item = lookup(ctx.course, field, shared ? 'team' : ctx.course.seat);
  const [draft, edit] = useState<{ text: string; prior?: Entry }>();
  const stale = draft && draft.prior?.revision !== item?.revision;
  const change = (text: string) => edit({ text, prior: draft ? draft.prior : item });
  const text = draft?.text ?? String(item?.value ?? '');
  return (
    <form
      className="cs-field"
      data-draft={draft ? 'pending' : undefined}
      onSubmit={async (e) => {
        e.preventDefault();
        if (!draft || stale) return;
        if (await ctx.update(command(field, number ? Number(text) : text, item))) edit(undefined);
      }}
    >
      <label>
        {label}
        {number ? (
          <input
            type="number"
            readOnly={ctx.busy}
            min={0}
            required
            step={shared && !field.endsWith('-5') ? 1 : 0.01}
            max={shared ? 1000000 : 10000000}
            placeholder="0"
            value={text}
            onChange={(e) => change(e.target.value)}
          />
        ) : (
          <textarea
            readOnly={ctx.busy}
            rows={4}
            maxLength={2400}
            value={text}
            onChange={(e) => change(e.target.value)}
            placeholder="Use aliases. Leave out sensitive details."
          />
        )}
      </label>
      {draft && (
        <div className="cs-row">
          {stale ? (
            <span>Changed elsewhere. Copy your draft first, then reload the current value.</span>
          ) : (
            <button className="cs-main" disabled={ctx.busy}>
              Save
            </button>
          )}
          <button type="button" disabled={ctx.busy} onClick={() => edit(undefined)}>
            {stale ? 'Reload value' : 'Cancel'}
          </button>
        </div>
      )}
    </form>
  );
}

const personalTarget = 2500;
const sampleFees = { review: 350, checkout: 997, course: 2500, group: 4000 };
const measures = [
  'Approaches',
  'Useful replies',
  'Calls held',
  'Proposals',
  'Paid starts',
  'Sales hours',
];
export function Review({
  ctx,
  week,
  pick,
}: {
  ctx: Context;
  week: number;
  pick: (w: number) => void;
}) {
  const m = monthOf(week),
    first = monthStarts[m]!,
    end = monthStarts[m + 1]!;
  const pay = (i: number) => Number(lookup(ctx.course, 'income-' + m + '-' + i)?.value ?? 0);
  const sum = pay(0) + pay(1);
  const totals = measures.map((_, i) =>
    weeks
      .slice(first, end)
      .reduce(
        (n, __, j) =>
          n + Number(lookup(ctx.course, 'activity-' + (first + j) + '-' + i, 'team')?.value ?? 0),
        0,
      ),
  );
  const [reach, replies, calls, quotes, wins] = totals;
  const tip = wins
    ? 'Compare delivery hours with your estimate and ask what recurs next month.'
    : quotes
      ? 'Check the decision date. Ask what is holding up the decision.'
      : calls
        ? 'Check budget, authority and timing before proposing a scope.'
        : replies
          ? 'Ask for a recent example. Offer a short call or an email exchange.'
          : Number(reach) >= 10
            ? 'Review your target buyers before sending more messages. Change one question and test again.'
            : 'Ask past buyers about their next round and approach complementary partners.';
  return (
    <div className="cs-columns">
      <article>
        <h2>Shared sales activity</h2>
        <p>Count real team totals once. Save each edited field before switching weeks.</p>
        <label>
          Training week
          <select value={week} onChange={(e) => pick(Number(e.target.value))}>
            {weeks.map((w, i) => (
              <option key={w.id} value={i}>
                Week {i + 1} / {w.name}
              </option>
            ))}
          </select>
        </label>
        <div className="cs-pair">
          {measures.map((label, i) => (
            <EntryField
              key={week + '-' + i}
              ctx={ctx}
              label={label}
              field={'activity-' + week + '-' + i}
              number
              shared
            />
          ))}
        </div>
        <h3>
          Month {m + 1} / {months[m]}
        </h3>
        {measures.map((label, i) => (
          <p className="cs-row" key={label}>
            {label}
            <b>{totals[i]}</b>
          </p>
        ))}
        <p>{tip}</p>
      </article>
      <article>
        <small>Private to your account</small>
        <h2>Personal income</h2>
        <p>
          Month {m + 1} / {stamp(ctx.course.start, first * 7)} –{' '}
          {stamp(ctx.course.start, end * 7 - 1)}. Count your share of receipts in USD. Exclude
          client revenue and unpaid invoices.
        </p>
        <EntryField
          key={'r' + m}
          ctx={ctx}
          field={'income-' + m + '-0'}
          label="Recurring payments"
          number
        />
        <EntryField
          key={'p' + m}
          ctx={ctx}
          field={'income-' + m + '-1'}
          label="Project payments"
          number
        />
        <h3>{money(sum)} received</h3>
        <progress
          aria-label="Personal income target"
          max={personalTarget}
          value={Math.min(sum, personalTarget)}
        />
        <p>
          {sum >= personalTarget
            ? 'Personal target met'
            : money(personalTarget - sum) + ' to your ' + money(personalTarget) + ' target'}
        </p>
        <EntryField
          key={'n' + m}
          ctx={ctx}
          field={'reflection-' + m}
          label="What earned money? What will you change?"
        />
      </article>
    </div>
  );
}
export function Sales({ ctx }: { ctx: Context }) {
  return (
    <div className="cs-columns">
      <article>
        <h2>Find the next paid project</h2>
        <p>
          Start with coaches or educators who have sold a program before. Choose a real enrollment
          date and a business contact route they welcome.
        </p>
        <ol>
          <li>
            <b>Monday.</b> Ask three past buyers or collaborators which step took the most time last
            round.
          </li>
          <li>
            <b>Tuesday.</b> Ask three launch copywriters or designers who implements their approved
            files.
          </li>
          <li>
            <b>Wednesday.</b> Look for four owners with a cohort opening in 4–12 weeks. Check the
            dated offer and ask one specific question. Skip bad fits.
          </li>
          <li>
            <b>Thursday.</b> Follow up on agreed dates. Respect refusals. Keep one owner per
            conversation.
          </li>
          <li>
            <b>Friday.</b> Compare replies by source, hours and money received. Test one change
            after ten relevant conversations.
          </li>
        </ol>
        <h3>Practise a 15-minute call</h3>
        <p>
          Ask about the last launch. Walk through a recent sale and find the manual steps. Confirm
          budget, deadline, approvals and available assets. Repeat the problem back and offer the
          smallest useful scope. Agree a decision date.
        </p>
        <blockquote>
          When someone joins after the first session, how do you get them caught up?
        </blockquote>
        <p>
          Take turns. Score one point each for listening, a concrete example, a scope boundary, a
          test and a next date. Repeat under four.
        </p>
      </article>
      <article>
        <h2>Test your pricing</h2>
        <p>Example scopes in USD. Pick one. Verify hours and buyer economics first.</p>
        <p>
          <b>Review for {money(sampleFees.review)}.</b> One agreed path, a controlled test, findings
          and a walkthrough. Cap at four combined hours.
        </p>
        <p>
          <b>Checkout setup from {money(sampleFees.checkout)}.</b> Existing product, sales page, one
          payment option, thank-you page and three emails.
        </p>
        <p>
          <b>Course launch for {money(sampleFees.course)}.</b> Ten supplied lessons, five supplied
          emails, checkout, access, one review and a handoff.
        </p>
        <p>
          <b>Group launch for {money(sampleFees.group)}.</b> Include a waitlist, price windows, late
          arrivals, 20 supplied lessons and ten supplied emails total, rehearsal and five scheduled
          days of checks.
        </p>
        <p>
          Agree on dates, inputs, exclusions, approval and payment in writing. For fixed work,
          consider half upfront and half on acceptance. Avoid sales guarantees.
        </p>
        <QuotePractice fees={sampleFees} />
        <details>
          <summary>Workshop and camera practice</summary>
          <p>
            Bring an anonymized proposal to a workshop. Ask what evidence the buyer needs. Test one
            change with five people. Start with written recaps and carousels, then narrate a screen
            walkthrough in private. Take turns leading a call. Camera use is optional.
          </p>
        </details>
        <EntryField ctx={ctx} field="sales" label="Next conversations / private notes" />
      </article>
    </div>
  );
}
