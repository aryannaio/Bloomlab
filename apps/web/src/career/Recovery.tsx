import { PageHeader, Input, Button } from '@bloomlab/design-system';
import { useState, type FormEvent } from 'react';
import { recover } from './email';

export function Recovery({ token, back }: { token: string; back: () => void }) {
  const [link, setLink] = useState(token);
  const [done, finish] = useState(false);
  const [busy, wait] = useState(false);
  const [error, report] = useState('');
  const heading = done
    ? link
      ? 'Password updated'
      : 'Check your inbox'
    : link
      ? 'Choose a new password'
      : 'Forgot your password?';
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const password = String(fields.get('password') ?? '');
    if (link && password !== fields.get('confirm')) {
      report('Enter the same password in both fields.');
      return;
    }
    wait(true);
    report('');
    try {
      if (await recover(String(fields.get('email')), link, password)) finish(true);
      else
        report(
          'Check your email address. If the link has expired or was already used, request another one.',
        );
    } catch {
      report(
        link
          ? 'We couldn’t confirm the change. Try signing in with your new password before requesting a fresh link.'
          : 'We couldn’t request a link. Try again on bloomdeck.co when you’re connected.',
      );
    } finally {
      wait(false);
    }
  }
  return (
    <section className="career" style={{ maxWidth: 580, margin: '0 auto' }} data-review-private>
      <article>
        <small>Bloomdeck / Account recovery</small>
        <PageHeader aria-live="polite">{heading}</PageHeader>
        {done ? (
          <p role="status">
            {link
              ? 'Sign in again with your new password. Your progress is still on your account. Save your replacement key from Sync once you’re signed in.'
              : 'If that email belongs to an active account, you’ll receive a one-time link valid for 30 minutes. Check your spam folder too. Allow a minute before requesting another link.'}
          </p>
        ) : (
          <form onSubmit={submit}>
            <p>
              {link
                ? 'Your progress stays in place. This will sign you out on all devices and replace your old sync key.'
                : 'Enter the email you used for Career Studio. We’ll send a private link to change your password.'}
            </p>
            <label>
              Email
              <Input
                standalone
                name="email"
                type="email"
                autoComplete="username"
                required
                maxLength={254}
              />
            </label>
            {link && (
              <>
                <label>
                  New password
                  <Input
                    standalone
                    name="password"
                    autoComplete="new-password"
                    type="password"
                    required
                    minLength={15}
                    maxLength={256}
                  />
                </label>
                <p>Use at least 15 characters. Try a unique passphrase.</p>
                <label>
                  Confirm new password
                  <Input
                    standalone
                    name="confirm"
                    autoComplete="new-password"
                    type="password"
                    required
                    minLength={15}
                    maxLength={256}
                  />
                </label>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <Button type="submit" variant="primary" disabled={busy}>
              {busy ? 'Please wait…' : link ? 'Reset password' : 'Send reset link'}
            </Button>
          </form>
        )}
        <div className="cs-row">
          <Button variant={done ? 'primary' : 'secondary'} disabled={busy} onClick={back}>
            {done && link ? 'Sign in' : 'Back to sign in'}
          </Button>
          {link && error && (
            <Button
              disabled={busy}
              onClick={() => {
                setLink('');
                report('');
              }}
            >
              Request another link
            </Button>
          )}
        </div>
      </article>
    </section>
  );
}
