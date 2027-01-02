import { Button } from '@bloomlab/design-system';
import { Link } from 'react-router';
import { content } from '../content/bundle';
import { done, months, monthOf, weeks, type Course } from './course';

export function Trail({ course, go }: { course: Course; go: (day: number) => void }) {
  return (
    <article className="cs-map">
      <h2>Your six months</h2>
      <p>
        Each mark is one session. Pick a week to open the first unfinished session. A filled mark
        means your task and the shared step are both done.
      </p>
      <div className="cs-map-grid">
        {months.map((label, m) => (
          <section
            key={label}
            data-palette={['lavender', 'sky', 'yellow', 'peach', 'pink', 'teal'][m]}
          >
            <small>Month {m + 1}</small>
            <h3>{label}</h3>
            <div>
              {weeks.map((week, w) => {
                if (monthOf(w) !== m) return null;
                const flags = week.days.map((_, d) => done(course, course.seat, w * 7 + d));
                const open = flags.indexOf(false);
                const n = flags.filter(Boolean).length;
                return (
                  <Button
                    key={week.id}
                    title={week.name}
                    aria-label={'Week ' + (w + 1) + ' · ' + week.name + ', ' + n + ' of 5 complete'}
                    onClick={() => go(7 * w + Math.max(0, open))}
                  >
                    <span>W{w + 1}</span>
                    <span className="cs-bar" aria-hidden>
                      {flags.map((flag, d) => (
                        <i key={d} className={flag ? 'filled' : ''} />
                      ))}
                    </span>
                    <span>{n}/5</span>
                  </Button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}

export function ProjectShelf() {
  const paths = content.campaigns
    .map((path) => ({
      title: path.title,
      projects: path.gates.flatMap((gate) =>
        gate.projects.flatMap((id) =>
          content.projects.filter((p) => p.id === id && p.tier === 'advanced'),
        ),
      ),
    }))
    .filter((path) => path.projects.length);
  return (
    <article className="cs-shelf">
      <h2>Client projects</h2>
      <p>
        Choose a project to practise a skill. Each opens in a new tab. Complete the exercises in
        order and select your saved results. Apply those checks to the fictional brief, even when
        the exercise uses a different example.
      </p>
      {paths.map((path) => (
        <details key={path.title}>
          <summary>
            {path.title} · {path.projects.length}{' '}
            {path.projects.length === 1 ? 'project' : 'projects'}
          </summary>
          {path.projects.map((p) => (
            <section key={p.id}>
              <h3>
                <Link to={'/projects/' + p.id} target="_blank" rel="noopener">
                  {p.title} ↗
                </Link>
              </h3>
              <p>{p.stages.at(-1)?.deliverable}</p>
            </section>
          ))}
        </details>
      ))}
    </article>
  );
}
export function PathArt({ count }: { count: number }) {
  return (
    <svg className="cs-path-art" viewBox="0 0 220 128" aria-hidden="true">
      <path
        d="M18 96Q60 98 58 54T104 55T158 61T200 22"
        stroke="white"
        strokeWidth="16"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M18 96Q60 98 58 54T104 55T158 61T200 22"
        stroke="#8466cc"
        strokeWidth="2.5"
        strokeDasharray="4 5"
        fill="none"
      />
      {[
        [18, 96],
        [58, 54],
        [104, 55],
        [158, 61],
        [200, 22],
      ].map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
          <circle
            r="14"
            fill={count > i ? '#206957' : count === i ? '#fada7c' : '#f7f5ff'}
            stroke="#372861"
            strokeWidth="2"
          />
          {count > i ? (
            <path d="m-6 0 4 4 8-9" stroke="white" fill="none" strokeWidth="3" />
          ) : (
            <text textAnchor="middle" y="5" fill="#372861" fontSize="14" fontWeight="700">
              {i + 1}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
