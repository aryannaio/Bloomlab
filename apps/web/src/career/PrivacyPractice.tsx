import { useState } from 'react';
import { privacyCases } from './privacyCases';
import styles from './SkillsLab.module.css';

export function PrivacyPractice() {
  const [index, select] = useState(0);
  const [choice, pick] = useState<number>();
  const current = privacyCases[index];
  const correct = current && choice === current.answer;
  function go(next: number) {
    select(next);
    pick(undefined);
  }
  return (
    <article aria-label="HIPAA practice">
      <small>HIPAA basics · 3 fictional decisions · 5 min</small>
      <h2>Protect patient information</h2>
      <p>
        In a covered US practice, HIPAA protects identifiable health information, including
        appointment details. Follow the practice’s policies and your role permissions.
      </p>
      <p>Practice only. No certification or saved score. Use fictional information throughout.</p>
      <div className={styles.card}>
        <progress
          aria-label="Decisions completed"
          max={privacyCases.length}
          value={index + (correct ? 1 : 0)}
        />
        {current ? (
          <>
            <h3 aria-live="polite">
              {index + 1}. {current.title}
            </h3>
            <p>{current.scenario}</p>
            <strong>{current.question}</strong>
            {current.options.map(([label], i) => (
              <button
                key={label}
                style={{ display: 'block', textAlign: 'left', width: '100%', marginTop: 8 }}
                aria-pressed={choice === i}
                onClick={() => pick(i)}
              >
                {label}
              </button>
            ))}
            <div role="status">
              {choice !== undefined && (
                <div className={styles.answer}>
                  <p>
                    <b>{correct ? 'Good call.' : 'Try again.'}</b> {current.options[choice]?.[1]}
                  </p>
                  <a href={current.url} target="_blank" rel="noopener noreferrer">
                    {current.source} ↗
                  </a>
                </div>
              )}
            </div>
            {correct && (
              <button className="cs-main" onClick={() => go(index + 1)}>
                {index + 1 === privacyCases.length ? 'Finish practice' : 'Next decision'}
              </button>
            )}
          </>
        ) : (
          <div role="status">
            <h3>All three decisions reviewed</h3>
            <p>
              Swap roles with a partner. Explain which reminder you paused, what you verified and
              who handles a possible disclosure. Use a fictional record.
            </p>
            <button onClick={() => go(0)}>Practice again</button>
          </div>
        )}
      </div>
    </article>
  );
}
