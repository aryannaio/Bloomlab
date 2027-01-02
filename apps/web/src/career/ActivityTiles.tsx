import {
  IconChat,
  IconClients,
  IconMic,
  IconRecords,
  IconCheck,
  IconClock,
} from '@bloomlab/design-system';
import { measures } from './businessResults';
import styles from './Dashboard.module.css';
const icons = [IconChat, IconClients, IconMic, IconRecords, IconCheck, IconClock];
export function ActivityTiles({ totals }: { totals: readonly number[] }) {
  return (
    <dl className={styles.metrics}>
      {measures.map((label, i) => {
        const Icon = icons[i] ?? IconCheck;
        return (
          <div key={label} data-palette={['sky', 'lavender', 'peach', 'pink', 'teal', 'yellow'][i]}>
            <dt>
              <Icon size={20} />
              {label}
            </dt>
            <dd>{totals[i]?.toLocaleString('en-US')}</dd>
          </div>
        );
      })}
    </dl>
  );
}
