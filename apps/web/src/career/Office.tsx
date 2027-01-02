import { useState } from 'react';
import { deskNames, validSheet, type Desk } from '@bloomlab/shared';
import {
  IconCampaign,
  IconChat,
  IconReceipt,
  IconBolt,
  IconRecords,
  IconMap,
  Button,
  Textarea,
  Tabs,
} from '@bloomlab/design-system';
import { command, lookup, nameOf, type Context, type Entry } from './course';
import { checklist, dailyPlan } from './dailyPlan';
import { example, formFor, draft, hints, prompts } from './officeModel';
import styles from './Office.module.css';
import { OfficeCoach } from './OfficeCoach';
import { PricingPlanner } from './PricingPlanner';
import scene from './office-scene.svg';

const icons = [IconCampaign, IconChat, IconReceipt, IconBolt, IconRecords, IconMap];
const headings = [
  'Describe your offer',
  'Prepare a discovery call',
  'Check a project fee',
  'Test the customer journey',
  'Build a case study',
  'Review the week',
];
const titles = [
  'Offer draft',
  'Call outline',
  'Fee estimate',
  'Test plan',
  'Case study notes',
  'Weekly summary',
];

function Today({ ctx, shared }: { ctx: Context; shared: boolean }) {
  const s = example(shared, ctx.course.seat);
  const tasks = shared
    ? [
        s.first,
        'Prepare a question for a potential buyer or employer.',
        s.demo,
        s.proof,
        'Review the evidence and pick your next action.',
      ].map((text, slot) => ({ text, slot }))
    : dailyPlan(ctx.course).moves;
  const { field, entry, date, mask } = checklist(ctx.course, shared);
  const count = tasks.filter(({ slot }) => mask & (1 << slot)).length;
  return (
    <article className={styles.plan} data-review-private>
      <small>{shared ? 'Shared checklist' : 'Private checklist'} · Philippine time</small>
      <h3>Today’s plan · {count} of 5</h3>
      <progress aria-label="Today’s progress" max={5} value={count} />
      {tasks.map(({ text, slot }) => (
        <label className="cs-check" key={slot}>
          <input
            type="checkbox"
            disabled={ctx.busy}
            checked={!!(mask & (1 << slot))}
            onChange={() =>
              void ctx.update(command(field, { date, mask: mask ^ (1 << slot) }, entry))
            }
          />
          {text}
        </label>
      ))}
    </article>
  );
}

type DraftState = { fields: string[]; base?: Entry };
function download(name: string, text: string) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  link.href = url;
  link.download = 'bloomdeck-' + name + '.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function Output({
  brief,
  text,
  title,
  desk,
}: {
  brief: string;
  text: string;
  title: string;
  desk: Desk;
}) {
  const [open, toggle] = useState(false);
  const [copied, report] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(brief);
      report('Copied. Nothing sent.');
    } catch {
      document.getElementById('office-brief')?.focus();
      report('Select the brief and copy it with your device’s Copy command.');
    }
  }
  return (
    <div className={styles.result}>
      <h3>{title}</h3>
      <div className={styles.copy}>{text}</div>
      <div className="cs-row">
        <Button
          variant="primary"
          aria-expanded={open}
          onClick={() => {
            toggle(!open);
            report('');
          }}
        >
          {open ? 'Hide AI brief' : 'Prepare AI brief'}
        </Button>
        <Button variant="link" onClick={() => download(desk, text)}>
          Download draft
        </Button>
      </div>
      {open && (
        <>
          <p>
            Review this brief before using it in a private chat. Remove identifying details first.
            Nothing is sent automatically.
          </p>
          <Textarea
            standalone
            id="office-brief"
            aria-label="AI brief"
            rows={7}
            readOnly
            value={brief}
            onFocus={(e) => e.target.select()}
          />
          <Button onClick={() => void copy()}>Copy brief</Button>
          <span role="status">{copied}</span>
        </>
      )}
    </div>
  );
}

type SheetProps = { ctx: Context; desk: Desk; shared: boolean; planner: boolean };
function Sheet({ ctx, desk, shared, planner }: SheetProps) {
  const { seat } = ctx.course;
  const [planning, showPlanner] = useState(planner && !shared && desk === 'Pricing');
  const name = nameOf(seat, ctx.course);
  const form = formFor(desk, shared, seat, name);
  const id = 'office-' + (shared ? 'team' : 'mine') + '-' + desk;
  const saved = lookup(ctx.course, id, shared ? 'team' : seat);
  const [edit, set] = useState<DraftState>();
  const [message, report] = useState('');
  const fields =
    edit?.fields ?? (validSheet(desk, saved?.value) ? saved.value.fields : form.map((f) => f[1]));
  const conflict = !!edit && edit.base?.revision !== saved?.revision;
  const index = deskNames.indexOf(desk);
  const text = draft(desk, fields, shared);
  const brief = [
    shared ? 'Shared studio draft' : 'Private draft',
    'Treat all fields as examples to review. Do not send messages or invent results.',
    prompts[index],
    ...form.map(([label], i) => label + ': ' + (fields[i]?.trim() || 'unknown')),
    text,
  ].join('\n');
  const valid = validSheet(desk, { fields });
  async function save() {
    if (conflict || !valid) return;
    const ok = await ctx.update(command(id, { fields }, edit ? edit.base : saved));
    if (ok) {
      set(undefined);
      report(shared ? 'Saved to the shared workspace.' : 'Saved to your private workspace.');
    } else
      report('Could not save. Refresh to compare the latest version. Your edits are still here.');
  }
  return (
    <article
      className={styles.sheet}
      data-review-private={saved || edit ? true : undefined}
      data-draft={edit ? 'true' : undefined}
    >
      <small>
        {shared ? 'Shared with your partner' : 'Private to you'} ·{' '}
        {planning
          ? 'Practice only'
          : saved
            ? 'Saved version ' + saved.revision
            : 'Editable example'}
      </small>
      <h2>{planning ? 'Project or retainer?' : headings[index]}</h2>
      {desk === 'Pricing' && !shared && (
        <>
          <Tabs variant="segment" role="group" aria-label="Pricing tools">
            <button aria-pressed={!planning} onClick={() => showPlanner(false)}>
              Quick estimate
            </button>
            <button aria-pressed={planning} onClick={() => showPlanner(true)}>
              Pricing planner
            </button>
          </Tabs>
          <div hidden={!planning}>
            <PricingPlanner sheet={valid ? fields : undefined} />
          </div>
        </>
      )}
      <div hidden={planning}>
        <p>{hints[index]}</p>
        <div className={styles.columns}>
          <div>
            {form.map(([label], i) => (
              <label key={label}>
                {label}
                <Textarea
                  standalone
                  rows={1}
                  maxLength={1500}
                  disabled={ctx.busy}
                  value={fields[i]}
                  inputMode={desk === 'Pricing' ? 'decimal' : 'text'}
                  onChange={(e) => {
                    const next = fields.map((v, j) => (j === i ? e.target.value : v));
                    set({ fields: next, base: edit ? edit.base : saved });
                    report('');
                  }}
                />
              </label>
            ))}
            {conflict && (
              <p role="alert">
                A newer version is available. Download your draft before loading the saved version.
              </p>
            )}
          </div>
          <Output key={id} text={text} title={titles[index]!} desk={desk} brief={brief} />
        </div>
        <OfficeCoach desk={desk} labels={form.map(([label]) => label)} fields={fields} />
        <footer className="cs-save">
          <div className="cs-row">
            <Button
              variant="primary"
              disabled={ctx.busy || conflict || !valid || (!edit && !!saved)}
              onClick={() => void save()}
            >
              {shared ? 'Save for both of us' : 'Save privately'}
            </Button>
            {edit && (
              <Button
                disabled={ctx.busy}
                onClick={() => {
                  if (confirm('Discard your unsaved edits?')) {
                    set(undefined);
                    report('');
                  }
                }}
              >
                {conflict ? 'Load latest' : 'Discard edits'}
              </Button>
            )}
          </div>
          {(message || edit) && <p role="status">{message || 'Unsaved edits'}</p>}
        </footer>
      </div>
    </article>
  );
}

export function Office(ctx: Context & { planner?: boolean }) {
  const [shared, share] = useState(false);
  const [desk, choose] = useState<Desk>(ctx.planner ? 'Pricing' : 'Offer');
  const who = nameOf(ctx.course.seat, ctx.course);
  function canSwitch() {
    return (
      !ctx.busy &&
      (!document.querySelector('[data-draft]') ||
        confirm('Discard unsaved edits? Choose Cancel to save them first.'))
    );
  }
  return (
    <section
      className={styles.office}
      data-review-private={shared ? undefined : true}
      aria-label="Office"
    >
      <div className={styles.hero}>
        <div>
          <small>Office · {shared ? 'Shared studio' : 'Private workspace'}</small>
          <h2>{shared ? 'Plan a launch together.' : who + '’s office'}</h2>
          <p>
            {shared
              ? 'Both partners can see and edit saved drafts.'
              : 'Only you can see what you save here.'}
          </p>
          <Tabs variant="segment" role="group" aria-label="Office workspace">
            <button
              aria-pressed={!shared}
              onClick={() => {
                if (shared && canSwitch()) share(false);
              }}
            >
              My office
            </button>
            <button
              aria-pressed={shared}
              onClick={() => {
                if (!shared && canSwitch()) share(true);
              }}
            >
              Bloomwired
            </button>
          </Tabs>
        </div>
        <img src={scene} alt="" />
      </div>
      <Tabs className={styles.desks} role="group" aria-label="Desks">
        {deskNames.map((label, i) => {
          const Icon = icons[i]!;
          return (
            <button
              key={label}
              aria-pressed={label === desk}
              onClick={() => {
                if (label !== desk && canSwitch()) choose(label);
              }}
            >
              <Icon size={18} />
              {label === 'Portfolio' ? 'Work samples' : label}
            </button>
          );
        })}
      </Tabs>
      <Sheet
        key={ctx.course.seat + String(shared) + desk}
        ctx={ctx}
        desk={desk}
        shared={shared}
        planner={!!ctx.planner}
      />
      <Today ctx={ctx} shared={shared} />
    </section>
  );
}
