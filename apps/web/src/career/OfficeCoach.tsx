import { useState } from 'react';
import type { CoachReview, Desk } from '@bloomlab/shared';
import { officeCoachMode, reviewOfficeDraft } from '../ai/client';
import { localCheck, reviewCopy } from './coachModel';
import styles from './OfficeCoach.module.css';

type Props = { desk: Desk; labels: string[]; fields: string[] };
const feedback: [keyof CoachReview, string][] = [
  ['observation', 'What stands out'],
  ['question', 'One question to answer'],
  ['revision', 'Suggested revision'],
  ['test', 'How to test it'],
];

function Feedback({ review }: { review: CoachReview }) {
  return (
    <div className={styles.feedback} role="status">
      <h3>AI feedback</h3>
      {feedback.map(([key, label]) => (
        <div key={key}>
          <b>{label}</b>
          <p>{review[key]}</p>
        </div>
      ))}
      <p>Verify the details yourself. Your worksheet is unchanged. Only you see this feedback.</p>
    </div>
  );
}

type Phase = 'checking' | 'unavailable' | 'ready' | 'sending' | 'failed' | 'done';
function useReview(desk: Desk) {
  const [phase, set] = useState<Phase>();
  const [review, show] = useState<CoachReview>();
  const [notice, report] = useState('');
  async function prepare() {
    set('checking');
    report('');
    show(undefined);
    try {
      const mode = await officeCoachMode();
      if (mode === 'Full') return set('ready');
      report(
        mode === 'Paused'
          ? 'Optional reviews pause once 60% of your monthly AI budget is used or reserved. You can keep using the local check.'
          : 'AI Coaching is ' +
              mode +
              '. Optional draft reviews use Full mode. You can still use the local check and copy a brief.',
      );
    } catch {
      report('Could not check AI availability. Try again when connected. No draft was sent.');
    }
    set('unavailable');
  }
  async function send(text: string) {
    if (phase !== 'ready' || !text.trim() || text.length > 4500) return;
    set('sending');
    try {
      show(await reviewOfficeDraft(desk, text.trim()));
      set('done');
    } catch {
      report(
        'No feedback was returned. Check your AI settings, available budget and connection before starting a new review. Your draft is unchanged.',
      );
      set('failed');
    }
  }
  return { phase, prepare, review, send, notice };
}

function ReviewForm({
  desk,
  snapshot,
  close,
}: {
  desk: Desk;
  snapshot: string;
  close: () => void;
}) {
  const [text, edit] = useState(snapshot);
  const [approved, confirm] = useState(false);
  const { phase, prepare, review, send, notice } = useReview(desk);
  const busy = phase === 'sending' || phase === 'checking';
  const needsFigures = desk === 'Pricing' && !/\d/.test(text);
  const valid = !!text.trim() && text.length <= 4500 && !needsFigures;
  if (review)
    return (
      <div className={styles.preview}>
        <details>
          <summary>View the reviewed copy</summary>
          <p>{text.trim()}</p>
        </details>
        <Feedback review={review} />
        <button onClick={close}>Close review</button>
        <p>This copy and feedback disappear when you close the review.</p>
      </div>
    );
  return (
    <div className={styles.preview}>
      <div className={styles.editor}>
        <div>
          <b>Optional AI review · {desk}</b>
          <p>
            Edit this copy before sending. Remove names, contact details, confidential figures and
            client information. Use examples you have permission to share.
          </p>
        </div>
        <div>
          <label>
            Text for the coach
            <textarea
              rows={6}
              value={text}
              readOnly={busy}
              onChange={(e) => {
                edit(e.target.value);
                confirm(false);
              }}
            />
          </label>
          <p>
            {text.length.toLocaleString()} / 4,500 characters.{' '}
            {text.length > 4500 && 'Shorten this copy before sending.'}
            {needsFigures &&
              'Pricing stays private. Enter sample figures in this copy to continue.'}
          </p>
        </div>
        <div>
          {notice && <p role="status">{notice}</p>}
          <a href="/settings/ai" target="_blank" rel="noopener">
            AI settings ↗
          </a>
          {(phase === 'ready' || phase === 'sending') && (
            <label className={styles.approval}>
              <input
                type="checkbox"
                checked={approved}
                disabled={busy}
                onChange={(e) => confirm(e.target.checked)}
              />
              Send the {desk} topic and this edited text to Anthropic for one review using my AI
              budget. I’ve removed private details.
            </label>
          )}
          <div className={styles.reviewActions}>
            {phase === 'ready' || phase === 'sending' ? (
              <button
                className="cs-main"
                disabled={busy || !approved || !valid}
                onClick={() => void send(text)}
              >
                {busy ? 'Reviewing…' : 'Send for AI review'}
              </button>
            ) : (
              <button
                disabled={busy || !valid}
                onClick={() => {
                  confirm(false);
                  void prepare();
                }}
              >
                {busy ? 'Checking…' : 'Check AI availability'}
              </button>
            )}
            <button disabled={busy} onClick={close}>
              Close review
            </button>
          </div>
          <p>
            Bloomdeck records usage for this review. This copy and feedback disappear when you leave
            the review.
          </p>
        </div>
      </div>
    </div>
  );
}

export function OfficeCoach({ desk, labels, fields }: Props) {
  const [snapshot, open] = useState<string>();
  const [title, tip] = localCheck(desk, fields);
  const copy = reviewCopy(desk, labels, fields);
  return (
    <section data-review-private className={styles.coach} aria-label="Office coach">
      <div className={styles.intro}>
        <small>Office coach · Local check</small>
        <h3>{title}</h3>
        <p>{tip}</p>
      </div>
      {snapshot === undefined ? (
        <button onClick={() => open(copy)}>Prepare a private AI review</button>
      ) : (
        <>
          {snapshot !== copy && (
            <p role="status">The worksheet changed. This review still uses your earlier copy.</p>
          )}
          <ReviewForm desk={desk} snapshot={snapshot} close={() => open(undefined)} />
        </>
      )}
    </section>
  );
}
