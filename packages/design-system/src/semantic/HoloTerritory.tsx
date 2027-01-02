import type { ComponentPropsWithRef } from 'react';

import {
  IconMap,
  IconBriefcase,
  IconBolt,
  IconRecords,
  IconSearch,
  IconChat,
  IconReceipt,
  IconCheck,
  IconReport,
  IconFlag,
} from '../icons';
import type { Palette, AreaIcon } from '../layout/Visuals';
import { cx } from '../utils/cx';
import { TERRITORY_LABELS, type Territory } from './domain';
import styles from './HoloTerritory.module.css';

export interface HoloTerritoryProps extends ComponentPropsWithRef<'button'> {
  territory: Territory;
  /** One line of what the territory covers. */
  scope: string;
  demonstrated: number;
  total: number;
}

const areas: Record<Territory, [Palette, AreaIcon]> = {
  STRATEGIZE: ['lavender', IconMap],
  BUILD: ['sky', IconBriefcase],
  AUTOMATE: ['yellow', IconBolt],
  ARCHITECT: ['teal', IconRecords],
  DIAGNOSE: ['rose', IconSearch],
  CONNECT: ['peach', IconChat],
  SELL: ['pink', IconReceipt],
  DELIVER: ['mint', IconCheck],
  SCALE: ['apricot', IconReport],
  JUDGMENT: ['slate', IconFlag],
};
export function HoloTerritory({
  territory,
  scope,
  demonstrated,
  total,
  className,
  type = 'button',
  ...rest
}: HoloTerritoryProps) {
  const ratio = total > 0 ? Math.min(1, demonstrated / total) : 0;
  const [palette, Icon] = areas[territory];
  const selected = rest['aria-pressed'] === true || rest['aria-pressed'] === 'true';
  return (
    <button
      type={type}
      className={cx(styles.territory, className)}
      data-territory={territory}
      data-palette={palette}
      {...rest}
    >
      <span className={cx(styles.inner, styles.material)}>
        <span className={styles.head}>
          <span>
            <span className={styles.name}>
              <Icon size={20} />
              {TERRITORY_LABELS[territory]}
            </span>
            <span className={styles.scope}>{scope}</span>
          </span>
          {selected ? <span className={styles.showing}>Showing</span> : null}
        </span>
        <span className={styles.progress}>
          <span className={styles.count}>
            {demonstrated} of {total} {total === 1 ? 'capability' : 'capabilities'} demonstrated
          </span>
          <span className={styles.track} aria-hidden="true">
            <span className={styles.fill} style={{ width: `${ratio * 100}%` }} />
          </span>
        </span>
      </span>
    </button>
  );
}
