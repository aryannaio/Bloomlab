import { displayTime as savedAt } from '../app/displayTime';
import { ResetAction } from '../simulator/ResetAction';
import { IconClock } from '@bloomlab/design-system';
import type { ReactNode } from 'react';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { useSearchParams } from 'react-router';
import { NATIVE_LABELS } from '../content/featureNames';

import {
  Button,
  ContactRow,
  Field,
  Input,
  Select,
  Sheet,
  Stack,
  Surface,
  PageHeader,
  Tabs,
  IconClients,
  IconFunnel,
  IconSandbox,
  IconBriefcase,
  IconRecords,
  IconFlag,
} from '@bloomlab/design-system';

import { ContactDetail } from './ContactDetail';
import { CrmSetup } from './CrmSetup';
import { AdvancedCrm } from './AdvancedCrm';
import { PipelineBoard } from './PipelineBoard';
import { createContact } from './commands';
import styles from './crm.module.css';
import { useCrmRun } from './useCrmRun';
import { fullName, ownerName, simulatorTime } from './words';

/**
 * The CRM Lab (CRM-001, CRM-003, CRM-004).
 *
 * One simulated GoHighLevel account, worked in for real: find a contact, change what it holds,
 * decide tag or field, assign it, create and move a deal, leave a note, owe somebody a task, and
 * read the history that came out of doing all that. Every change is a simulator event through the
 * command layer — there is no CRM store, and nothing here mutates the account.
 *
 * Three areas rather than one long page, because a CRM is three jobs: working the contacts,
 * working the pipeline, and deciding the structure both sit on. The area and the selected record
 * live in the URL, so a reload comes back to what the learner was looking at.
 *
 * Nothing here is holographic. The interface is quiet so a dense tool stays readable for an hour.
 */

const NARROW = '(max-width: 1023px)';

function subscribeNarrow(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {};
  const query = window.matchMedia(NARROW);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const isNarrow = () => typeof window.matchMedia === 'function' && window.matchMedia(NARROW).matches;

/** The device wall time a run was last saved at — sync metadata, labelled as such, never simulator time. */

type Area = 'contacts' | 'pipeline' | 'setup' | 'companies' | 'objects' | 'lists';
const AREAS: { id: Area; label: string }[] = [
  { id: 'contacts', label: NATIVE_LABELS.contacts },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'setup', label: 'Setup' },
  { id: 'companies', label: NATIVE_LABELS.companies },
  { id: 'objects', label: NATIVE_LABELS.objects },
  { id: 'lists', label: NATIVE_LABELS.lists },
];

const areaIcons: Record<string, ReactNode> = {
  contacts: <IconClients size={16} />,
  pipeline: <IconFunnel size={16} />,
  setup: <IconSandbox size={16} />,
  companies: <IconBriefcase size={16} />,
  objects: <IconRecords size={16} />,
  lists: <IconFlag size={16} />,
};
export default function CrmLab() {
  const {
    run,
    scenario,
    runs,
    loading,
    refusal,
    problem,
    apply,
    reset,
    switchRun,
    dismissRefusal,
  } = useCrmRun();
  const [params, setParams] = useSearchParams();
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrow, () => false);

  const area: Area = AREAS.some((entry) => entry.id === params.get('area'))
    ? (params.get('area') as Area)
    : 'contacts';
  const selectedId = params.get('record');
  const setArea = (next: Area) => setParams({ area: next }, { replace: true });
  const setSelected = (id: string | null) =>
    setParams(id ? { area, record: id } : { area }, { replace: true });

  if (loading || !run || !scenario) {
    return (
      <Stack as="section" gap={3} className={styles.screen} aria-labelledby="crm-title">
        <PageHeader id="crm-title" intro={<>{problem ?? 'Opening the training account…'}</>}>
          CRM
        </PageHeader>
      </Stack>
    );
  }

  const account = run.state.account;
  const pipelines = Object.values(account.pipelines);
  const pipeline = pipelines[0] ?? null;

  return (
    <Stack as="section" gap={4} className={styles.screen} aria-labelledby="crm-title">
      <div className={styles.header}>
        <PageHeader
          actions={
            <ResetAction
              lab="crm"
              onReset={() => {
                void reset();
              }}
            />
          }
          facts={
            <dl className={styles.facts}>
              <div>
                <dt>
                  <IconClock size={16} />
                  Account time
                </dt>
                <dd className={styles.factValue} style={{ display: 'inline' }}>
                  {simulatorTime(run.state.clock.now, run.state.clock.timezone)}
                </dd>
              </div>
              <div>
                <dt>
                  <IconClients size={16} />
                  Contacts
                </dt>
                <dd className={styles.factValue} style={{ display: 'inline' }}>
                  {Object.keys(account.contacts).length}
                </dd>
              </div>
              <div>
                <dt>
                  <IconRecords size={16} />
                  Open deals
                </dt>
                <dd className={styles.factValue} style={{ display: 'inline' }}>
                  {
                    Object.values(account.opportunities).filter((row) => row.status === 'open')
                      .length
                  }
                </dd>
              </div>
            </dl>
          }
          id="crm-title"
          intro={<>Contact and pipeline changes carry over to the other labs.</>}
        >
          CRM
        </PageHeader>
      </div>

      {runs.length > 1 && (
        <div className={styles.accountChoice} role="status">
          <p className={styles.muted}>
            This scenario has {runs.length} saved accounts, probably started on different devices.
            Each keeps its own history; switching changes none of them.
          </p>
          <Field label="Working in" id="crm-run-choice">
            <Select
              value={run.state.run_id}
              onChange={(event) => void switchRun(event.target.value)}
            >
              {runs.map((row, index) => (
                <option key={row.run_id} value={row.run_id}>
                  Account {runs.length - index}
                  {index === 0 ? ' (saved most recently)' : ''}; last saved{' '}
                  {savedAt(row.updated_at)}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      )}

      <nav aria-label="CRM areas">
        <Tabs>
          {AREAS.map((entry) => (
            <button
              key={entry.id}
              type="button"

              aria-current={area === entry.id ? 'page' : undefined}
              onClick={() => setArea(entry.id)}
            >
              {areaIcons[entry.id]}
              {entry.label}
            </button>
          ))}
        </Tabs>
      </nav>

      {refusal && (
        <Surface tone="snow" padding="md" className={styles.refusal} role="alert">
          <p className={styles.refusalTitle}>Bloomdeck refused that change.</p>
          <p className={styles.refusalBody}>{refusal.message}</p>
          <div className={styles.actions}>
            <Button size="sm" variant="ghost" onClick={dismissRefusal}>
              Dismiss
            </Button>
          </div>
        </Surface>
      )}
      {problem && (
        <Surface tone="snow" padding="md" className={styles.refusal} role="alert">
          <p className={styles.refusalTitle}>That could not be saved.</p>
          <p className={styles.refusalBody}>{problem}</p>
        </Surface>
      )}

      {area === 'contacts' && (
        <ContactsArea run={run} selectedId={selectedId} onSelect={setSelected} apply={apply} />
      )}
      {area === 'pipeline' &&
        (pipeline ? (
          <PipelineBoard
            run={run}
            pipeline={pipeline}
            selectedId={selectedId}
            onSelect={setSelected}
            narrow={narrow}
            apply={apply}
          />
        ) : (
          <p className={styles.empty}>No pipelines yet. Setup is where they are created.</p>
        ))}
      {area === 'setup' && <CrmSetup run={run} apply={apply} />}
      {(area === 'companies' || area === 'objects' || area === 'lists') && (
        <AdvancedCrm key={area} run={run} apply={apply} area={area} />
      )}
    </Stack>
  );
}

function ContactsArea({
  run,
  selectedId,
  onSelect,
  apply,
}: {
  run: ReturnType<typeof useCrmRun>['run'] & object;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  apply: ReturnType<typeof useCrmRun>['apply'];
}) {
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const account = run.state.account;

  // Filtering reads; it never writes. The list is derived from the run on every render.
  const contacts = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return Object.values(account.contacts)
      .filter((contact) => {
        if (!needle) return true;
        return [fullName(contact), contact.email, contact.phone, ...contact.tags]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(needle));
      })
      .sort((a, b) => fullName(a).localeCompare(fullName(b)));
  }, [account.contacts, query]);

  const selected = selectedId ? (account.contacts[selectedId] ?? null) : null;
  const detail = selected ? <ContactDetail run={run} contact={selected} apply={apply} /> : null;

  return (
    <div className={styles.workspace} data-detail={selected ? 'open' : 'closed'}>
      <div className={styles.listPane}>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Field label="Search contacts">
              <Input
                type="search"
                placeholder="Name, email, phone or tag."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </Field>
          </div>
          <div className={styles.toolbarAction}>
            <Button variant="primary" onClick={() => setCreating(true)}>
              New contact
            </Button>
          </div>
        </div>

        <p className={styles.count}>
          {contacts.length} of {Object.keys(account.contacts).length} contacts
        </p>
        <div className={styles.contactTable}>
          <div className={styles.tableHead} role="group" aria-label="Contact columns">
            <span>Name</span>
            <span>Reach</span>
            <span>Tags</span>
            <span>Owner</span>
            <span>Status</span>
          </div>
          <ul className={styles.rows}>
            {contacts.map((contact) => (
              <li key={contact.id}>
                <ContactRow
                  name={fullName(contact)}
                  hasPhone={Boolean(contact.phone)}
                  hasEmail={Boolean(contact.email)}
                  tags={contact.tags}
                  owner={ownerName(account, contact.owner_id)}
                  lastActivity={contact.dnd ? 'Do not disturb' : undefined}
                  activityLabel="Status"
                  selected={contact.id === selectedId}
                  data-contact={contact.id}
                  onClick={() => onSelect(contact.id === selectedId ? null : contact.id)}
                />
              </li>
            ))}
          </ul>
        </div>
        {contacts.length === 0 && <p className={styles.empty}>No contact matches that.</p>}
      </div>

      <Sheet
        open={!!selected}
        className={styles.drawer}
        onClose={() => onSelect(null)}
        title={selected ? fullName(selected) : 'Contact'}
        side="end"
      >
        {detail}
      </Sheet>
      <Sheet
        open={creating}
        className={styles.drawer}
        onClose={() => setCreating(false)}
        title="New contact"
        side="end"
        footer={
          <div className={styles.actions}>
            <Button variant="ghost" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-contact" variant="primary">
              Create contact
            </Button>
          </div>
        }
      >
        {creating && <NewContactForm run={run} apply={apply} onDone={() => setCreating(false)} />}
      </Sheet>
    </div>
  );
}

function NewContactForm({
  run,
  apply,
  onDone,
}: {
  run: ReturnType<typeof useCrmRun>['run'] & object;
  apply: ReturnType<typeof useCrmRun>['apply'];
  onDone: () => void;
}) {
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [owner, setOwner] = useState('');

  return (
    <form
      id="create-contact"
      className={styles.newContact}
      onSubmit={(event) => {
        event.preventDefault();
        if (!first.trim()) return;
        void apply((r) =>
          createContact(r, {
            first_name: first.trim(),
            last_name: last.trim() || null,
            email: email.trim() || null,
            phone: phone.trim() || null,
            owner_id: owner || null,
          }),
        ).then((ok) => {
          if (ok) onDone();
        });
      }}
    >
      <Field label="First name" required>
        <Input value={first} onChange={(event) => setFirst(event.target.value)} />
      </Field>
      <Field label="Last name">
        <Input value={last} onChange={(event) => setLast(event.target.value)} />
      </Field>
      <Field label="Email">
        <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
      </Field>
      <Field label="Phone">
        <Input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
      </Field>
      <Field label="Owner">
        <Select value={owner} onChange={(event) => setOwner(event.target.value)}>
          <option value="">Unassigned</option>
          {Object.values(run.state.account.users).map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </Select>
      </Field>
    </form>
  );
}
