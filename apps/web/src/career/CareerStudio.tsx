import { PageHeader, Button, IconRefresh } from '@bloomlab/design-system';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useDevice } from '../data';
import { type Course, type Command } from './course';
import { Board } from './Board';
import './career.css';

import { Access } from './Access';

function Connected({ token }: { token: string }) {
  const [course, set] = useState<Course | null>();

  const [message, report] = useState('');
  const [issue, warn] = useState('');
  const [busy, wait] = useState(false);
  const serial = useRef(0);
  const writing = useRef(false);
  const update = useCallback(
    async (data: Command) => {
      const write = data.action !== 'read';
      if (writing.current) return false;
      const seq = ++serial.current;
      if (write) {
        writing.current = true;
        wait(true);
        report('Saving…');
        warn('');
      }
      try {
        const r = await fetch('/api/career', {
          method: 'POST',
          headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
          body: JSON.stringify(data),
          cache: 'no-store',
          signal: AbortSignal.timeout(15000),
        });
        const payload = (await r.json()) as Course & { error?: string };
        if (seq !== serial.current) return false;
        if (!r.ok) {
          if (r.status === 401) {
            set(null);
          }
          warn(payload.error ?? 'Sync failed. Refresh before editing.');
          report('');
          return false;
        }
        set(payload.seat ? payload : null);
        if (write || !data.silent) warn('');
        report(
          'Synced at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        );
        return true;
      } catch {
        if (seq === serial.current) {
          report('');
          warn('Could not confirm sync. Reconnect and refresh before continuing.');
        }
        return false;
      } finally {
        if (write) {
          writing.current = false;
          wait(false);
        }
      }
    },
    [token],
  );
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) void update({ action: 'read', silent: true });
    };
    const initial = setTimeout(() => void update({ action: 'read' }), 0);
    const timer = setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [update]);
  if (course === null) return <Access linked />;
  return (
    <section className="career">
      <div className="cs-row cs-heading">
        <PageHeader
          intro="Plan your work, practice a skill or review your next client conversation."
          actions={
            <>
              <span role="status">{message || (!issue ? 'Connecting…' : '')}</span>
              <Button
                variant="quiet"
                icon={<IconRefresh size={16} />}
                disabled={busy}
                onClick={() => void update({ action: 'read' })}
              >
                Refresh
              </Button>
            </>
          }
        >
          Career Studio
        </PageHeader>
      </div>
      {issue && (
        <p role="alert">
          {issue} <Link to="/sync">Open Sync</Link>
        </p>
      )}

      {course && <Board course={course} update={update} busy={busy} />}
    </section>
  );
}
export default function CareerStudio() {
  const device = useDevice();
  const route = useLocation();
  const params = new URLSearchParams(route.hash.slice(1));
  const setup = params.get('activate') ?? '';
  const reset = params.get('reset');
  useEffect(() => {
    if (setup || reset !== null)
      window.history.replaceState(window.history.state, '', location.pathname);
  }, [setup, reset]);
  if (reset !== null) return <Access key={reset} reset={reset} linked={!!device?.session_token} />;
  if (setup) return <Access setup={setup} linked={!!device?.session_token} />;
  return device?.session_token ? (
    <Connected key={device.learner_id} token={device.session_token} />
  ) : (
    <Access />
  );
}
