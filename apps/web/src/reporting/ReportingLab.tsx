import { ResetAction } from '../simulator/ResetAction';
import {
  IconClients,
  IconFunnel,
  IconCalendar,
  IconCheck,
  IconReceipt,
  IconRecords,
  IconReport,
  IconChat,
  IconClock,
  IconGlobe,
  StageBadge,
  EmptyState,
} from '@bloomlab/design-system';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import {
  ContentTitle,
  Button,
  Meta,
  Stack,
  StatusPill,
  Surface,
  cx,
  PageHeader,
  Select,
} from '@bloomlab/design-system';
import {
  buildReport,
  type MetricId,
  type MetricValue,
  type Report,
  type SimulatorState,
  type SourceRow,
  type StageRow,
} from '@bloomlab/simulator-core';

import { content } from '../content/bundle';
import { EvidenceDrawer } from './EvidenceDrawer';
import { useReportingRun } from './useReportingRun';
import { pendingCount } from './window';
import { basisWords, count, duration, lossWords, money, percent, reading, workings } from './words';
import styles from './reporting.module.css';

/**
 * The Reporting Lab (REP-001, REP-002, D-134, D-144).
 *
 * Not a dashboard. The screen is an operating report: the chain a business actually runs down the
 * middle, the ten numbers underneath it with the two counts that made each one, and an evidence
 * drawer that opens the events and records behind any of them. No hero statistic, no health
 * score, no sparkline that means nothing, no card that exists to fill a row.
 *
 * Every figure on this screen is derived from the run by `buildReport`. React computes no rate
 * here and holds no cohort of its own — a second implementation of "booking rate" in this file is
 * exactly what the projection exists to prevent.
 *
 * And nothing on it says where the leak is. The stage table shows the largest loss because that
 * is an observation, and it is labelled as one; deciding what the business's problem is stays the
 * learner's job, which is the whole point of REP-002 (§48).
 */

const REPORTING_EXERCISE_ID = 'EX-FIX_IT-glowhaus-reporting-bottleneck';

export default function ReportingLab() {
  const { run, scenario, runs, loading, busy, refusal, problem, advance, reset, switchRun } =
    useReportingRun();
  const [openMetric, setOpenMetric] = useState<MetricId | null>(null);
  const [stage, setStage] = useState<StageRow['id'] | null>(null);
  const [source, setSource] = useState<string | null>(null);

  const state: SimulatorState | null = run?.state ?? null;
  // Memoised on the run itself, which is replaced wholesale by every commit, so the report is
  // rebuilt exactly when the facts change and not on every render.
  const report = useMemo<Report | null>(() => (state ? buildReport(state) : null), [state]);
  const pending = state ? pendingCount(state) : 0;

  if (loading || !run || !scenario || !report || !state) {
    return (
      <Stack as="section" gap={3} className={styles.screen} aria-labelledby="reporting-title">
        <PageHeader id="reporting-title">Reporting</PageHeader>
        <p className={styles.muted}>{problem ?? 'Opening the account…'}</p>
      </Stack>
    );
  }

  const exercise = content.exercises.find((row) => row.id === REPORTING_EXERCISE_ID);

  return (
    <Stack as="article" gap={6} className={styles.screen} aria-labelledby="reporting-title">
      <header className={styles.header}>
        <PageHeader
          actions={
            <ResetAction
              lab="reporting"
              onReset={() => {
                void reset();
              }}
            />
          }
          id="reporting-title"
          intro={
            <>
              Follow visits through to sales for {state.account.account.name.replace(/ — .*/, '')}.
            </>
          }
        >
          Reporting
        </PageHeader>
        {runs.length > 1 && (
          <label className={styles.runPicker}>
            <span className={styles.fieldLabel}>Account</span>
            <Select
              standalone
              value={run.state.run_id}
              onChange={(event) => void switchRun(event.target.value)}
              data-testid="reporting-run"
            >
              {runs.map((row) => (
                <option key={row.run_id} value={row.run_id}>
                  {row.run_id}
                </option>
              ))}
            </Select>
          </label>
        )}
      </header>

      {refusal && (
        <p className={styles.refusal} role="alert">
          {refusal.message}
        </p>
      )}

      {pending > 0 && (
        <Surface padding="md" tone="mist" className={styles.window} data-testid="reporting-window">
          <p className={styles.windowTitle}>
            {report.empty ? 'Ready to test' : 'Continue the simulation'}
          </p>
          <p className={styles.muted}>
            {pending} {pending === 1 ? 'event' : 'events'} left in this simulation.
          </p>
          <Button
            variant="primary"
            loading={busy}
            onClick={() => void advance()}
            data-testid="run-window"
          >
            Run 3 weeks of traffic
          </Button>
        </Surface>
      )}

      {report.empty ? (
        <Surface padding="lg" className={styles.emptyState} data-testid="reporting-empty">
          <EmptyState>
            <p className={styles.windowTitle}>Nothing to report on.</p>
            <p className={styles.muted}>
              Until there are visits, there’s nothing to divide sales by. Run the simulation to see
              conversion rates.
            </p>
          </EmptyState>
        </Surface>
      ) : (
        <>
          <StageChain
            report={report}
            selected={stage}
            onSelect={(id) => setStage((current) => (current === id ? null : id))}
          />

          <MetricTable
            report={report}
            onInspect={(id) => setOpenMetric(id)}
            openMetric={openMetric}
          />

          <SourceTable
            report={report}
            selected={source}
            onSelect={(name) => setSource((current) => (current === name ? null : name))}
          />

          <Speed report={report} />

          <Diagnosis
            report={report}
            stage={stage}
            onSelect={setStage}
            exerciseId={exercise ? exercise.id : null}
            exerciseTitle={exercise?.title ?? null}
          />
        </>
      )}

      <EvidenceDrawer
        state={state}
        metric={openMetric ? report.metrics[openMetric] : null}
        onClose={() => setOpenMetric(null)}
      />
    </Stack>
  );
}

/* ---- the chain --------------------------------------------------------------------------- */

function StageChain({
  report,
  selected,
  onSelect,
}: {
  report: Report;
  selected: StageRow['id'] | null;
  onSelect: (id: StageRow['id']) => void;
}) {
  // The largest single loss, as an observation. It is not called the bottleneck, because which
  // stage a business should fix is a judgement about that business (§49).
  const biggest = report.stages.reduce<StageRow | null>(
    (worst, row) => (row.lost !== null && (!worst || row.lost > (worst.lost ?? 0)) ? row : worst),
    null,
  );
  return (
    <section aria-labelledby="chain-title" className={styles.panel}>
      <h2 id="chain-title" className={styles.panelHeading}>
        Visitor to sale
      </h2>
      <div className={styles.funnel}>
        {report.stages.map((row, i) => (
          <div key={row.id}>
            {row.lost !== null && (
              <div className={styles.loss} data-largest={biggest === row && row.lost > 0}>
                ↓ {row.lost} lost{' '}
                {row.rate !== null && ' · ' + percent(row.rate, { precise: true }) + ' continued'}
              </div>
            )}
            <button
              type="button"
              data-funnel={row.id}
              aria-pressed={selected === row.id}
              onClick={() => onSelect(row.id)}
              style={{ width: 100 - i * 11 + '%' }}
            >
              <span>{row.label}</span>
              <strong>{row.count}</strong>
            </button>
          </div>
        ))}
      </div>

      {biggest && biggest.lost !== null && biggest.lost > 0 && (
        <p className={styles.observation} data-testid="largest-loss">
          Largest single loss: {biggest.lost} between {beforeOf(report, biggest)}
          <details>
            <summary>Show as table</summary>
            <div className={styles.tableWrap}>
              <table className={`${styles.table} ${styles.responsive}`}>
                <caption className={styles.caption}>
                  Each stage over the one before it. Counts are people and bookings, never
                  estimates.
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Stage</th>
                    <th scope="col">Reached</th>
                    <th scope="col">Of the stage before</th>
                    <th scope="col">Lost here</th>
                  </tr>
                </thead>
                <tbody>
                  {report.stages.map((row) => (
                    <tr
                      key={row.id}
                      className={cx(styles.row, selected === row.id && styles.rowSelected)}
                    >
                      <th scope="row">
                        <button
                          type="button"
                          className={styles.rowButton}
                          aria-pressed={selected === row.id}
                          onClick={() => onSelect(row.id)}
                          data-testid={`stage-${row.id}`}
                        >
                          <StageBadge stage={row.label} />
                        </button>
                      </th>
                      <td data-column="Reached" className={styles.numeric}>
                        {row.count}
                      </td>
                      <td data-column="Conversion" className={styles.numeric}>
                        {row.rate === null ? (
                          <span className={styles.muted}>N/A</span>
                        ) : (
                          <>
                            {percent(row.rate, { precise: true })}
                            <span className={styles.workings}>
                              {row.count} of {row.from}
                            </span>
                          </>
                        )}
                      </td>
                      <td data-column="Lost" className={styles.numeric}>
                        {row.lost === null ? <span className={styles.muted}>N/A</span> : row.lost}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>{' '}
          and {biggest.label.toLowerCase()}. That is an observation about this window, not a verdict
          about the business.
        </p>
      )}
    </section>
  );
}

const beforeOf = (report: Report, stage: StageRow): string => {
  const at = report.stages.findIndex((row) => row.id === stage.id);
  return (report.stages[at - 1]?.label ?? 'the start').toLowerCase();
};

/* ---- the ten ----------------------------------------------------------------------------- */

function MetricTable({
  report,
  onInspect,
  openMetric,
}: {
  report: Report;
  onInspect: (id: MetricId) => void;
  openMetric: MetricId | null;
}) {
  return (
    <section aria-labelledby="metrics-title" className={styles.panel}>
      <h2 id="metrics-title" className={styles.panelHeading}>
        The numbers
      </h2>
      <ul className={styles.metrics}>
        {report.ordered.map((metric) => (
          <MetricRow
            key={metric.id}
            metric={metric}
            open={openMetric === metric.id}
            onInspect={() => onInspect(metric.id)}
          />
        ))}
      </ul>
    </section>
  );
}

const metricIcons = {
  leads: IconClients,
  conversion: IconFunnel,
  booking_rate: IconCalendar,
  show_rate: IconCheck,
  close_rate: IconReport,
  revenue: IconReceipt,
  pipeline_value: IconRecords,
  source_performance: IconGlobe,
  response_rate: IconChat,
  time_to_contact: IconClock,
};
function MetricRow({
  metric,
  open,
  onInspect,
}: {
  metric: MetricValue;
  open: boolean;
  onInspect: () => void;
}) {
  const MetricIcon = metricIcons[metric.id];
  const detail = workings(metric);
  return (
    <li className={styles.metric} data-testid={`metric-${metric.id}`}>
      <div className={styles.metricHead}>
        <span className={styles.metricLabel}>
          <MetricIcon size={18} />
          {metric.label}
        </span>
        <span
          className={cx(styles.metricValue, metric.status === 'no_data' && styles.metricAbsent)}
          data-testid={`metric-value-${metric.id}`}
        >
          {reading(metric)}
        </span>
      </div>
      <p className={styles.metricBasis}>
        {metric.id === 'revenue' ? basisWords(metric) : detail || basisWords(metric)}
      </p>
      <button
        type="button"
        className={styles.disclosure}
        aria-label={'Details for ' + metric.label}
        aria-expanded={open}
        onClick={onInspect}
        data-testid={`calculation-${metric.id}`}
      >
        <span data-testid={`evidence-${metric.id}`}>Details →</span>
      </button>
    </li>
  );
}

/* ---- sources ------------------------------------------------------------------------------ */

function SourceTable({
  report,
  selected,
  onSelect,
}: {
  report: Report;
  selected: string | null;
  onSelect: (name: string) => void;
}) {
  if (report.sources.length === 0) return null;
  const chosen = report.sources.find((row) => row.source === selected) ?? null;
  const peak = Math.max(
    1,
    ...report.sources.flatMap((r) => [r.visits, r.leads, r.booked, r.showed, r.sold]),
  );
  return (
    <section aria-labelledby="sources-title" className={styles.panel}>
      <h2 id="sources-title" className={styles.panelHeading}>
        Where they came from
      </h2>
      <div className={styles.tableWrap}>
        <table className={`${styles.table} ${styles.responsive}`}>
          <caption className={styles.caption}>
            Every row carries its own sample size. A source with two visits is not a better source
            than one with twenty; it is a source with two visits.
          </caption>
          <thead>
            <tr>
              <th scope="col">Source</th>
              <th scope="col">Visits</th>
              <th scope="col">Leads</th>
              <th scope="col">Booked</th>
              <th scope="col">Showed</th>
              <th scope="col">Sold</th>
              <th scope="col">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {report.sources.map((row) => (
              <tr
                key={row.source}
                className={cx(styles.row, selected === row.source && styles.rowSelected)}
              >
                <th scope="row">
                  <button
                    type="button"
                    className={styles.rowButton}
                    aria-pressed={selected === row.source}
                    onClick={() => onSelect(row.source)}
                    data-testid={`source-${row.source}`}
                  >
                    <IconGlobe size={16} /> {row.source}
                  </button>
                </th>
                {(['visits', 'leads', 'booked', 'showed', 'sold'] as const).map((key) => (
                  <td data-column={key} key={key} className={styles.numeric}>
                    <span
                      className={styles.countBar}
                      style={{ backgroundSize: Math.min(100, (row[key] * 100) / peak) + '% 100%' }}
                    >
                      {row[key]}
                    </span>
                  </td>
                ))}
                <td data-column="Revenue" className={styles.numeric}>
                  {money(row.revenue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {chosen && <SourceDetail row={chosen} />}
    </section>
  );
}

function SourceDetail({ row }: { row: SourceRow }) {
  return (
    <div className={styles.sourceDetail} data-testid="source-detail">
      <p className={styles.detailTitle}>{row.source}</p>
      <p className={styles.muted}>
        {row.visits} {row.visits === 1 ? 'visit' : 'visits'} became {row.leads}{' '}
        {row.leads === 1 ? 'lead' : 'leads'}, {percent(row.conversion, { precise: true })}.
        {row.visits < 10 && ' On a sample this small, one more visit moves that a long way.'}
      </p>
      {row.contact_ids.length > 0 && (
        <p className={styles.muted}>Leads: {row.contact_ids.join(', ')}</p>
      )}
    </div>
  );
}

/* ---- speed and reach ----------------------------------------------------------------------- */

function Speed({ report }: { report: Report }) {
  const { speed, appointments } = report;
  return (
    <section aria-labelledby="speed-title" className={styles.panel}>
      <h2 id="speed-title" className={styles.panelHeading}>
        How fast, and who was reached
      </h2>
      <h3 className={styles.speed}>Speed</h3>
      <dl className={styles.definitions}>
        <div className={styles.definition}>
          <dt>Median time to first contact</dt>
          <dd>{duration(speed.median_minutes)}</dd>
        </div>
        <div className={styles.definition}>
          <dt>Mean, for comparison</dt>
          <dd>{duration(speed.mean_minutes)}</dd>
        </div>
        <div className={styles.definition}>
          <dt>Leads messaged</dt>
          <dd>{count(speed.contacted)}</dd>
        </div>
        <div className={styles.definition}>
          <dt>Leads nobody messaged</dt>
          <dd>
            {count(speed.never_contacted)}
            {speed.never_contacted_ids.length > 0 && (
              <span className={styles.workings}>{speed.never_contacted_ids.join(', ')}</span>
            )}
          </dd>
        </div>
      </dl>
      {speed.median_minutes !== null &&
        speed.mean_minutes !== null &&
        speed.mean_minutes > speed.median_minutes * 3 && (
          <p className={styles.observation}>
            The mean is a long way above the median, so a small number of long waits are pulling it
            up. The median is the one that describes the usual case.
          </p>
        )}
      <h3 className={styles.attendance}>Attendance</h3>
      <dl className={styles.definitions}>
        <div className={styles.definition}>
          <dt>Appointments booked</dt>
          <dd>{appointments.booked}</dd>
        </div>
        <div className={styles.definition}>
          <dt>Came due</dt>
          <dd>
            {appointments.due}
            <span className={styles.workings}>
              {appointments.cancelled} cancelled, {appointments.not_yet_due} still ahead
            </span>
          </dd>
        </div>
        <div className={styles.definition}>
          <dt>Showed</dt>
          <dd>{appointments.showed}</dd>
        </div>
        <div className={styles.definition}>
          <dt>Did not</dt>
          <dd>{appointments.no_show}</dd>
        </div>
      </dl>
    </section>
  );
}

/* ---- the workspace -------------------------------------------------------------------------- */

function Diagnosis({
  report,
  stage,
  onSelect,
  exerciseId,
  exerciseTitle,
}: {
  report: Report;
  stage: StageRow['id'] | null;
  onSelect: (id: StageRow['id'] | null) => void;
  exerciseId: string | null;
  exerciseTitle: string | null;
}) {
  const chosen = report.stages.find((row) => row.id === stage) ?? null;
  return (
    <section aria-labelledby="diagnosis-title" className={styles.panel}>
      <h2 id="diagnosis-title" className={styles.panelHeading}>
        Where is the leak?
      </h2>
      <p className={styles.muted}>
        Pick a stage to gather what this window says about it. Nothing here decides for you, and
        nothing is marked.
      </p>
      <div className={styles.stageChoices} role="group" aria-label="Stages">
        {report.stages.map((row) => (
          <button
            key={row.id}
            type="button"
            className={cx(styles.choice, stage === row.id && styles.choiceOn)}
            aria-pressed={stage === row.id}
            onClick={() => onSelect(stage === row.id ? null : row.id)}
            data-testid={`diagnose-${row.id}`}
          >
            <StageBadge stage={row.label} />
          </button>
        ))}
      </div>
      {chosen && (
        <div className={styles.stageEvidence} data-testid="stage-evidence">
          <p className={styles.detailTitle}>{chosen.label}</p>
          <p>
            {chosen.count} reached this stage
            {chosen.from !== null && ` out of ${chosen.from} at the stage before`}.{' '}
            {lossWords(chosen.lost) ?? 'Nothing was lost getting here.'}
          </p>
          {chosen.id === 'showed' && (
            <p className={styles.muted}>
              {report.appointments.cancelled} cancelled and {report.appointments.not_yet_due} have
              not happened yet, so neither is counted against the show rate.
            </p>
          )}
          {chosen.id === 'leads' && (
            <p className={styles.muted}>
              Sources:{' '}
              <Meta
                items={report.sources.map((row) => ({
                  kind: 'text',
                  label: `${row.source} ${row.leads}/${row.visits}`,
                }))}
              />
            </p>
          )}
          {chosen.id === 'booked' && (
            <p className={styles.muted}>
              Median time to first contact was {duration(report.speed.median_minutes)}, and{' '}
              {report.speed.never_contacted}{' '}
              {report.speed.never_contacted === 1 ? 'lead was' : 'leads were'} never messaged at
              all.
            </p>
          )}
        </div>
      )}
      {exerciseId && (
        <p className={styles.exerciseLink}>
          <StatusPill label="Graded" tone="info" />{' '}
          <Link to={`/exercise/${exerciseId}`} className={styles.inlineLink}>
            <ContentTitle title={exerciseTitle ?? 'Diagnose the bottleneck'} />
          </Link>
        </p>
      )}
    </section>
  );
}
