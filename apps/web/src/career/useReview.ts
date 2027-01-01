import { useState } from 'react';
import type { CoachReview, CoachingMode, Desk } from '@bloomlab/shared';
import { officeCoachMode, reviewOfficeDraft } from '../ai/client';
type Phase = 'checking' | 'unavailable' | 'ready' | 'sending' | 'failed' | 'done';
export function useReview(desk: Desk, coaching: boolean | CoachingMode = false) {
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
      const reason =
        mode === 'Paused'
          ? 'Optional reviews pause once 60% of your monthly AI budget is used or reserved.'
          : 'AI Coaching is ' + mode + '. Optional replies use Full mode.';
      report(
        reason +
          (coaching
            ? ' Guided practice and check-ins still work without credits.'
            : ' You can still use the local check and copy a brief.'),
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
      show(await reviewOfficeDraft(desk, text.trim(), coaching));
      set('done');
    } catch {
      report(
        'No feedback was returned. Your draft is unchanged. Check Full mode, the personal and shared budgets, and your connection. A new request may use credits.',
      );
      set('failed');
    }
  }
  return { phase, prepare, review, send, notice };
}
