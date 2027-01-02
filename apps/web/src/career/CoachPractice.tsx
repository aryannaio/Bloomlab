import { Select, Textarea, Button } from '@bloomlab/design-system';
import { useState } from 'react';
import type { CoachingMode, Desk } from '@bloomlab/shared';
import { objections } from './objections';
import { reviewCopy } from './coachModel';
import s from './Bloomi.module.css';

const reviews = [
  {
    desk: 'Delivery',
    label: 'Launch checklist',
    checks: 'Expected result and proof. Failed or duplicate order. Who can stop or approve launch?',
  },
  {
    desk: 'Offer',
    label: 'Offer or proposal',
    checks: 'Buyer and problem. Deliverables and limits. How will the buyer check the result?',
  },
  {
    desk: 'Portfolio',
    label: 'Case study',
    checks: 'My work versus team work. Evidence behind each result. Permission to share.',
  },
] as const;
type Start = (text: string, desk: Desk, mode: CoachingMode) => void;
function Exercise({
  mode,
  start,
  text,
  write,
}: {
  mode: CoachingMode;
  start: Start;
  text: string;
  write: (text: string) => void;
}) {
  const [index, choose] = useState(0);
  const buyer = mode === 'buyer';
  const options = buyer ? objections : reviews;
  const example = buyer ? objections[index]!.buyer : reviews[index]!.checks;
  function preview() {
    const intro = buyer
      ? ['Buyer', 'My reply']
      : ['Review ' + reviews[index]!.label, 'Work sample'];
    start(
      reviewCopy('Mentor', intro, [example, text]),
      buyer ? 'Sales' : reviews[index]!.desk,
      mode,
    );
  }
  return (
    <div data-draft={text ? 'pending' : undefined}>
      <label>
        {buyer ? 'Client challenge' : 'Work to review'}
        <Select
          standalone
          value={index}
          disabled={!!text}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {options.map(({ label }, i) => (
            <option value={i} key={label}>
              {label}
            </option>
          ))}
        </Select>
      </label>
      <p className={s.action}>
        <b>{buyer ? 'Client' : 'Checks'}</b> · {example}
      </p>
      <label>
        {buyer ? 'Your reply' : 'Paste an anonymous excerpt'}
        <Textarea
          standalone
          rows={4}
          maxLength={3600}
          value={text}
          onChange={(e) => write(e.target.value)}
          placeholder={
            buyer
              ? 'What would you say in the meeting?'
              : 'Remove client details, private numbers and links.'
          }
        />
      </label>
      <div className="cs-row">
        <Button variant="primary" onClick={preview} disabled={!text.trim()}>
          Preview message
        </Button>
        {text && <Button onClick={() => write('')}>Clear text</Button>}
      </div>
    </div>
  );
}
export function CoachPractice({ start, children }: { start: Start; children: React.ReactNode }) {
  const [mode, pick] = useState<CoachingMode>();
  const [text, write] = useState('');
  return (
    <>
      {!mode && children}
      <div className={s.starters}>
        <div className="cs-row">
          {(['review', 'buyer'] as const).map((m) => (
            <Button
              key={m}
              aria-expanded={mode === m}
              onClick={() => {
                if (text && !confirm('Discard your draft and leave this exercise?')) return;
                write('');
                pick(mode === m ? undefined : m);
              }}
            >
              {m === 'review' ? 'Review my work' : 'Practice a tough client'}
            </Button>
          ))}
        </div>
        {mode && <Exercise key={mode} mode={mode} start={start} text={text} write={write} />}
      </div>
    </>
  );
}
