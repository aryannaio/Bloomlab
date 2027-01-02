import { Avatar, StageBadge } from '../layout/Visuals';
import type { ComponentPropsWithRef } from 'react';

import { cx } from '../utils/cx';
import { formatCurrency } from './domain';
import styles from './PipelineCard.module.css';

export interface PipelineCardProps extends ComponentPropsWithRef<'button'> {
  contactName: string;
  value: number;
  currency?: string;
  stage: string;
  hideStage?: boolean;
  /** Days in the current stage, simulated time. */
  ageDays: number;
  owner?: string;
  selected?: boolean;
}

/** Opportunity card inside a pipeline stage (spec §55). */
export function PipelineCard({
  contactName,
  value,
  currency = 'USD',
  stage,
  hideStage,
  ageDays,
  owner,
  selected = false,
  className,
  type = 'button',
  ...rest
}: PipelineCardProps) {
  return (
    <button
      type={type}
      className={cx(styles.card, hideStage && styles.inColumn, className)}
      aria-pressed={selected}
      {...rest}
    >
      <span className={styles.top}>
        <span className={styles.name}>
          <Avatar name={contactName} />
          {contactName}
        </span>
        <span className={styles.value}>{formatCurrency(value, currency)}</span>
      </span>
      <span className={styles.meta}>
        {!hideStage && <StageBadge stage={stage} />}
        <span>
          {ageDays} {ageDays === 1 ? 'day' : 'days'} in stage
        </span>
        <span>
          {owner && <Avatar name={owner} />}
          {owner ?? 'Unassigned'}
        </span>
      </span>
    </button>
  );
}
