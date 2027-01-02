import { EmptyState, IconClock, IconChat, IconPause, Avatar } from '@bloomlab/design-system';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import {
  Meta,
  Button,
  Field,
  Select,
  Stack,
  Surface,
  Textarea,
  PageHeader,
} from '@bloomlab/design-system';
import type { AccountState, Message } from '@bloomlab/simulator-core';

import { fullName, simulatorTime } from '../crm/words';
import { injectReply } from '../workflow/commands';
import { execute } from '../workflow/execution';
import { featureName } from '../workflow/palette';
import {
  DEFAULT_WORKFLOW_SCENARIO_ID,
  scenarioFor,
  useWorkflowRun,
} from '../workflow/useWorkflowRun';
import styles from './conversations.module.css';

/**
 * Conversations (CONV-001).
 *
 * Every SMS and email the simulated account has sent or received, per contact, read straight out
 * of the run that the Workflow Lab and the CRM Lab are working in. Nothing here is a message a
 * screen made up: an outbound message carries the workflow and the step that sent it, and an
 * inbound one is an event the learner injected — as the contact replying, or as a staff member
 * writing back. A reply is a real `SMS_RECEIVED` / `EMAIL_RECEIVED`: it releases a reply wait,
 * fires Customer Replied, and whatever the workflows do next shows up here as new messages.
 */

const channelWord = (channel: Message['channel']) => (channel === 'sms' ? 'Text' : 'Email');

function threadsOf(account: AccountState) {
  return Object.values(account.conversations)
    .filter((thread) => thread.messages.length > 0)
    .map((thread) => ({ thread, contact: account.contacts[thread.contact_id] ?? null }))
    .sort((a, b) => (b.thread.last_message_at ?? '').localeCompare(a.thread.last_message_at ?? ''));
}

export default function ConversationsLab() {
  const [params, setParams] = useSearchParams();
  const scenarioId = scenarioFor(params.get('scenario') ?? '')
    ? (params.get('scenario') as string)
    : DEFAULT_WORKFLOW_SCENARIO_ID;
  const { run, scenario, loading, busy, refusal, problem, perform, dismissRefusal } =
    useWorkflowRun(scenarioId);
  const selectedId = params.get('contact');
  const [body, setBody] = useState('');
  const [channel, setChannel] = useState<'sms' | 'email'>('sms');
  const [asStaff, setAsStaff] = useState(false);

  const [skipped, setSkipped] = useState<{
    contactId: string;
    channel: string;
    reason: string;
  } | null>(null);
  const account = run?.state.account ?? null;
  const threads = useMemo(() => (account ? threadsOf(account) : []), [account]);
  const contacts = account
    ? Object.values(account.contacts).sort((a, b) => fullName(a).localeCompare(fullName(b)))
    : [];

  if (loading || !run || !scenario || !account) {
    return (
      <Stack as="section" gap={3} className={styles.screen} aria-labelledby="inbox-title">
        <PageHeader id="inbox-title" intro={<>{problem ?? 'Opening the account…'}</>}>
          Inbox
        </PageHeader>
      </Stack>
    );
  }

  const selected = selectedId ? (account.contacts[selectedId] ?? null) : null;
  const thread = selected ? (account.conversations[selected.id] ?? null) : null;
  const timezone = run.state.clock.timezone;

  const send = async () => {
    if (!selected || !body.trim()) return;
    setSkipped(null);
    if (asStaff) {
      const result = await perform((current) =>
        execute(current, scenario, {
          kind: 'process',
          event: {
            type: channel === 'sms' ? 'SMS_SENT' : 'EMAIL_SENT',
            at: current.state.clock.now,
            origin: 'injected',
            source: { kind: 'injector_action', id: 'conversations' },
            payload:
              channel === 'sms'
                ? { contact_id: selected.id, body: body.trim() }
                : { contact_id: selected.id, subject: 'From the front desk', body: body.trim() },
          },
        }),
      );
      if (!result?.ok) return;
      const skip = result.run.state.execution
        .slice(run.state.execution.length)
        .find(
          (entry) =>
            entry.kind === 'action_skipped' &&
            entry.contact_id === selected.id &&
            entry.data.channel === channel &&
            !entry.workflow_id,
        );
      if (skip) {
        const reason =
          skip.reason === 'missing_phone'
            ? 'This contact has no phone number.'
            : skip.reason === 'missing_email'
              ? 'This contact has no email address.'
              : 'Do not disturb is on for this contact.';
        setSkipped({ contactId: selected.id, channel, reason });
        return;
      }
    } else {
      const result = await perform((current) =>
        injectReply(current, scenario, selected.id, body.trim(), channel),
      );
      if (!result?.ok) return;
    }
    setBody('');
  };

  return (
    <Stack as="section" gap={4} className={styles.screen} aria-labelledby="inbox-title">
      <div className={styles.header}>
        <PageHeader
          facts={
            <dl className={styles.facts}>
              <div>
                <dt>
                  <IconClock size={16} />
                  Account time
                </dt>
                <dd>{simulatorTime(run.state.clock.now, timezone)}</dd>
              </div>
              <div>
                <dt>
                  <IconChat size={16} />
                  Threads
                </dt>
                <dd>{threads.length}</dd>
              </div>
              <div>
                <dt>
                  <IconPause size={16} />
                  Waiting for a reply
                </dt>
                <dd>
                  {
                    Object.values(account.workflow_runs).filter(
                      (row) => row.status === 'waiting' && row.wait?.kind === 'reply',
                    ).length
                  }
                </dd>
              </div>
            </dl>
          }
          id="inbox-title"
          intro={<>Practice both sides of a conversation without sending real messages.</>}
        >
          Inbox
        </PageHeader>
      </div>

      {refusal && (
        <Surface tone="snow" padding="md" className={styles.refusal} role="alert">
          <p className={styles.refusalTitle}>Bloomdeck refused that.</p>
          <p className={styles.refusalBody}>{refusal.message}</p>
          <div className={styles.actions}>
            <Button size="sm" variant="ghost" onClick={dismissRefusal}>
              Dismiss
            </Button>
          </div>
        </Surface>
      )}

      <div className={styles.workspace} data-thread={selected ? 'open' : 'closed'}>
        <div className={styles.listPane}>
          <Field label="Start a thread with" id="inbox-contact">
            <Select
              value={selected?.id ?? ''}
              onChange={(event) =>
                setParams(
                  event.target.value
                    ? { scenario: scenario.id, contact: event.target.value }
                    : { scenario: scenario.id },
                  { replace: true },
                )
              }
            >
              <option value="">Choose a contact</option>
              {contacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {fullName(contact)}
                </option>
              ))}
            </Select>
          </Field>
          {threads.length === 0 ? (
            <ul className={styles.threads} aria-label="Contacts">
              {contacts.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className={styles.threadRow}
                    aria-pressed={selectedId === c.id}
                    onClick={() =>
                      setParams({ scenario: scenario.id, contact: c.id }, { replace: true })
                    }
                  >
                    <span className={styles.threadName}>
                      <Avatar name={fullName(c)} />
                      {fullName(c)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <ul className={styles.threads} aria-label="Conversations">
              {threads.map(({ thread: row, contact }) => {
                const last = row.messages.at(-1);
                return (
                  <li key={row.id}>
                    <button
                      type="button"
                      className={styles.threadRow}
                      aria-pressed={selected?.id === row.contact_id}
                      onClick={() =>
                        setParams(
                          { scenario: scenario.id, contact: row.contact_id },
                          { replace: true },
                        )
                      }
                      data-thread={row.contact_id}
                    >
                      <span className={styles.threadName}>
                        {contact && <Avatar name={fullName(contact)} />}
                        {contact ? fullName(contact) : row.contact_id}
                      </span>
                      <span className={styles.threadMeta}>
                        {last && (
                          <Meta
                            items={[
                              { kind: 'text', label: channelWord(last.channel) },
                              { kind: 'text', label: simulatorTime(last.at, timezone) },
                            ]}
                          />
                        )}
                      </span>
                      {last && <span className={styles.threadPreview}>{last.body}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {!selected && (
          <div className={styles.threadPane}>
            <EmptyState>
              <p>
                {threads.length
                  ? 'Choose a thread to see its messages.'
                  : 'No messages yet. Choose a contact or run a test in the '}{' '}
                {!threads.length && (
                  <Link to={`/workflow?scenario=${scenario.id}`} className={styles.link}>
                    Workflow Lab
                  </Link>
                )}
              </p>
            </EmptyState>
          </div>
        )}
        {selected && (
          <div className={styles.threadPane} data-testid="thread">
            <h2 className={styles.threadTitle}>
              <Meta
                style={{ fontSize: 'inherit', color: 'inherit' }}
                items={[
                  {
                    kind: 'text',
                    label: (
                      <>
                        <Avatar name={fullName(selected)} />
                        {fullName(selected)}
                      </>
                    ),
                  },
                  ...(selected.dnd ? [{ kind: 'badge' as const, label: 'Do not disturb' }] : []),
                ]}
              />
            </h2>
            <ol className={styles.messages} aria-label={`Messages with ${fullName(selected)}`}>
              {(thread?.messages ?? []).map((message) => (
                <li
                  key={message.id}
                  className={styles.message}
                  data-direction={message.direction}
                  data-channel={message.channel}
                >
                  <span className={styles.bubble}>
                    {message.channel === 'sms' ? (
                      <IconChat size={16} />
                    ) : (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        aria-hidden="true"
                        fill="none"
                        stroke="currentColor"
                      >
                        <rect x="1" y="3" width="14" height="10" rx="2" />
                        <path d="m2 4 6 5 6-5" />
                      </svg>
                    )}
                    {message.subject && <span className={styles.subject}>{message.subject}</span>}
                    {message.body}
                  </span>
                  <Meta
                    className={styles.meta}
                    items={[
                      ...(message.direction === 'inbound'
                        ? [{ kind: 'text' as const, label: fullName(selected) }]
                        : []),
                      { kind: 'text', label: channelWord(message.channel) },
                      { kind: 'text', label: simulatorTime(message.at, timezone) },
                      ...(message.workflow_id
                        ? [
                            {
                              kind: 'text' as const,
                              label: `sent by ${account.workflows[message.workflow_id]?.name ?? message.workflow_id}${message.node_id ? ` (${featureName(account.workflows[message.workflow_id]?.nodes.find((node) => node.id === message.node_id)?.ghl_feature_id)})` : ''}`,
                            },
                          ]
                        : message.direction === 'outbound'
                          ? [{ kind: 'text' as const, label: 'sent by staff' }]
                          : []),
                    ]}
                  />
                </li>
              ))}
              {(thread?.messages ?? []).length === 0 && (
                <li className={styles.muted}>Nothing yet. Write the first message below.</li>
              )}
            </ol>
            <form
              className={styles.composer}
              onSubmit={(event) => {
                event.preventDefault();
                void send();
              }}
            >
              <div className={styles.composerRow}>
                <Field label="Writing as" id="inbox-as">
                  <Select
                    value={asStaff ? 'staff' : 'contact'}
                    onChange={(event) => setAsStaff(event.target.value === 'staff')}
                  >
                    <option value="contact">{fullName(selected)} (a reply)</option>
                    <option value="staff">Staff (an outbound message)</option>
                  </Select>
                </Field>
                <Field label="Channel" id="inbox-channel">
                  <Select
                    value={channel}
                    onChange={(event) => setChannel(event.target.value as 'sms' | 'email')}
                  >
                    <option value="sms">Text</option>
                    <option value="email">Email</option>
                  </Select>
                </Field>
              </div>
              <Field label="Message" id="inbox-body">
                <Textarea rows={2} value={body} onChange={(event) => setBody(event.target.value)} />
              </Field>
              {asStaff && skipped?.contactId === selected.id && skipped.channel === channel && (
                <p role="status" className={styles.muted}>
                  Message skipped. {skipped.reason} Your draft is still here.
                </p>
              )}
              <div className={styles.actions}>
                <Button
                  type="submit"
                  size="sm"
                  disabled={busy || !body.trim()}
                  data-testid="send-message"
                >
                  {asStaff ? 'Send' : `Reply as ${selected.first_name}`}
                </Button>
              </div>
            </form>
          </div>
        )}
        <aside className={styles.person}>
          <h2>Contact details</h2>
          {selected ? (
            <>
              <Avatar name={fullName(selected)} />
              <strong>{fullName(selected)}</strong>
              <span>{selected.email || 'No email'}</span>
              <span>{selected.phone || 'No phone'}</span>
              <span>{selected.tags.join(', ')}</span>
            </>
          ) : (
            <span>Choose a contact to see their details.</span>
          )}
        </aside>
      </div>
    </Stack>
  );
}
