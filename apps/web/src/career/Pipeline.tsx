import { Avatar, stageColor, StageBadge, Button, Tabs } from '@bloomlab/design-system';
import { useState } from 'react';
import { stages, won, type Deal } from '@bloomlab/shared';
import { command, money, nameOf, today, type Context } from './course';
import { due, dueForMe, offerTests, openDeal, pipelineRows, type Row } from './pipelineModel';
import { OpportunityForm } from './OpportunityForm';
import s from './Pipeline.module.css';

type View = 'Open' | 'Due' | 'Clients' | 'Closed' | 'Offer tests';
function filters(rows: Row[], day: string) {
  return {
    Open: rows.filter((r) => openDeal(r.deal)),
    Due: rows.filter((r) => due(r.deal, day)),
    Clients: rows.filter((r) => won(r.deal.stage)),
    Closed: rows.filter((r) => r.deal.stage === 'Closed'),
  };
}

function Tests({ tests }: { tests: ReturnType<typeof offerTests> }) {
  return (
    <div>
      <h3>Which offers get a response?</h3>
      <p>
        Use the same offer wording for comparable buyers. Change one thing at a time, such as the
        deadline or the scope. Each opportunity counts once, using its latest response.
      </p>
      {!tests.length && (
        <p>
          Give an opportunity a short offer, like “Test checkout before launch”. Mark it as waiting
          only after you’ve actually offered it.
        </p>
      )}
      {tests.map((t) => (
        <div key={t.title} className={s.test}>
          <strong>{t.title}</strong>
          <div className={s.bar} aria-hidden="true">
            {[t.accepted, t.interested, t.declined, t.waiting].map((n, i) => (
              <span key={i} style={{ flexGrow: n }} />
            ))}
          </div>
          <div className={s.counts}>
            <b>{t.tested} tested</b>
            <span>{t.accepted} accepted</span>
            <span>{t.interested} interested</span>
            <span>{t.declined} declined</span>
            <span>{t.waiting} waiting</span>
          </div>
          <p>
            {!t.tested
              ? 'Ask a suitable buyer how they solved this problem last time.'
              : t.accepted
                ? 'Check which part the buyer valued before repeating this offer.'
                : t.interested
                  ? 'Ask what would need to be true for them to start.'
                  : t.declined
                    ? 'Review the objection. Test one change with a different buyer.'
                    : 'No decision yet. Wait for the agreed follow-up date.'}
          </p>
          {!!t.notes.length && (
            <details>
              <summary>Buyer feedback ({t.notes.length})</summary>
              <ul>
                {t.notes.map((note, i) => (
                  <li key={i}>{note}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      ))}
    </div>
  );
}

function Opportunity({
  row,
  day,
  owner,
  edit,
}: {
  row: Row;
  day: string;
  owner: string;
  edit: () => void;
}) {
  const d = row.deal;
  return (
    <div className={s.deal}>
      <div>
        <small>
          <StageBadge stage={d.stage} /> · <Avatar name={owner} />
          {owner}
        </small>
        <strong>{d.label}</strong>
        <p>{d.problem}</p>
      </div>
      <div>
        {d.date && (
          <>
            <small data-due={due(d, day)}>
              {d.date === day ? 'Today' : d.date < day ? 'Overdue · ' + d.date : d.date}
            </small>
            <strong>{d.action}</strong>
          </>
        )}
        {d.offer && (
          <p>
            {d.offer} · {d.response}
          </p>
        )}
      </div>
      <div className={s.end}>
        <b>{d.amount === null ? 'Unpriced' : money(d.amount)}</b>
        <Button aria-label={'Edit ' + d.label} onClick={edit}>
          Edit
        </Button>
      </div>
    </div>
  );
}

function List({
  ctx,
  rows,
  edit,
  view,
  show,
}: {
  view: View;
  show: (view: View) => void;
  ctx: Context;
  rows: Row[];
  edit: (r: Row) => void;
}) {
  const day = today();
  const groups = filters(rows, day);
  const tests = offerTests(rows);

  const views: View[] = ['Open', 'Due', 'Clients', 'Closed', 'Offer tests'];
  return (
    <>
      {view === 'Open' && <Summary rows={groups.Open} />}
      <Tabs variant="segment" role="group" aria-label="Pipeline views">
        {views.map((v) => (
          <button key={v} aria-pressed={v === view} onClick={() => show(v)}>
            {v} · {v === 'Offer tests' ? tests.length : groups[v].length}
          </button>
        ))}
      </Tabs>
      {view === 'Offer tests' ? (
        <Tests tests={tests} />
      ) : (
        <>
          {groups[view].map((row) => (
            <Opportunity
              key={row.entry.field}
              owner={nameOf(row.deal.lead, ctx.course)}
              day={day}
              row={row}
              edit={() => edit(row)}
            />
          ))}
          {!groups[view].length && (
            <p>
              {view === 'Due'
                ? 'No actions due today or overdue.'
                : view === 'Clients'
                  ? 'Won projects, delivery and retainers will appear here.'
                  : view === 'Closed'
                    ? 'Closed opportunities stay here for reference.'
                    : 'Add a potential client and choose one useful next step. Start with a specific problem you can check.'}
            </p>
          )}
        </>
      )}
    </>
  );
}

type Edit = { field: string; row?: Row };
export function Pipeline({
  ctx,
  openDue = false,
  initialTeam,
}: {
  ctx: Context;
  openDue?: boolean;
  initialTeam?: boolean;
}) {
  const { view, show, shared, share, edit, setEdit, message, report, rows, start, save } =
    usePipeline(ctx, openDue, initialTeam);
  return (
    <article data-review-private className={s.panel} aria-label="Client pipeline">
      <Header {...{ shared, share, edit, show, report, start }} />
      {message && <p role="status">{message}</p>}
      {edit ? (
        <OpportunityForm
          ctx={ctx}
          shared={shared}
          initial={edit.row?.deal}
          conflict={
            rows.find((r) => r.entry.field === edit.field)?.entry.revision !==
            edit.row?.entry.revision
          }
          save={save}
          cancel={() => {
            report('');
            setEdit(undefined);
          }}
        />
      ) : (
        <List
          view={view}
          show={(v) => {
            report('');
            show(v);
          }}
          ctx={ctx}
          rows={rows}
          edit={start}
        />
      )}
    </article>
  );
}
function usePipeline(ctx: Context, openDue: boolean, initialTeam?: boolean) {
  const [view, show] = useState<View>(openDue ? 'Due' : 'Open');
  const [shared, share] = useState(
    () => initialTeam ?? (openDue && dueForMe(ctx.course, today())[0]?.entry.owner === 'team'),
  );
  const [edit, setEdit] = useState<Edit>();
  const [message, report] = useState('');
  const rows = pipelineRows(ctx.course, shared);
  const start = (row?: Row) => {
    report('');
    setEdit({
      field:
        row?.entry.field ?? 'opportunity-' + (shared ? 'team' : 'mine') + '-' + crypto.randomUUID(),
      row,
    });
  };
  async function save(deal: Deal) {
    if (!edit) return;
    const ok = await ctx.update(command(edit.field, deal, edit.row?.entry));
    if (!ok) {
      report('Could not confirm the save. Refresh to compare versions. Your draft is still open.');
      return;
    }
    setEdit(undefined);
    const target = won(deal.stage) ? 'Clients' : deal.stage === 'Closed' ? 'Closed' : 'Open';
    show(target);
    report(
      deal.label +
        ' saved in ' +
        (shared ? 'Bloomwired' : 'your private pipeline') +
        ' · ' +
        target,
    );
  }

  return { view, show, shared, share, edit, setEdit, message, report, rows, start, save };
}
function Header({
  shared,
  share,
  edit,
  show,
  report,
  start,
}: Pick<
  ReturnType<typeof usePipeline>,
  'shared' | 'share' | 'edit' | 'show' | 'report' | 'start'
>) {
  return (
    <>
      {' '}
      <div className={s.head}>
        <div>
          <small>Win clients · Philippine time</small>
          <h2>Client pipeline</h2>
        </div>
        <Tabs variant="segment" role="group" aria-label="Pipeline workspace">
          {['My pipeline', 'Bloomwired'].map((label, i) => (
            <button
              key={label}
              aria-pressed={shared === !!i}
              disabled={!!edit}
              onClick={() => {
                share(!!i);
                show('Open');
                report('');
              }}
            >
              {label}
            </button>
          ))}
        </Tabs>
        {!edit && (
          <Button variant="primary" onClick={() => start()}>
            Add opportunity
          </Button>
        )}
      </div>
      <p>
        {shared
          ? 'Both partners can see and update these opportunities.'
          : 'Only you can see this pipeline.'}{' '}
        No messages are sent.
      </p>
    </>
  );
}
function Summary({ rows }: { rows: Row[] }) {
  const total = rows.reduce((sum, { deal }) => sum + (deal.amount ?? 0), 0);
  return (
    <>
      <div className={s.flow} role="group" aria-label="Open opportunities by stage">
        {stages.slice(0, 5).map((stage) => (
          <div key={stage} data-palette={stageColor(stage)}>
            <b>{rows.filter((r) => r.deal.stage === stage).length}</b>
            <StageBadge stage={stage} />
          </div>
        ))}
      </div>
      <p>
        <b>{money(total)} estimated</b> across priced opportunities. Income is tracked separately.
      </p>
    </>
  );
}
