import type { Exercise } from '@bloomlab/content-schema';
import type { LearnerResponse } from '../response';
import styles from './CaseBoard.module.css';

type CaseProps = {
  file: NonNullable<Exercise['case_file']>;
  options: Exercise['decision_options'];
  draft: LearnerResponse;
  disabled: boolean;
  locked: boolean;
  update: (change: Partial<LearnerResponse>) => void;
};

export function CaseBoard({ file, options, draft, disabled, locked, update }: CaseProps) {
  const count = Number(!!draft.prediction.record) + Number(!!draft.choice);
  return (
    <div className={styles.board}>
      <div className={styles.meter} role="status">
        <progress aria-label="Decisions made" value={count} max={2} />
        {count} of 2 selected
      </div>
      <fieldset disabled={disabled || locked}>
        <legend>{file.question}</legend>
        <div className={styles.sequence}>
          {file.records.map(({ value, label }, i) => (
            <label key={value}>
              <span>
                <b>{i + 1}</b>Record {i + 1}
                <input
                  type="radio"
                  name="record"
                  checked={draft.prediction.record === value}
                  onChange={() => update({ prediction: { ...draft.prediction, record: value } })}
                />
              </span>
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset disabled={disabled}>
        <legend>What would you do next?</legend>
        {options.map(({ value, label }) => (
          <label key={value} className={styles.action}>
            <input
              type="radio"
              name="action"
              checked={draft.choice === value}
              onChange={() => update({ choice: value })}
            />
            {label}
          </label>
        ))}
      </fieldset>
    </div>
  );
}
