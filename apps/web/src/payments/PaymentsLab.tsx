import paymentStyles from './payments.module.css';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link } from 'react-router';
import { paymentsCatalog } from '@bloomlab/simulator-core';
import {
  Input,
  Meta,
  Button,
  Stack,
  Field,
  Select,
  EmptyState,
  PageHeader,
  Tabs,
  IconRecords,
  IconInfo,
  IconReceipt,
  IconFunnel,
  IconClock,
  IconBriefcase,
} from '@bloomlab/design-system';
import { simulatorTime } from '../crm/words';
import { useCrmRun, CRM_SCENARIO_ID } from '../crm/useCrmRun';
import { Entry, Choice, SaveForm } from '../crm/AdvancedCrm';
import { runCommand } from '../crm/commands';
import { recordKey } from '../crm/recordKey';
import styles from '../crm/crm.module.css';

const text = (d: FormData, key: string) => String(d.get(key) ?? '').trim();
const dollars = (cents: number) => `$${(cents / 100).toFixed(2)} USD`;

const areaIcons: Record<string, ReactNode> = {
  catalog: <IconRecords size={16} />,
  offers: <IconReceipt size={16} />,
  checkout: <IconFunnel size={16} />,
  history: <IconClock size={16} />,
};
export default function PaymentsLab() {
  const { run, loading, problem, refusal, apply, dismissRefusal } = useCrmRun();
  const [area, setArea] = useState('catalog');
  const [product, setProduct] = useState('');
  const [link, setLink] = useState('');
  const [source, setSource] = useState('payment_link');
  if (loading || !run)
    return (
      <Stack gap={3}>
        <PageHeader>Payments Lab</PageHeader>
        <p role={problem ? 'alert' : 'status'}>
          {problem ?? 'Opening the shared training account…'}
        </p>
      </Stack>
    );
  const account = run.state.account;
  const catalog = paymentsCatalog(account);
  const contacts = Object.values(account.contacts).map((c) => ({
    id: c.id,
    name: `${c.first_name} ${c.last_name ?? ''}`.trim(),
  }));
  const prices = Object.values(catalog.prices).map((p) => ({
    id: p.id,
    name: `${p.name} (${dollars(p.cents)}, ${p.interval.replace('_', ' ')})`,
  }));
  const events = run.state.log
    .filter((e) =>
      [
        'PAYMENT_RECEIVED',
        'PAYMENT_FAILED',
        'REFUND_ISSUED',
        'WORKFLOW_ENROLLED',
        'SUBSCRIPTION_CANCELLED',
      ].includes(e.type),
    )
    .slice(-30);
  return (
    <Stack gap={4} className={styles.screen}>
      <header className={styles.header}>
        <PageHeader
          intro="Test payments without charging a real card."
          facts={
            <>
              <span>
                <IconBriefcase size={16} />
                {account.account.name.replace(' — ', ', ')}
              </span>
              <span>
                <IconClock size={16} />
                Simulated time {simulatorTime(run.state.clock.now, run.state.clock.timezone)}
              </span>
            </>
          }
        >
          Payments Lab
        </PageHeader>
        <p>
          <Meta
            items={[
              {
                kind: 'text',
                label: <Link to="/crm">Open this account in CRM</Link>,
              },
              {
                kind: 'text',
                label: <Link to={`/workflow?scenario=${CRM_SCENARIO_ID}`}>Workflow Lab</Link>,
              },
              {
                kind: 'text',
                label: <Link to={`/calendar?scenario=${CRM_SCENARIO_ID}`}>Calendar Lab</Link>,
              },
              {
                kind: 'text',
                label: <Link to={`/reporting?scenario=${CRM_SCENARIO_ID}`}>Reporting</Link>,
              },
            ]}
          />
        </p>
      </header>
      <div className={paymentStyles.paymentPath} aria-label="Payment steps">
        {[
          {
            label: 'Product',
            icon: <IconRecords />,
            done: !!Object.keys(account.products).length,
            tab: 'catalog',
          },
          { label: 'Price', icon: <IconReceipt />, done: !!prices.length, tab: 'catalog' },
          {
            label: 'Link or invoice',
            icon: <IconFunnel />,
            done: !!(Object.keys(catalog.links).length || Object.keys(catalog.invoices).length),
            tab: 'offers',
          },
          {
            label: 'Payment',
            icon: <IconReceipt />,
            done: Object.values(account.payments).some(
              (p) => p.status === 'received' || p.status === 'refunded',
            ),
            tab: 'history',
          },
        ].map((step) => (
          <button
            key={step.label}
            type="button"
            data-done={step.done}
            onClick={() => setArea(step.tab === 'history' && !step.done ? 'checkout' : step.tab)}
          >
            <span>{step.icon}</span>
            {step.label}
            {step.done && <small>✓ Done</small>}
          </button>
        ))}
      </div>
      <nav aria-label="Payments areas">
        <Tabs>
          {[
            { id: 'catalog', label: 'Products & prices' },
            { id: 'offers', label: 'Links & invoices' },
            { id: 'checkout', label: 'Payment attempts' },
            { id: 'history', label: 'Ledger & subscriptions' },
          ].map((a) => (
            <button
              key={a.id}
              type="button"

              aria-current={area === a.id ? 'page' : undefined}
              onClick={() => setArea(a.id)}
            >
              {areaIcons[a.id]}
              {a.label}
            </button>
          ))}
        </Tabs>
      </nav>
      {refusal && (
        <section role="alert">
          <p>Bloomdeck refused that change: {refusal.message}</p>
          <Button variant="ghost" onClick={dismissRefusal}>
            Dismiss
          </Button>
        </section>
      )}
      {problem && <p role="alert">That could not be saved: {problem}</p>}
      <div className={styles.advanced}>
        {area === 'catalog' && (
          <>
            <h2>Products & prices</h2>
            <p>
              You can’t edit a saved price. Create a new one to change the amount or billing
              interval.
            </p>
            <div className={styles.split}>
              <div className={styles.collection}>
                {Object.keys(account.products).length > 0 && (
                  <ul>
                    {Object.values(account.products).map((p) => (
                      <li key={p.id}>
                        <IconRecords size={18} />
                        <strong>{p.name}</strong>
                        <Button variant="ghost" size="sm" onClick={() => setProduct(p.id)}>
                          Edit
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                {prices.length > 0 && (
                  <ul>
                    {Object.values(catalog.prices).map((p) => (
                      <li key={p.id}>
                        <Meta
                          items={[
                            { kind: 'text', label: p.name },
                            { kind: 'text', label: dollars(p.cents) },
                            { kind: 'text', label: p.interval.replace('_', ' ') },
                            { kind: 'text', label: account.products[p.product_id]?.name },
                          ]}
                        />
                      </li>
                    ))}
                  </ul>
                )}
                {!prices.length && (
                  <EmptyState>
                    No Lab prices yet. Create a product, then add its first price.
                  </EmptyState>
                )}
              </div>
              <div className={styles.pairedForms}>
                <SaveForm
                  key={product}
                  used={account.products}
                  editing={product}
                  onCancel={() => setProduct('')}
                  title="Save product"
                  type="PRODUCT_SAVED"
                  apply={apply}
                  payload={(d) => ({ id: text(d, 'id'), name: text(d, 'name') })}
                >
                  <Entry value={account.products[product]?.name} label="Product name" name="name" />
                </SaveForm>
                <SaveForm
                  used={catalog.prices}
                  title="Create price"
                  type="PRICE_CREATED"
                  apply={apply}
                  payload={(d) => ({
                    id: text(d, 'id'),
                    name: text(d, 'name'),
                    product_id: text(d, 'product'),
                    cents: Math.round(Number(text(d, 'amount')) * 100),
                    interval: text(d, 'interval'),
                  })}
                >
                  <Entry label="Price name" name="name" />
                  <Choice
                    label="Product"
                    name="product"
                    options={Object.values(account.products)}
                  />
                  <Field label="Amount (USD)">
                    <Input
                      className={paymentStyles.money}
                      name="amount"
                      type="number"
                      placeholder="25.00"
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </Field>
                  <Choice
                    value="one_time"
                    label="Billing interval"
                    name="interval"
                    options={[
                      { id: 'one_time', name: 'One-time' },
                      { id: 'month', name: 'Monthly subscription' },
                      { id: 'year', name: 'Yearly subscription' },
                    ]}
                  />
                </SaveForm>
              </div>
            </div>
          </>
        )}
        {area === 'offers' && (
          <>
            <h2>Links & invoices</h2>
            <p>
              Choose a payment link for anyone or an invoice for one customer. These are local
              training offers, not public checkout URLs or sent invoices.
            </p>
            <div className={styles.split}>
              <div className={styles.collection}>
                {Object.keys(catalog.links).length > 0 && (
                  <ul>
                    {Object.values(catalog.links).map((l) => (
                      <li key={l.id}>
                        <Meta
                          items={[
                            { kind: 'text', label: l.name },
                            {
                              kind: 'text',
                              label: (
                                <Button variant="ghost" size="sm" onClick={() => setLink(l.id)}>
                                  Edit
                                </Button>
                              ),
                            },
                            { kind: 'text', label: l.active ? 'active' : 'inactive' },
                            { kind: 'text', label: catalog.prices[l.price_id]?.name },
                          ]}
                        />
                      </li>
                    ))}
                  </ul>
                )}
                {Object.keys(catalog.invoices).length > 0 && (
                  <ul>
                    {Object.values(catalog.invoices).map((i) => (
                      <li key={i.id}>
                        <Meta
                          items={[
                            { kind: 'text', label: i.id },
                            {
                              kind: 'text',
                              label: contacts.find((c) => c.id === i.contact_id)?.name,
                            },
                            { kind: 'text', label: dollars(i.cents) },
                            { kind: 'text', label: i.status },
                          ]}
                        />
                      </li>
                    ))}
                  </ul>
                )}
                {!Object.keys(catalog.links).length && !Object.keys(catalog.invoices).length && (
                  <EmptyState>No payment links or invoices yet.</EmptyState>
                )}
              </div>
              <div className={styles.pairedForms}>
                <SaveForm
                  used={catalog.links}
                  key={link}
                  editing={link}
                  onCancel={() => setLink('')}
                  title="Save payment link"
                  type="PAYMENT_LINK_SAVED"
                  apply={apply}
                  payload={(d) => ({
                    id: text(d, 'id'),
                    name: text(d, 'name'),
                    price_id: text(d, 'price'),
                    active: text(d, 'active') === 'true',
                  })}
                >
                  <Entry value={catalog.links[link]?.name} label="Link name" name="name" />
                  <Choice
                    value={catalog.links[link]?.price_id}
                    label="Price"
                    name="price"
                    options={prices}
                  />
                  <Choice
                    value={String(catalog.links[link]?.active ?? true)}
                    label="Link status"
                    name="active"
                    options={[
                      { id: 'true', name: 'Active' },
                      { id: 'false', name: 'Inactive' },
                    ]}
                  />
                </SaveForm>
                <SaveForm
                  used={catalog.invoices}
                  title="Create invoice"
                  type="INVOICE_CREATED"
                  apply={apply}
                  payload={(d) => ({
                    id: text(d, 'id'),
                    contact_id: text(d, 'contact'),
                    price_id: text(d, 'price'),
                  })}
                >
                  <Choice label="Customer" name="contact" options={contacts} />
                  <Choice
                    label="One-time price"
                    name="price"
                    options={prices.filter((p) => catalog.prices[p.id]?.interval === 'one_time')}
                  />
                </SaveForm>
              </div>
            </div>
          </>
        )}
        {area === 'checkout' && (
          <>
            <h2>Payment attempts</h2>
            <p>
              Choose an offer and test a payment. A failed attempt adds no revenue. Record each
              retry or renewal separately.
            </p>
            <Field label="Payment source">
              <Select value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="payment_link">Payment link</option>
                <option value="invoice">Invoice</option>
                <option value="subscription">Subscription retry / renewal</option>
              </Select>
            </Field>
            <SaveForm
              key={source}
              used={account.payments}
              title="Record test payment"
              type="PAYMENT_CHECKOUT"
              apply={apply}
              payload={(d) => ({
                id: text(d, 'id'),
                source,
                target_id: text(d, 'target'),
                contact_id: text(d, 'contact'),
                subscription_id:
                  text(d, 'subscription') ||
                  recordKey('subscription-' + text(d, 'id'), catalog.subscriptions),
                outcome: text(d, 'outcome'),
                reason: text(d, 'reason'),
              })}
            >
              <Choice
                label="Offer or subscription"
                name="target"
                options={
                  source === 'payment_link'
                    ? Object.values(catalog.links)
                    : source === 'invoice'
                      ? Object.values(catalog.invoices).map((i) => ({
                          id: i.id,
                          name: `${i.id} (${i.status})`,
                        }))
                      : Object.values(catalog.subscriptions).map((s) => ({
                          id: s.id,
                          name: `${s.id} (${s.status})`,
                        }))
                }
              />
              {source === 'payment_link' && (
                <>
                  <Choice label="Customer" name="contact" options={contacts} />
                  <details>
                    <summary>Subscription settings</summary>
                    <Field label="Subscription identifier (optional)">
                      <Input name="subscription" placeholder="Generated automatically" />
                    </Field>
                  </details>
                </>
              )}
              <Choice
                label="Test outcome"
                name="outcome"
                options={[
                  { id: 'success', name: 'Success' },
                  { id: 'failed', name: 'Failed' },
                ]}
              />
              <Entry label="Reason if payment fails" name="reason" value="Synthetic decline" />
            </SaveForm>
            <p>
              Payment Received can filter success or failed events. Refund uses its own workflow
              trigger. Configure and publish a workflow in this same account before recording the
              attempt.
            </p>
          </>
        )}
        {area === 'history' && (
          <>
            <h2>Ledger & subscriptions</h2>
            <p>
              Refunds reverse collected revenue; they do not cancel a subscription or reopen a paid
              invoice. Cancellation stops further subscription attempts. No money moves.
            </p>
            <div className={styles.split}>
              <div className={styles.collection}>
                {Object.keys(account.payments).length > 0 && (
                  <ul>
                    {Object.values(account.payments).map((p) => (
                      <li key={p.id}>
                        <Meta
                          items={[
                            { kind: 'text', label: p.id },
                            {
                              kind: 'text',
                              label: contacts.find((c) => c.id === p.contact_id)?.name,
                            },
                            { kind: 'text', label: dollars(Math.round(p.amount * 100)) },
                            { kind: 'text', label: p.status },
                            ...(p.reason ? [{ kind: 'text' as const, label: p.reason }] : []),
                          ]}
                        />
                      </li>
                    ))}
                  </ul>
                )}
                {!Object.keys(account.payments).length && (
                  <EmptyState>No payments recorded yet.</EmptyState>
                )}
                {Object.keys(catalog.subscriptions).length > 0 && (
                  <ul>
                    {Object.values(catalog.subscriptions).map((s) => (
                      <li key={s.id}>
                        <Meta
                          items={[
                            { kind: 'text', label: s.id },
                            { kind: 'text', label: s.price_id },
                            { kind: 'text', label: s.status },
                            { kind: 'text', label: `${s.successful_charges} successful charges` },
                          ]}
                        />
                        <Button
                          variant="ghost"
                          disabled={s.status === 'cancelled'}
                          onClick={() =>
                            void apply((r) =>
                              runCommand(r, {
                                type: 'SUBSCRIPTION_CANCELLED',
                                payload: { id: s.id },
                              }),
                            )
                          }
                        >
                          Cancel {s.id}
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <SaveForm
                title="Record full test refund"
                type="REFUND_ISSUED"
                apply={apply}
                payload={(d) => ({ payment_id: text(d, 'payment'), reason: text(d, 'reason') })}
              >
                <Choice
                  label="Received payment"
                  name="payment"
                  options={Object.values(account.payments)
                    .filter((p) => p.status === 'received')
                    .map((p) => ({
                      id: p.id,
                      name: `${p.id} (${dollars(Math.round(p.amount * 100))})`,
                    }))}
                />
                <Entry label="Refund reason" name="reason" />
              </SaveForm>
            </div>
            <h3>Shared event trail</h3>
            {events.length > 0 ? (
              <ol>
                {events.map((e) => (
                  <li key={e.id}>
                    <Meta
                      items={[
                        {
                          kind: 'text',
                          label: `${e.sequence}: ${e.type.toLowerCase().replaceAll('_', ' ')}`,
                        },
                        { kind: 'text', label: simulatorTime(e.at, run.state.clock.timezone) },
                      ]}
                    />
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyState>Payment and workflow events will appear here.</EmptyState>
            )}
          </>
        )}
        <details className={paymentStyles.limits}>
          <summary>
            <IconInfo size={16} />
            Test limits
          </summary>
          <p>
            Use USD, one item per invoice and full refunds only. This lab skips taxes, prorated
            amounts, coupons, disputes, invoice delivery and automatic renewals. Practice totals
            don’t verify a live payment setup.
          </p>
        </details>
      </div>
    </Stack>
  );
}
