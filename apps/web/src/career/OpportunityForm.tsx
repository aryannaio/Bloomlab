import { Input, Select, Button } from '@bloomlab/design-system';
import { useEffect, useRef, useState } from 'react';
import { finishedDeal, opportunity, stages, won, type Deal } from '@bloomlab/shared';
import { today, type Context } from './course';
import { offerTests, pipelineRows } from './pipelineModel';
import s from './Pipeline.module.css';

type Props = {
  ctx: Context;
  shared: boolean;
  initial: Deal | undefined;
  conflict: boolean;
  save: (d: Deal) => Promise<void>;
  cancel: () => void;
};
const responseOptions = ['Untested', 'Waiting', 'Interested'] as const;
function readDeal(form: HTMLFormElement, stage: Deal['stage'], seat: Deal['lead']) {
  const data = new FormData(form);
  const text = (field: string) => String(data.get(field) ?? '').trim();
  const closed = finishedDeal(stage);
  return opportunity({
    label: text('label'),
    stage,
    problem: text('problem'),
    lead: text('lead') || seat,
    amount: text('amount') ? Number(text('amount')) : null,
    action: closed ? '' : text('action'),
    date: closed ? '' : text('date'),
    offer: text('offer'),
    response: won(stage) ? 'Accepted' : text('response'),
    note: text('note'),
  });
}

export function OpportunityForm({ ctx, shared, initial, conflict, save, cancel }: Props) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);
  const [stage, choose] = useState<Deal['stage']>(initial?.stage ?? 'Prospect');
  const [error, warn] = useState('');
  const [dirty, touch] = useState(false);

  const mode = shared ? 'Save to Bloomwired' : 'Save privately';
  function submit(form: HTMLFormElement) {
    const d = readDeal(form, stage, ctx.course.seat);
    if (!d)
      return warn(
        'Check the name, problem, offer, amount and next step. Use a real date and a nonnegative estimate or leave it blank.',
      );
    warn('');
    void save(d);
  }
  return (
    <form
      data-draft={dirty ? 'true' : undefined}
      onChange={() => touch(true)}
      onSubmit={(e) => {
        e.preventDefault();
        if (!conflict && !ctx.busy) submit(e.currentTarget);
      }}
    >
      <h3 ref={title} tabIndex={-1}>
        {initial ? 'Edit opportunity' : 'New opportunity'}
      </h3>
      <p>
        Use a nickname. Leave out contact details, private correspondence and confidential records.
      </p>
      <fieldset disabled={ctx.busy}>
        <Basics ctx={ctx} initial={initial} stage={stage} shared={shared} choose={choose} />
        <OfferFields ctx={ctx} initial={initial} stage={stage} shared={shared} />
      </fieldset>
      <SaveActions {...{ ctx, conflict, error, mode, cancel, dirty }} />
    </form>
  );
}
type Fields = Pick<Props, 'ctx' | 'shared' | 'initial'> & { stage: Deal['stage'] };
function Basics({
  ctx,
  shared,
  initial,
  stage,
  choose,
}: Fields & { choose: (stage: Deal['stage']) => void }) {
  return (
    <>
      {' '}
      <div className={s.grid}>
        <label>
          Client nickname
          <Input
            standalone
            required
            name="label"
            maxLength={70}
            placeholder="Studio North"
            defaultValue={initial?.label}
          />
        </label>
        <label>
          Stage
          <Select
            standalone
            name="stage"
            value={stage}
            onChange={(e) => choose(e.target.value as Deal['stage'])}
          >
            {stages.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </Select>
        </label>
        {shared && (
          <label>
            Owner
            <Select standalone name="lead" defaultValue={initial?.lead ?? ctx.course.seat}>
              {ctx.course.members.map((m) => (
                <option key={m.seat} value={m.seat}>
                  {m.name}
                </option>
              ))}
            </Select>
          </label>
        )}
        <NextStep initial={initial} closed={finishedDeal(stage)} />{' '}
      </div>
      {stage === 'Closed' && (
        <p>Closing removes this reminder. Respect a refusal and stop outreach.</p>
      )}
      {stage === 'Completed' && (
        <p>Reminders stop. The project stays in Clients and counts as accepted.</p>
      )}
    </>
  );
}
function NextStep({ initial, closed }: { initial: Props['initial']; closed: boolean }) {
  return (
    <>
      {' '}
      <label>
        Estimated USD (optional)
        <Input
          standalone
          type="number"
          name="amount"
          min="0"
          max="1000000"
          step="0.01"
          defaultValue={initial?.amount ?? ''}
        />
      </label>
      <label>
        Business problem
        <Input
          standalone
          required
          name="problem"
          maxLength={240}
          placeholder="Trial bookings go to the homepage"
          defaultValue={initial?.problem}
        />
      </label>
      <label hidden={closed}>
        Next action
        <Input
          standalone
          required={!closed}
          name="action"
          maxLength={140}
          placeholder="Check where the trial link opens"
          defaultValue={initial?.action}
        />
      </label>
      <label hidden={closed}>
        Follow-up date
        <Input
          standalone
          required={!closed}
          name="date"
          type="date"
          min="2000-01-01"
          max="2099-12-31"
          defaultValue={initial?.date || today()}
        />
      </label>
    </>
  );
}
function OfferFields({ ctx, shared, initial, stage }: Fields) {
  const offers = offerTests(pipelineRows(ctx.course, shared));
  const closed = finishedDeal(stage);
  const [signal, setSignal] = useState(initial?.response ?? 'Untested');
  const response = won(stage)
    ? 'Accepted'
    : signal === 'Accepted' || (!closed && signal === 'Declined')
      ? 'Untested'
      : signal;

  return (
    <>
      {' '}
      <h3>Test an offer</h3>
      <p>
        Reuse the same short wording to compare results. A win counts as accepted. Choose Waiting
        after you make the offer. Choose Closed to record a refusal.
      </p>
      <div className={s.grid}>
        <label>
          Offer wording
          <Input
            standalone
            name="offer"
            list="known-offers"
            maxLength={140}
            required={response !== 'Untested'}
            placeholder="Fix the mobile booking path in a week"
            defaultValue={initial?.offer}
          />
        </label>
        <datalist id="known-offers">
          {offers.map((o) => (
            <option key={o.title} value={o.title} />
          ))}
        </datalist>
        <label>
          Buyer response
          <Select
            standalone
            name="response"
            value={response}
            disabled={won(stage)}
            onChange={(e) => setSignal(e.target.value as Deal['response'])}
          >
            {responseOptions.map((v) => (
              <option key={v}>{v}</option>
            ))}
            {stage === 'Closed' && <option>Declined</option>}
            {won(stage) && <option>Accepted</option>}
          </Select>
        </label>
        <label className={s.wide}>
          Feedback or objection (optional)
          <Input
            standalone
            name="note"
            maxLength={240}
            defaultValue={initial?.note}
            placeholder="Summarize what the buyer said in your own words"
          />
        </label>
      </div>
    </>
  );
}
function SaveActions({
  ctx,
  conflict,
  error,
  mode,
  cancel,
  dirty,
}: Pick<Props, 'ctx' | 'conflict' | 'cancel'> & { error: string; mode: string; dirty: boolean }) {
  return (
    <>
      {' '}
      {conflict && (
        <p role="alert">
          This opportunity changed on another device. Keep a copy of your edits, then cancel and
          reopen it to see the latest version.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="cs-row">
        <Button type="submit" variant="primary" disabled={ctx.busy || conflict}>
          {ctx.busy ? 'Saving…' : mode}
        </Button>
        <Button
          type="button"
          disabled={ctx.busy}
          onClick={() => {
            if (!dirty || confirm('Discard your changes?')) cancel();
          }}
        >
          Cancel
        </Button>
      </div>
    </>
  );
}
