import { PageHeader, Input, Button } from '@bloomlab/design-system';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { signIn } from './email';
import { Recovery } from './Recovery';

export function Access({
  setup = '',
  linked = false,
  reset,
}: {
  setup?: string;
  linked?: boolean;
  reset?: string | null;
}) {
  const [recovery, open] = useState<string | null>(reset ?? null);
  const [busy, wait] = useState(false);
  const [error, report] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fields = new FormData(e.currentTarget);
    const password = String(fields.get('password'));
    if (setup && fields.get('confirm') !== password) {
      report('Please enter the same password twice.');
      return;
    }
    wait(true);
    report('');
    try {
      await signIn(String(fields.get('email')), password, setup);
      window.location.replace('/career');
    } catch (err) {
      report(
        err instanceof Error && /^(Check your email|This browser already)/.test(err.message)
          ? err.message
          : 'Sign-in did not finish. Check your connection and try again.',
      );
      wait(false);
    }
  }
  if (recovery !== null) return <Recovery token={recovery} back={() => open(null)} />;
  return (
    <section className="career">
      <div className="cs-banner">
        <small>Bloomdeck / Career Studio</small>
        <PageHeader>Six months of working together</PageHeader>
        <p>
          Build a portfolio, practise selling and work toward a paid project in 130 weekday
          sessions.
        </p>
      </div>
      <div className="cs-columns">
        <article>
          <h2>{setup ? 'Set your password' : 'Email sign-in'}</h2>
          <p>
            {setup
              ? 'Use the email reserved for you. This link works once. Save your password somewhere private.'
              : 'Already set up? Use your existing email and password. For a new account, open your private setup link first.'}
          </p>
          <form onSubmit={submit} data-review-private>
            <label>
              Email
              <Input
                standalone
                type="email"
                autoComplete="username"
                name="email"
                required
                maxLength={254}
              />
            </label>
            <label>
              Password
              <Input
                standalone
                type="password"
                autoComplete={setup ? 'new-password' : 'current-password'}
                name="password"
                required
                minLength={15}
                maxLength={256}
              />
            </label>
            {setup && (
              <>
                <p>Use at least 15 characters. A unique passphrase works well.</p>
                <label>
                  Confirm password
                  <Input
                    standalone
                    type="password"
                    autoComplete="new-password"
                    name="confirm"
                    required
                    minLength={15}
                    maxLength={256}
                  />
                </label>
                <label className="cs-check">
                  <input type="checkbox" required />
                  <span>
                    This is my own browser profile. Attach its Bloomdeck progress to my email and
                    share my course progress with my partner.
                  </span>
                </label>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="cs-row">
              <Button type="submit" disabled={busy} variant="primary">
                {busy ? 'Connecting…' : setup ? 'Activate my account' : 'Sign in'}
              </Button>
              {!setup && (
                <Button type="button" disabled={busy} onClick={() => open('')}>
                  Forgot password?
                </Button>
              )}
            </div>
          </form>
        </article>
        <article>
          <h2>One profile per person</h2>
          <p>
            {linked
              ? 'This profile already has Bloomdeck progress. Activate here only if that progress is yours.'
              : 'Use separate browser profiles or devices. Bloomdeck keeps local work available on this device.'}
          </p>
          <p>
            Both partners see tasks, lesson progress, practice participation and team sales
            activity. Your notes, answers and personal income stay private.
          </p>
          {setup ? (
            <p>
              Already have a sync key? <Link to="/sync">Link your key</Link> before activating, then
              reopen your setup link. Keep the key for recovery.
            </p>
          ) : (
            <p>
              Moving to a new address? <Link to="/sync">Open Sync</Link> on the original site and
              device first. Work saved only in that browser stays there until you sync it.
            </p>
          )}
        </article>
      </div>
    </section>
  );
}
