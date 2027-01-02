import { Button } from '@bloomlab/design-system';
import { sessionNumber, weeks, type Course } from './course';
import { recommend } from './recommend';
export function PracticeCoach({ course, go }: { course: Course; go: (day: number) => void }) {
  const suggestion = recommend(course);
  const w = Math.floor(suggestion.day / 7);
  return (
    <article className="cs-coach" data-review-private>
      <small>Private recommendation</small>
      <h2>{weeks[w]!.days[suggestion.day % 7]![0]}</h2>
      <p>
        <strong>{suggestion.why}</strong> {suggestion.task}
      </p>
      <Button variant="primary" onClick={() => go(suggestion.day)}>
        Open Session {sessionNumber(suggestion.day)}
      </Button>
      <details>
        <summary>How this is chosen</summary>
        <p>
          Safety flags come first, then cases to retry, self-reviews under 8 and weaker diagnostic
          answers. Your next personal task is the fallback. A completed checklist alone cannot prove
          a skill.
        </p>
      </details>
    </article>
  );
}
