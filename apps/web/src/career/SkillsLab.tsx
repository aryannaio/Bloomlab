import { BandArt, IconSearch } from '@bloomlab/design-system';
import { Input, Select, Button } from '@bloomlab/design-system';
import { useState } from 'react';
import { Link } from 'react-router';
import { content, featureGuide } from '../content/bundle';
import type { Context } from './course';
import { GapLab } from './GapLab';
import { PrivacyPractice } from './PrivacyPractice';
import styles from './SkillsLab.module.css';

const cases = content.exercises.filter((e) => e.case_file);
const guides = content.ghl_features.filter((f) => f.review_question);
const areas = [...new Set(guides.map((f) => f.area))].sort();
const catalog = cases
  .map((item) => ({ item, skill: content.skills.find((s) => s.id === item.skills[0])! }))
  .sort((a, b) => a.skill.title.localeCompare(b.skill.title));
const field = content.exercises.find(
  (e) => e.type === 'FIELDWORK' && e.skills.includes('SK-CONNECT-webhook-payloads'),
);

function Cards() {
  const [query, search] = useState('');
  const [area, pick] = useState('');
  const [index, move] = useState(0);
  const [open, flip] = useState(false);
  const matches = guides.filter(
    (g) =>
      (!area || area === g.area) &&
      [g.official_name, g.area, g.review_question]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const guide = matches[index];
  const link = guide && featureGuide(guide);
  const related =
    guide &&
    catalog.find(
      ({ skill }) => skill.ghl_features.includes(guide.id) || guide.skills.includes(skill.id),
    );
  function go(next: number) {
    move(next);
    flip(false);
  }
  return (
    <article>
      <small>HighLevel · {guides.length} reference cards</small>
      <h2>Test your recall</h2>
      <p>Say your answer first. Compare it with the guide, then swap roles.</p>
      <div className={styles.filters}>
        <label>
          Find a feature
          <Input
            standalone
            type="search"
            value={query}
            placeholder="Try payment"
            onChange={(e) => {
              search(e.target.value);
              go(0);
            }}
          />
        </label>
        <label>
          Area
          <Select
            standalone
            value={area}
            onChange={(e) => {
              pick(e.target.value);
              go(0);
            }}
          >
            <option value="">All areas</option>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </Select>
        </label>
      </div>
      {guide && link ? (
        <>
          <div className={styles.card} aria-live="polite">
            <small>
              {guide.area} · {index + 1} of {matches.length}
            </small>
            <progress aria-label="Card position" max={matches.length} value={index + 1} />
            <h3>{guide.official_name}</h3>
            <p>{guide.review_question}</p>
            <ol className={styles.flow} aria-label="Example sequence">
              {guide.review_flow?.map((step, i) => (
                <li key={step}>
                  {i === 1 && !open ? <span aria-label="Missing step">?</span> : step}
                </li>
              ))}
            </ol>
            <Button variant="primary" aria-expanded={open} onClick={() => flip(!open)}>
              {open ? 'Hide answer' : 'Reveal answer'}
            </Button>
            {open && (
              <div className={styles.answer}>
                <p>{guide.verification_note}</p>
                {link.caution && <p>{link.caution}</p>}
                {related && (
                  <Link target="_blank" rel="noopener" to={'/exercise/' + related.item.id}>
                    Try a related case ↗
                  </Link>
                )}
              </div>
            )}
          </div>
          <div className="cs-row">
            <Button disabled={!index} onClick={() => go(index - 1)}>
              Previous card
            </Button>
            <Button
              disabled={matches.length === 1}
              onClick={() => go((index + 1) % matches.length)}
            >
              {index + 1 === matches.length ? 'First card' : 'Next card'}
            </Button>
          </div>
          <a href={link.url} target="_blank" rel="noopener noreferrer">
            Official guide ↗
          </a>{' '}
          · Checked {guide.last_verified}
        </>
      ) : (
        <p role="status">
          No matching guides.{' '}
          <Button
            onClick={() => {
              search('');
              pick('');
              go(0);
            }}
          >
            Reset filters
          </Button>
        </p>
      )}
    </article>
  );
}

function CaseList() {
  const [query, search] = useState('');
  const [track, pick] = useState('');
  const tracks = [...new Set(catalog.map(({ skill }) => skill.territory))].sort();
  const matches = catalog.filter(
    ({ item, skill }) =>
      (!track || skill.territory === track) &&
      [item.title, skill.title, skill.id, skill.summary, item.instructions]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <article>
      <small>{cases.length} cases · Open in a new tab</small>
      <h2>Choose a skill</h2>
      <p>
        Find the evidence, choose an action and check the result. Switch with your partner and
        explain the fix.
      </p>
      <div className={styles.filters}>
        <label>
          Find a case
          <Input
            standalone
            type="search"
            placeholder="Try booking"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          Track
          <Select standalone value={track} onChange={(e) => pick(e.target.value)}>
            <option value="">All tracks</option>
            {tracks.map((t) => (
              <option key={t} value={t}>
                {t[0] + t.slice(1).toLowerCase()}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <small role="status">
        {matches.length} matching {matches.length === 1 ? 'case' : 'cases'}
      </small>
      {!matches.length && (
        <Button
          onClick={() => {
            search('');
            pick('');
          }}
        >
          Show all cases
        </Button>
      )}
      {matches.map(({ item, skill }) => (
        <Link
          key={item.id}
          className={styles.tile}
          to={'/exercise/' + item.id + '?skill=' + skill.id}
          target="_blank"
          rel="noopener"
        >
          <small>
            {skill.title} · {item.estimated_minutes} min
          </small>
          <strong>{item.title} ↗</strong>
          {item.written_fields.length > 0 && <span>Includes an owner and builder explanation</span>}
        </Link>
      ))}
    </article>
  );
}
export function SkillsWorkspace({ ctx }: { ctx: Context }) {
  const [practising, open] = useState(false);
  return (
    <>
      {practising && <GapLab ctx={ctx} close={() => open(false)} />}
      <div hidden={practising}>
        <section className="cs-banner">
          <div className="cs-art">
            <BandArt area="skills" icon={IconSearch} />
          </div>
          <small>Gap analysis · Three practice cases</small>
          <h2>Find where the customer gets stuck</h2>
          <p>Inspect a fictional client’s records, count who needs help and explain a safe fix.</p>
          <Button variant="primary" onClick={() => open(true)}>
            Open gap analysis
          </Button>
        </section>
        <SkillsLab />
      </div>
    </>
  );
}

export function SkillsLab() {
  return (
    <div className="cs-pair">
      <div>
        <Cards />
        <PrivacyPractice />
        {field && (
          <article className="cs-green">
            <small>Fieldwork · {field.estimated_minutes} min</small>
            <h2>Inspect a webhook draft</h2>
            <p>
              Requires a dedicated HighLevel training location. Inspect the mapping without sending
              data. For local practice, search the cases for “webhook”.
            </p>
            <Link to={'/exercise/' + field.id} target="_blank" rel="noopener">
              Open fieldwork ↗
            </Link>
          </article>
        )}
      </div>
      <CaseList />
    </div>
  );
}
