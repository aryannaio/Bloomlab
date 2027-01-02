import {
  IconBolt,
  IconRefresh,
  IconBook,
  IconBriefcase,
  IconCalendar,
  IconCampaign,
  IconChat,
  IconClients,
  IconIncident,
  IconFunnel,
  IconHome,
  IconInfo,
  IconMap,
  IconRecords,
  IconReport,
  IconReceipt,
  IconSandbox,
  IconSearch,
  type IconProps,
  type Palette,
} from '@bloomlab/design-system';

export interface Area {
  to: string;
  label: string;
  icon: (props: IconProps) => React.JSX.Element;
  end?: boolean;
  palette?: Palette;
}

/** Current destinations only. Desktop groups learning, Labs and client work; phones keep
 * Home/Campaign/Skill Map/Workflow plus More regardless of desktop ordering. */
export const AREAS: Area[] = [
  { to: '/', palette: 'lavender', label: 'Home', icon: IconHome, end: true },
  { to: '/campaign', palette: 'lavender', label: 'Campaign', icon: IconCampaign },
  { to: '/career', palette: 'lavender', label: 'Career Studio', icon: IconBriefcase },
  { to: '/skills', palette: 'slate', label: 'Skill Map', icon: IconMap },
  { to: '/search', palette: 'slate', label: 'Search', icon: IconSearch },
  { to: '/workflow', palette: 'yellow', label: 'Workflow', icon: IconBolt },
  { to: '/crm', palette: 'sky', label: 'CRM', icon: IconRecords },
  { to: '/funnel', palette: 'pink', label: 'Funnel', icon: IconFunnel },
  { to: '/calendar', palette: 'teal', label: 'Calendar', icon: IconCalendar },
  { to: '/conversations', palette: 'peach', label: 'Inbox', icon: IconChat },
  { to: '/reporting', palette: 'mint', label: 'Reporting', icon: IconReport },
  { to: '/payments', palette: 'mint', label: 'Payments', icon: IconReceipt },
  { to: '/incident', palette: 'rose', label: 'Incidents', icon: IconIncident },
  { to: '/clients', palette: 'sky', label: 'Clients', icon: IconClients },
  { to: '/portfolio', palette: 'mint', label: 'Portfolio', icon: IconBook },
  { to: '/playground', palette: 'yellow', label: 'Playground', icon: IconSandbox },
];

export function areaForPath(path: string) {
  const segment = path.split('/')[1] ?? '';
  const aliases: Record<string, string> = {
    projects: 'clients',
    'field-ready': 'clients',
    academy: 'campaign',
    exercise: 'campaign',
    call: 'clients',
  };
  const area = Object.hasOwn(aliases, segment) ? aliases[segment] : segment;
  const match = AREAS.find((item) => item.to === '/' + area);
  return {
    area: area ?? '',
    icon: match?.icon ?? (area === 'sync' ? IconRefresh : IconInfo),
    palette: match?.palette ?? 'slate',
  };
}
