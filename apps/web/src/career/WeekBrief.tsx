import { Button } from '@bloomlab/design-system';
import { useState } from 'react';
import type { Seat } from './course';
import { roleExamples, samples } from './workSamples';

const steps = [
  'Choose the item you will show by Friday. Start with one rough example.',
  'Build a first version. Label assumptions and the part you own.',
  'Swap work. Try one failure or exception and record what actually happened.',
  'Correct the most important gap. Preserve a before and after example.',
  'Present it in 90 seconds or five frames. Swap roles and check the evidence.',
];

export function WeekBrief({ week, day, seat }: { week: number; day: number; seat: Seat }) {
  const brief = samples[week]!;
  const market = roleExamples[brief.role]!;
  const [showBoth, toggle] = useState(false);
  const own = seat === 'A' ? brief.systems : brief.creative;
  const partner = seat === 'B' ? brief.systems : brief.creative;
  return (
    <article id="cs-brief" tabIndex={-1} className="cs-sample">
      <small>
        Week {week + 1} work sample / {market.role}
      </small>
      <h2>{brief.title}</h2>
      <p>
        <strong>Today</strong> · {steps[day]}
      </p>
      <details>
        <summary>Open the practice brief</summary>
        <p>
          Use this fictional example in your scheduled work if you need a project. Keep the same
          sample all week.
        </p>
        <blockquote>{brief.scenario}</blockquote>
        <h3>{seat === 'A' ? 'Systems and operations' : 'Design and content'}</h3>
        <p>{own}</p>
        <Button type="button" aria-expanded={showBoth} onClick={() => toggle(!showBoth)}>
          {showBoth ? 'Hide partner brief' : 'See partner brief'}
        </Button>
        {showBoth && <p>{partner}</p>}
        <h3>Partner check</h3>
        <p>{brief.question}</p>
        <details>
          <summary>Compare after your attempt</summary>
          <p>{brief.check}</p>
        </details>
        <p>
          In your private notes, save what you made, one thing that failed, the correction and what
          you still need to verify. Label simulations clearly.
        </p>
      </details>
      <details>
        <summary>What an employer asks for</summary>
        <p>{market.skill}</p>
        <p>
          Skills research from {market.updated} 2026. Openings can expire. Check terms and
          eligibility separately.
        </p>
        <a href={market.url} target="_blank" rel="noreferrer">
          {market.source} {market.url.includes('onlinejobs.ph') ? 'on OnlineJobs.ph' : 'careers'} ↗
        </a>
      </details>
    </article>
  );
}
