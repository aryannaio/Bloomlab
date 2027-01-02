import { IconAlert, IconCheck, IconClose, IconPlay } from '../icons';
import type { Palette } from '../layout/Visuals';
import { useRef } from 'react';

import { useOnScreen } from '../hooks/useOnScreen';
import { cx } from '../utils/cx';
import styles from './StatusPill.module.css';

export type StatusTone = 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'execution';
export type StatusGlyph = 'dot' | 'check' | 'cross' | 'clock' | 'skip' | 'ring' | 'dash';

export interface StatusPillProps {
  /** Always visible: status is never colour alone (A11Y-005). */
  label: string;
  tone?: StatusTone;
  glyph?: StatusGlyph;
  /** Gentle pulse for live states (execution category); off under reduced motion and off-screen. */
  live?: boolean;
  className?: string;
}

const tones: Record<StatusTone, Palette> = {
  neutral: 'slate',
  success: 'mint',
  error: 'rose',
  warning: 'yellow',
  info: 'sky',
  execution: 'sky',
};
export function statusStyle(label: string, tone: StatusTone = 'neutral') {
  const word = label.toLowerCase().trim();
  if (['locked', 'after its prerequisites'].includes(word)) return 'locked';
  if (['next', 'recommended', 'ready', 'next required', 'open', 'work ahead'].includes(word))
    return 'lavender';
  if (['idle', 'unseen', 'not started', 'not saved yet'].includes(word)) return 'slate';
  if (['started', 'in progress', 'new'].includes(word)) return 'sky';
  if (
    [
      'synced',
      'saved',
      'saved on this device',
      'confirmed',
      'sold',
      'won',
      'done',
      'passed',
    ].includes(word)
  )
    return 'mint';
  if (['do not disturb', 'waiting', 'due'].includes(word)) return 'yellow';
  if (['failed', 'lost', 'declined', 'no-show'].includes(word)) return 'rose';
  return tones[tone];
}
function Glyph({
  state,
  glyph,
  className,
}: {
  className: string;
  state: ReturnType<typeof statusStyle>;
  glyph: StatusGlyph;
}) {
  if (state === 'mint') return <IconCheck size={16} className={className} />;
  if (state === 'rose') return <IconClose size={16} className={className} />;
  if (state === 'yellow') return <IconAlert size={16} className={className} />;
  if (state === 'lavender') return <IconPlay size={16} className={className} />;
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {state === 'locked' ? (
        <>
          <rect x="5" y="10" width="14" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </>
      ) : state === 'sky' ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" />
        </>
      ) : glyph === 'skip' ? (
        <path d="M6 5l10 7-10 7ZM19 5v14" />
      ) : (
        <circle cx="12" cy="12" r="9" strokeDasharray="3 4" />
      )}
    </svg>
  );
}

export function StatusPill({
  label,
  tone = 'neutral',
  glyph = 'dot',
  live = false,
  className,
}: StatusPillProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const onScreen = useOnScreen(ref);
  const state = statusStyle(label, tone);
  return (
    <span
      ref={ref}
      data-palette={state === 'locked' ? 'slate' : state}
      className={cx(styles.pill, state === 'locked' && styles.locked, className)}
    >
      <span aria-hidden="true" className={styles.glyph}>
        <Glyph glyph={glyph} state={state} className={cx(live && onScreen && styles.pulse)} />
      </span>
      {label}
    </span>
  );
}
