import type { LearningUnit } from '@bloomlab/content-schema';
import { Link } from 'react-router';
import { content } from '../content/bundle';
import styles from './AcademyUnit.module.css';

const guides = [
  [
    /trigger|event|enrol/i,
    ['Form submitted', 'Check filters', 'Enroll contact'],
    'Which submission should stay out?',
  ],
  [
    /actions|workflow|automation/i,
    ['Trigger', 'Action', 'Exit'],
    'Send a test contact through twice. Should the second run start?',
  ],
  [
    /numbers|funnel math|rate|measure|bottleneck/i,
    ['Visitors', 'Bookings', 'Sales'],
    'If 20 people book and 5 buy, what share of bookings became sales?',
  ],
  [
    /traffic|promise|click/i,
    ['Ad promise', 'Page headline', 'Next step'],
    'Compare the promise in the ad with the action on the page.',
  ],
  [
    /decision|path|funnel/i,
    ['Customer need', 'Offer', 'Next step'],
    'What would make the next step easier for a first-time visitor?',
  ],
  [
    /calendar|appointment|booking/i,
    ['Open slot', 'Booking', 'Confirmation'],
    'What happens if two people pick the same time?',
  ],
  [
    /checkout|payment|order/i,
    ['Order', 'Payment', 'Access'],
    'Follow one failed payment. Should the buyer receive access?',
  ],
  [
    /message|email|sms|reply/i,
    ['Permission', 'Send', 'Response'],
    'What should stop the next message?',
  ],
  [
    /test|check|audit|evidence|predict/i,
    ['Expected result', 'Actual result', 'Difference'],
    'What would prove the first explanation wrong?',
  ],
  [
    /proposal|scope|price|client/i,
    ['Request', 'Scope', 'Acceptance'],
    'Which new request would change the quote?',
  ],
] as const;
export function LessonGuide({ unit, heading }: { unit: LearningUnit; heading: string }) {
  const guide =
    guides.find(([pattern]) => pattern.test(heading)) ??
    guides.find(([pattern]) => pattern.test(unit.title));
  const terms = content.glossary
    .filter((t) => t.related_skills.some((id) => unit.skills.includes(id)))
    .slice(0, 3);
  return (
    <aside className={styles.guide} aria-label="Section guide">
      <strong>{heading || unit.title}</strong>
      <ol>
        {(guide?.[1] ?? ['Starting point', 'Decision', 'Evidence']).map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ol>
      <strong>Key terms</strong>
      {terms.length
        ? terms.map((t) => (
            <Link key={t.id} to={'/search#entry=' + t.id}>
              {t.term}
            </Link>
          ))
        : unit.skills.slice(0, 3).map((id) => (
            <Link key={id} to={'/skills/' + id}>
              {content.skills.find((s) => s.id === id)?.title}
            </Link>
          ))}
      <strong>Try this</strong>
      <p>
        {guide?.[2] ??
          'Give one example. What would you check first, and what would show it worked?'}
      </p>
    </aside>
  );
}
