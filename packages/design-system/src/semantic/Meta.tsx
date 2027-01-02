import { displayText } from './displayText';
import { Fragment, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { StatusPill, statusStyle } from './StatusPill';
import { Badge } from '../layout/PageParts';
import { IconArrowRight } from '../icons';
import { cx } from '../utils/cx';
import styles from './Meta.module.css';

export interface MetaItem {
  kind: 'chip' | 'text' | 'badge';
  icon?: ReactNode;
  label: ReactNode;
}
export interface MetaProps extends ComponentPropsWithoutRef<'span'> {
  items: readonly MetaItem[];
  variant?: 'flow';
}

/** Related facts remain distinct without punctuation or a single wrapping sentence. */
export function Meta({ items, variant, className, ...rest }: MetaProps) {
  return (
    <span className={cx(styles.meta, variant === 'flow' && styles.flow, className)} {...rest}>
      {items.map((item, index) => {
        const Item = item.kind === 'text' ? 'span' : Badge;
        return (
          <Fragment key={index}>
            {index > 0 && ' '}
            {variant === 'flow' && index > 0 && (
              <IconArrowRight size={12} className={styles.arrow} />
            )}
            {item.kind === 'badge' &&
            typeof item.label === 'string' &&
            !item.icon &&
            statusStyle(item.label) !== 'slate' ? (
              <StatusPill label={displayText(item.label)} />
            ) : (
              <Item className={cx(styles.item, item.kind === 'badge' && styles.badge)}>
                {item.icon && (
                  <span className={styles.icon} aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span>{typeof item.label === 'string' ? displayText(item.label) : item.label}</span>
              </Item>
            )}
          </Fragment>
        );
      })}
    </span>
  );
}
