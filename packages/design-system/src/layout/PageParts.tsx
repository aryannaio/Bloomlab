import { useContext } from 'react';
import { AreaContext } from './Visuals';
import { BandArt } from './BandArt';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../utils/cx';
import styles from './PageParts.module.css';

type HeaderProps = ComponentPropsWithRef<'h1'> & {
  intro?: ReactNode;
  facts?: ReactNode;
  actions?: ReactNode;
};
export function PageHeader({ children, className, intro, facts, actions, ...props }: HeaderProps) {
  const area = useContext(AreaContext);
  const Icon = area.icon;
  const title = (
    <h1 {...props} className={cx(styles.title, className)}>
      {children}
    </h1>
  );
  return (
    <div className={styles.band} data-page-band="">
      <span className={styles.tile}>
        <Icon size={24} />
      </span>
      <div className={styles.intro}>
        {title}
        {intro && <p>{intro}</p>}
        {facts && <div className={styles.facts}>{facts}</div>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
      <div className={styles.art}>
        <BandArt {...area} />
      </div>
    </div>
  );
}

export function Badge({ className, children, ...props }: ComponentPropsWithRef<'span'>) {
  return (
    <span className={cx(styles.badge, className)} {...props}>
      {children}
    </span>
  );
}

/** Keep the view's existing navigation semantics, selection and keyboard handlers. */
type TabsProps = ComponentPropsWithRef<'div'> & { variant?: 'page' | 'segment' };
export function Tabs({ variant = 'page', className, ...props }: TabsProps) {
  return <div className={cx(styles.tabs, styles[variant], className)} {...props} />;
}

export function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className={styles.empty}>
      <svg width="96" height="72" viewBox="0 0 96 72" fill="none" aria-hidden="true">
        <rect
          x="32"
          y="9"
          width="38"
          height="47"
          rx="6"
          transform="rotate(12 32 9)"
          fill="var(--bl-color-surface-2)"
          stroke="currentColor"
        />
        <path
          d="M22 39V13a4 4 0 0 1 4-4h26l10 10v20M52 9v10h10M31 23h12m-12 7h20"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d="M12 39h22l5 7h18l5-7h22l-4 19a6 6 0 0 1-6 5H22a6 6 0 0 1-6-5z"
          fill="var(--bl-color-surface)"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <div className={styles.message}>
        {children}
        {action}
      </div>
    </div>
  );
}
