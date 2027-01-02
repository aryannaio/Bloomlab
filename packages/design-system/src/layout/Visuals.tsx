import { createContext } from 'react';
import { IconBook, type IconProps } from '../icons';
import styles from './PageParts.module.css';

export type Palette =
  'lavender' | 'yellow' | 'sky' | 'pink' | 'teal' | 'peach' | 'mint' | 'rose' | 'slate' | 'apricot';
export type AreaIcon = (props: IconProps) => React.JSX.Element;
export const AreaContext = createContext<{ icon: AreaIcon; area: string }>({
  icon: IconBook,
  area: '',
});
const colors: Palette[] = ['lavender', 'sky', 'teal', 'peach', 'pink', 'yellow', 'mint', 'rose'];

export function colorForName(name: string): Palette {
  let hash = 0;
  for (const c of name.toLowerCase().trim()) hash = (Math.imul(hash, 31) + c.charCodeAt(0)) >>> 0;
  return colors[hash % colors.length] ?? 'slate';
}

export function Avatar({ name }: { name: string }) {
  if (!name.trim() || /^(unassigned|no owner)$/i.test(name)) return null;
  const parts = name.trim().split(/\s+/);
  const initials = [parts[0], parts.length > 1 ? parts.at(-1) : '']
    .map((word) => Array.from(word ?? '')[0])
    .join('')
    .toUpperCase();
  return (
    <span aria-hidden="true" className={styles.avatar} data-palette={colorForName(name)}>
      {initials}
    </span>
  );
}

export function stageColor(stage: string): Palette {
  const key = stage.trim().toLowerCase().replaceAll('_', ' ');
  switch (key) {
    case 'new':
    case 'new lead':
    case 'leads':
    case 'lead':
    case 'prospect':
      return 'lavender';
    case 'problem identified':
    case 'conversation':
    case 'contacted':
    case 'replied':
      return 'sky';
    case 'discovery':
    case 'consult booked':
    case 'booked':
    case 'call booked':
      return 'teal';
    case 'showed':
    case 'consult done':
    case 'call held':
    case 'proposal':
    case 'proposed':
      return 'yellow';
    case 'retainer':
    case 'completed':
    case 'delivery':
    case 'sold':
    case 'won':
    case 'closed won':
      return 'mint';
    case 'closed':
    case 'lost':
    case 'closed lost':
      return 'rose';
    default:
      return 'slate';
  }
}

export function StageBadge({ stage }: { stage: string }) {
  return (
    <span data-palette={stageColor(stage)} className={styles.stage}>
      {stage}
    </span>
  );
}
export function Tag({ name }: { name: string }) {
  return (
    <span title={name} data-palette={colorForName(name)} className={styles.tag}>
      {name}
    </span>
  );
}
