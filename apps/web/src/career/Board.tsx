import './studio.css';
import {
  buttonClass,
  IconCalendar,
  IconClock,
  IconClients,
  IconReport,
  IconBriefcase,
  IconFlag,
  IconRecords,
  IconMic,
  IconMap,
  IconSandbox,
  IconChat,
  IconHome,
  Button,
  Select,
  Input,
  Tabs,
} from '@bloomlab/design-system';
import { Office } from './Office';
import { Bloomi } from './Bloomi';
import type { Destination } from './bloomiModel';
import { Pipeline } from './Pipeline';
import { SkillsWorkspace } from './SkillsLab';
import { ProjectShelf, Trail } from './Trail';
import { FieldLab } from './FieldLab';
import { Portfolio } from './Portfolio';
import { PracticeCoach } from './PracticeCoach';
import { Rehearsal } from './Rehearsal';
import { useEffect, useState } from 'react';
import { SessionGuide } from './SessionGuide';
import { Diagnostic } from './Diagnostic';
import { Practice } from './Practice';
import { WeekBrief } from './WeekBrief';
import { readings } from './workSamples';
import { Dashboard } from './Dashboard';
import type { Move } from './dailyPlan';
import { Link } from 'react-router';
import { content } from '../content/bundle';
import {
  command,
  currentDay,
  done,
  lookup,
  monthOf,
  months,
  nameOf,
  stamp,
  studyPlan,
  studyDays,
  sessionNumber,
  total,
  weeks,
  type Context,
  type Entry,
} from './course';
import { Review, Sales, EntryField } from './Review';

function Check({
  ctx,
  owner,
  field,
  title,
  task,
}: {
  ctx: Context;
  owner: Entry['owner'];
  field: string;
  title: string;
  task: string;
}) {
  const item = lookup(ctx.course, field, owner);
  const mine = owner === 'team' || owner === ctx.course.seat;
  return (
    <label className="cs-check">
      <input
        type="checkbox"
        checked={item?.value === true}
        disabled={!mine || ctx.busy}
        onChange={(e) => void ctx.update(command(field, e.target.checked, item))}
      />
      <span>
        <strong>{title}</strong>
        {!mine ? ' / Partner' : ''}
        <br />
        {task}
      </span>
    </label>
  );
}

function Progress({ ctx, w }: { ctx: Context; w: number }) {
  const week = weeks[w]!;
  return (
    <article className="cs-green">
      <h2>Pair progress</h2>
      {ctx.course.members.map((p) => (
        <div key={p.seat}>
          <h3>
            {p.name}
            {p.seat === ctx.course.seat ? ' (you)' : ''}
          </h3>
          <progress
            aria-label={p.name + ' completed sessions'}
            max={130}
            value={total(ctx.course, p.seat)}
          />
          <p>
            {total(ctx.course, p.seat, w)} of 5 this week / {total(ctx.course, p.seat)} of 130
            overall
          </p>
          <p>
            {p.assessed ? 'Diagnostic complete' : 'Diagnostic pending'} / {p.practices ?? 0} of 20
            cases submitted
          </p>
          <p>
            {p.units.includes(week.id) ? 'Lesson finished' : 'Lesson open'} /{' '}
            {p.attempts.includes(week.exercise) ? 'Practice attempted' : 'No synced attempt yet'}
          </p>
        </div>
      ))}
      <p>
        Sessions count when your own task and the shared step are complete. Lesson and practice
        indicators use your synced Bloomdeck records.
      </p>
    </article>
  );
}

function Day({ ctx, index, go }: { ctx: Context; index: number; go: (i: number) => void }) {
  const w = Math.floor(index / 7),
    d = index % 7;
  const week = weeks[w]!,
    row = week.days[d];
  const unit = content.learning_units.find((u) => u.id === week.id);
  const firstMonth = !!row && w < 4;
  const session = sessionNumber(index) - 1;
  const { next, shared } = studyPlan(ctx.course);
  const showResume =
    next !== undefined && next !== index && !done(ctx.course, ctx.course.seat, index);
  const [provider, topic, tip, url] = readings[w + 1] ?? week.resource;
  const half = Math.ceil(week.headings.length / 2);
  const read =
    [
      'Read the opening. Explain the main idea in your own words.',
      week.headings.slice(0, half).join(' / '),
      week.headings.slice(half).join(' / '),
      'Try the practice case. Predict the result before using hints.',
      'Teach the idea in 90 seconds. Correct one gap without AI.',
    ][d] || 'Review the case and list one decision you would change.';
  return (
    <>
      {row ? (
        <SessionGuide course={ctx.course} index={index} go={go} next={next} />
      ) : (
        <div className="cs-banner">
          <small>
            Week {w + 1} · {week.name}
          </small>
          <h2>{d === 5 ? 'Optional catch-up' : 'Take the day off'}</h2>
          <p>
            {d === 5
              ? 'Spend up to 45 minutes on an unfinished step. Switch roles and repeat the hardest part.'
              : 'No assignments. Your weekday progress stays intact.'}
          </p>
        </div>
      )}
      <div className="cs-row cs-week">
        <Button disabled={!w} onClick={() => go(7 * w - 7)} aria-label="Previous week">
          ←
        </Button>
        <Select
          standalone
          aria-label="Study week"
          value={w}
          onChange={(e) => go(+e.target.value * 7)}
        >
          {weeks.map((v, i) => (
            <option key={v.id} value={i}>
              W{i + 1} / {v.name}
            </option>
          ))}
        </Select>
        <Button disabled={w === 25} onClick={() => go(7 * w + 7)} aria-label="Next week">
          →
        </Button>
        <Button onClick={() => go(currentDay(ctx.course.start))}>Today</Button>
      </div>
      <div className="cs-days">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
          <Button key={day} aria-pressed={d === i} onClick={() => go(w * 7 + i)}>
            {day}
            {done(ctx.course, ctx.course.seat, w * 7 + i) ? ' ✓' : ''}
            <br />
            <span>{stamp(ctx.course.start, w * 7 + i)}</span>
          </Button>
        ))}
      </div>
      {(showResume || shared.length > 0) && (
        <div className="cs-row cs-resume">
          {showResume && (
            <Button onClick={() => go(next)}>Resume Session {sessionNumber(next)}</Button>
          )}
          {shared.length > 0 && (
            <details>
              <summary>Shared steps left · {shared.length}</summary>
              <div className="cs-row">
                {shared.map((day) => (
                  <Button key={day} onClick={() => go(day)}>
                    Session {sessionNumber(day)}
                  </Button>
                ))}
              </div>
            </details>
          )}
        </div>
      )}
      <div className={firstMonth ? 'cs-columns cs-plan' : 'cs-columns cs-plan cs-plan-later'}>
        <div>
          {firstMonth ? (
            <Practice ctx={ctx} session={session} />
          ) : (
            row && <FieldLab ctx={ctx} week={w} day={d} />
          )}
          <article id="cs-notes" tabIndex={-1}>
            <EntryField ctx={ctx} field={'note-' + index} label="Private evidence and next step" />
            <p>
              Swap screens and check one assumption. Use fictional data for practice and get
              permission before sharing client work.
            </p>
          </article>
          <div className="cs-row">
            <Button disabled={index === 0} onClick={() => go(index - 1)}>
              Previous day
            </Button>
            <Button variant="primary" disabled={index === 181} onClick={() => go(index + 1)}>
              Next day →
            </Button>
          </div>
        </div>
        <div>
          <div className="cs-sticky">
            {row && (
              <article id="cs-tasks" tabIndex={-1}>
                <h2>Finish today’s work</h2>
                {index === 0 && (
                  <div className="cs-demo">
                    <h3>What to leave with today</h3>
                    <p>
                      Combine your notes and sketch into a two-sentence offer. Give it to your
                      partner without explaining it. Can they name the buyer, the problem and what
                      the buyer receives?
                    </p>
                    <details>
                      <summary>Compare your offer with an example</summary>
                      <p>
                        Before your course opens, we’ll test one enrollment from checkout to the
                        first lesson using an approved test account. You’ll get a one-page report
                        showing where a student could get stuck, what we verified and which fix to
                        try first.
                      </p>
                      <p>
                        Keep implementation separate. If a buyer needs a fix, agree on the work and
                        fee before changing anything.
                      </p>
                    </details>
                  </div>
                )}
                {firstMonth ? (
                  <p>
                    Apply the lesson to your own deliverable. If there is no suitable contact,
                    rehearse the conversation and record it as practice. Count only real outreach in
                    Results.
                  </p>
                ) : (
                  <p>
                    Learn together for 20–40 minutes. Work in parallel for 45, then spend 30–45 on
                    client work.
                  </p>
                )}
                <p>
                  Check your own task when it’s done. Either partner can check the shared step for
                  both of you.
                </p>
                {(['A', 'B'] as const).map((seat, i) => (
                  <Check
                    key={seat}
                    ctx={ctx}
                    field={'task-' + index}
                    owner={seat}
                    title={nameOf(seat, ctx.course)}
                    task={row[i + 1]!}
                  />
                ))}
                <Check
                  ctx={ctx}
                  owner="team"
                  field={'joint-' + index}
                  title="Client work together"
                  task={row[3]!}
                />
              </article>
            )}
            <Progress ctx={ctx} w={w} />
          </div>
        </div>
      </div>
      <div className="cs-extras">
        {row && <WeekBrief week={w} day={d} seat={ctx.course.seat} />}
        {row && (
          <article className="cs-learn">
            <small>{firstMonth ? 'Optional · Bloomdeck Academy' : 'Bloomdeck Academy'}</small>
            <h2>{unit?.title}</h2>
            <p>
              {firstMonth
                ? 'Additional practice from the Academy. Use the daily case for your Month 1 assessment.'
                : read}
            </p>
            <div className="cs-row">
              <Link
                target="_blank"
                rel="noopener"
                className={buttonClass('primary')}
                to={'/academy/' + week.id}
              >
                Open lesson ↗
              </Link>
              <Link target="_blank" rel="noopener" to={'/exercise/' + week.exercise}>
                Practice case ↗
              </Link>
            </div>
            {!firstMonth && (
              <>
                <h3>{provider}</h3>
                <a href={url} target="_blank" rel="noreferrer">
                  {topic} ↗
                </a>
                <p>{tip}</p>
                {provider === 'HubSpot Academy' && <p>Lessons may require a free account.</p>}
              </>
            )}
          </article>
        )}
        <article>
          <small>
            Month {monthOf(w) + 1} · {months[monthOf(w)]}
          </small>
          <h2>{week.name}</h2>
          <p>{week.pass}</p>
        </article>
        <PracticeCoach course={ctx.course} go={go} />
      </div>
    </>
  );
}
function Team({ ctx }: { ctx: Context }) {
  const { course, update, busy } = ctx;

  return (
    <article>
      <h2>Your study pair</h2>
      {course.members.length === 2 && (
        <p>
          <strong>{nameOf('A', course)}</strong> · Systems and operations
          <br />
          <strong>{nameOf('B', course)}</strong> · Design and content
        </p>
      )}
      <p>
        Signed in as {nameOf(course.seat, course)}. Use separate browser profiles or devices. On a
        new device, sign in with your own email and password. Keep your recovery key in{' '}
        <Link to="/sync" target="_blank" rel="noopener">
          Sync ↗
        </Link>{' '}
        private.
      </p>
      <p>
        Tasks and weekly activity are shared. Course notes, detailed exercise answers and income are
        private. This screen checks for changes every 30 seconds while visible.
      </p>
      {course.seat === 'A' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const start = new FormData(e.currentTarget).get('start');
            if (confirm('Move both calendars? Entries stay with their original training weeks.'))
              void update({ action: 'calendar', start, value: course.start });
          }}
        >
          <label>
            First Monday
            <Input
              standalone
              key={course.start}
              type="date"
              name="start"
              required
              defaultValue={course.start}
            />
          </label>
          <Button type="submit" disabled={busy}>
            Update shared dates
          </Button>
        </form>
      )}
    </article>
  );
}
const tabs = [
  'Day plan',
  '26 weeks',
  'Win clients',
  'Results',
  'Pair settings',
  'Diagnostic',
  'Work samples',
  'Role-play',
  'Skills lab',
  'Office',
  'Bloomi',
  'Dashboard',
];
const sectionIcons = [
  IconCalendar,
  IconClock,
  IconClients,
  IconReport,
  IconBriefcase,
  IconFlag,
  IconRecords,
  IconMic,
  IconMap,
  IconSandbox,
  IconChat,
  IconHome,
];
const dashboard = tabs.indexOf('Dashboard');
const coach = tabs.indexOf('Bloomi');
const groups = [
  { title: 'Today', tabs: [dashboard, 0, 1] },
  { title: 'Coach', tabs: [coach, 7] },
  { title: 'Clients', tabs: [2, 3] },
  { title: 'Practice', tabs: [5, 8, 6] },
  { title: 'Office', tabs: [9] },
];
const destinations = { sales: 2, results: 3, diagnostic: 5, portfolio: 6, roleplay: 7 };
export function Board(ctx: Context) {
  const { course } = ctx;
  const [tab, choose] = useState(() => (location.hash === '#bloomi' ? coach : dashboard));
  const active = groups.find((g) => g.tabs.includes(tab));
  const [shortcut, launch] = useState<{ to: Destination; team?: boolean }>();
  const [coachTeam, setCoachTeam] = useState(false);
  const [due, setDue] = useState(false);
  const [reportWeek, setReportWeek] = useState<number>();
  const [sampleWeek, setSampleWeek] = useState<number>();
  useEffect(() => {
    const protect = (event: BeforeUnloadEvent) => {
      if (document.querySelector('.career [data-draft]')) event.preventDefault();
    };
    window.addEventListener('beforeunload', protect);
    return () => window.removeEventListener('beforeunload', protect);
  }, []);
  const [index, select] = useState(() => studyPlan(course).next ?? studyDays.at(-1)!);
  const w = Math.floor(index / 7);
  const canLeave = () =>
    !document.querySelector('.career [data-draft]') ||
    confirm('Discard unsaved edits? Choose Cancel to save them first.');
  function openTab(
    i: number,
    sampleDay?: number,
    openDue = false,
    target?: { to: Destination; team?: boolean },
  ) {
    if (i !== tab && canLeave()) {
      launch(target);
      setCoachTeam(false);
      setDue(openDue);
      setReportWeek(
        i === destinations.results && (tab === dashboard || tab === coach)
          ? Math.floor(currentDay(course.start) / 7)
          : undefined,
      );
      setSampleWeek(sampleDay === undefined ? undefined : Math.floor(sampleDay / 7));
      choose(i);
      window.scrollTo(0, 0);
      return true;
    }
    return false;
  }
  function navigate(to: Move['to'] | 'due', day?: number) {
    if (to === 'due') return openTab(destinations.sales, undefined, true);
    if (to === 'session') return go(day ?? index);
    openTab(destinations[to], to === 'portfolio' ? day : undefined);
  }
  function fromCoach(to: Destination, day?: number, team?: boolean) {
    if (to === 'pricing') return openTab(tabs.indexOf('Office'), undefined, false, { to });
    if (to === 'evidence') return openTab(destinations.portfolio, undefined, false, { to });
    if (to === 'due' || to === 'sales')
      return openTab(destinations.sales, undefined, to === 'due', { to, team });
    navigate(to, day);
  }
  function go(i: number) {
    if (tab === 0 && i === index) {
      document.getElementById('cs-study')?.focus();
      return;
    }
    if (!canLeave()) return;
    select(i);
    choose(0);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <Tabs className="cs-tabs" role="group" aria-label="Career Studio areas">
        {groups.map((g) => {
          const start = g.tabs[0]!;
          const Icon = sectionIcons[start]!;
          return (
            <button
              key={g.title}
              type="button"
              data-group={start}
              aria-pressed={active === g}
              onClick={() => openTab(start)}
            >
              <Icon size={18} />
              {g.title}
            </button>
          );
        })}
        <button
          className="cs-settings"
          type="button"
          data-group={4}
          title="Pair settings"
          aria-label="Pair settings"
          aria-pressed={tab === 4}
          onClick={() => openTab(4)}
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path
              strokeLinejoin="round"
              d="M10 2h4l1 3 2 1 3-.5 2 3.5-2.5 2v2l2.5 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5L2 15l2.5-2v-2L2 9l2-3.5L7 6l2-1Z"
            />
          </svg>
        </button>
      </Tabs>
      {active && active.tabs.length > 1 && (
        <Tabs className="cs-sub" variant="segment">
          {active.tabs.map((i) => (
            <button
              type="button"
              key={i}
              data-page={i}
              aria-pressed={i === tab}
              onClick={() => openTab(i)}
            >
              {tabs[i]}
            </button>
          ))}
        </Tabs>
      )}
      {tab === dashboard && course.members.length === 1 && (
        <div className="cs-invite">
          <IconClients size={24} />
          Your partner will appear here after activating their account.{' '}
          <a href="/career" target="_blank" rel="noopener">
            Partner sign-in link ↗
          </a>
        </div>
      )}
      {tab === dashboard && (
        <Dashboard
          ctx={ctx}
          navigate={navigate}
          checkIn={(team) => {
            if (openTab(coach)) setCoachTeam(team);
          }}
        />
      )}
      {tab === coach && <Bloomi ctx={ctx} initialTeam={coachTeam} go={fromCoach} />}
      {tab === 5 && <Diagnostic ctx={ctx} go={go} />}
      {tab === 0 && <Day key={index} ctx={ctx} index={index} go={go} />}
      {tab === 1 && (
        <>
          <Trail course={course} go={go} />
          <ProjectShelf />
          <Progress ctx={ctx} w={w} />
          <PracticeCoach course={course} go={go} />
          {months.map((name, m) => (
            <article key={name}>
              <small>Month {m + 1}</small>
              <h2>{name}</h2>
              {weeks.map((week, i) =>
                monthOf(i) !== m ? null : (
                  <details key={week.id}>
                    <summary>
                      Week {i + 1} / {week.name}
                    </summary>
                    <p>{week.pass}</p>
                    {course.members.map((p) => (
                      <p key={p.seat}>
                        {p.name} / {total(course, p.seat, i)} of 5 sessions
                      </p>
                    ))}
                    <div className="cs-row">
                      {week.days.map((r, j) => (
                        <Button key={j} onClick={() => go(i * 7 + j)}>
                          {done(course, course.seat, i * 7 + j) ? '✓ ' : ''}
                          {r[0]}
                        </Button>
                      ))}
                    </div>
                  </details>
                ),
              )}
            </article>
          ))}
        </>
      )}
      {tab === 2 && (
        <>
          <Pipeline ctx={ctx} openDue={due} initialTeam={shortcut?.team} />
          <Sales ctx={ctx} />
        </>
      )}
      {tab === 3 && (
        <Review
          ctx={ctx}
          week={reportWeek ?? w}
          pick={(v) => {
            if (canLeave()) setReportWeek(v);
          }}
        />
      )}
      {tab === 4 && <Team ctx={ctx} />}
      {tab === 6 && (
        <Portfolio ctx={ctx} initial={sampleWeek ?? w} evidence={shortcut?.to === 'evidence'} />
      )}
      {tab === 7 && <Rehearsal ctx={ctx} />}
      {tab === 8 && <SkillsWorkspace ctx={ctx} />}
      {tab === 9 && <Office {...ctx} planner={shortcut?.to === 'pricing'} />}
    </>
  );
}
