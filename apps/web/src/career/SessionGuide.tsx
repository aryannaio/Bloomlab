import { Button } from '@bloomlab/design-system';
import { PathArt } from './Trail';
import { lookup, nameOf, sessionNumber, studyDays, total, weeks, type Course } from './course';

type Props = { course: Course; index: number; next: number | undefined; go: (day: number) => void };

function jump(id: string) {
  const target = document.getElementById(id);
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: 'start' });
}

export function SessionGuide({ course, index, next, go }: Props) {
  const week = Math.floor(index / 7);
  const day = weeks[week]!.days[index % 7]!;
  const number = sessionNumber(index);
  const firstMonth = week < 4;
  const mine = lookup(course, 'task-' + index)?.value === true;
  const together = lookup(course, 'joint-' + index, 'team')?.value === true;
  const practiced = !!lookup(course, 'practice-' + (number - 1));
  const review = lookup(course, 'review-' + (number - 1))?.value as
    { blocked: boolean; marks: number[] } | undefined;
  const retry = review && (review.blocked || review.marks.reduce((n, m) => n + m, 0) < 8);
  const finished = mine && together;
  const count = total(course, course.seat, week);
  const study = firstMonth ? (practiced ? 'Review case' : 'Try case') : 'Case lab';
  const status = finished
    ? 'Session complete'
    : mine
      ? 'Shared step left'
      : together
        ? 'Your task left'
        : practiced
          ? 'Case saved'
          : 'Ready to start';
  return (
    <section className="cs-banner cs-session" aria-label="Your assignment">
      <div className="cs-session-head">
        <span>
          {nameOf(course.seat, course)} · Week {week + 1} · Session {number} of {studyDays.length}
        </span>
        <span className="cs-state" role="status">
          {status}
        </span>
      </div>
      <PathArt count={count} />
      <h2>{day[0]}</h2>
      <p>{day[course.seat === 'A' ? 1 : 2]}</p>
      <nav className="cs-jumps" aria-label="Session steps">
        <Button onClick={() => jump('cs-study')}>{study}</Button>
        <Button onClick={() => jump('cs-brief')}>Work sample</Button>
        <Button onClick={() => jump('cs-tasks')}>Pair checklist</Button>
        <Button onClick={() => jump('cs-notes')}>Private notes</Button>
      </nav>
      {retry && (
        <p className="cs-caution">
          {review.blocked
            ? 'Correct the safety issue before doing client work.'
            : 'Repeat the weakest step before trying a new case.'}{' '}
          <Button onClick={() => jump('cs-study')}>Revisit feedback</Button>
        </p>
      )}
      {finished && next === undefined ? (
        <p>
          All {studyDays.length} sessions complete. Review your work samples and compare your
          results together.
        </p>
      ) : (
        <div className="cs-session-foot">
          <span>
            {firstMonth
              ? '75 min · 15 to study, 30 to build, 15 to review and 15 for a buyer conversation.'
              : 'Use the lesson, build independently, then compare your work.'}
          </span>
          {finished && next !== undefined && (
            <Button variant="primary" onClick={() => go(next)}>
              Continue to Session {sessionNumber(next)} →
            </Button>
          )}
        </div>
      )}
      <div className="cs-meter">
        <span>{count} of 5 this week</span>
        <progress aria-label="Your weekly sessions" max={5} value={count} />
      </div>
    </section>
  );
}
