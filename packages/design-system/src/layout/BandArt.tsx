import { type AreaIcon } from './Visuals';

/** A little paper diorama. The front object changes with the destination. */
function Subject({ area, icon: Icon }: { area: string; icon: AreaIcon }) {
  switch (area) {
    case 'payments':
    case 'reporting':
      return (
        <g>
          {[21, 33, 47].map((h, i) => (
            <rect
              key={h}
              x={68 + 18 * i}
              y={73 - h}
              width="13"
              height={h}
              rx="3"
              fill={i === 2 ? 'var(--bl-area-strong)' : 'white'}
            />
          ))}
          <path d="m63 42 17-13 10 2 16-18m-9 1 9-1 1 9" />
          <circle cx="125" cy="57" r="17" fill="#ffdb66" />
          <path d="M129 51c-8-4-12 4-4 6s3 10-5 6m5-15v18" />
        </g>
      );
    case 'calendar':
    case 'campaign':
    case 'career':
      return (
        <g transform="rotate(-7 93 46)">
          <rect x="57" y="19" width="68" height="54" rx="8" fill="white" />
          <path d="M57 35h68M72 13v12m38-12v12" strokeWidth="3" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={69 + (i % 3) * 16}
              y={43 + Math.floor(i / 3) * 13}
              width="8"
              height="6"
              rx="2"
              stroke="none"
              fill="var(--bl-area-strong)"
            />
          ))}
          <circle cx="126" cy="61" r="16" fill="#ffdb66" />
          <path d="m118 61 6 6 10-11" strokeWidth="3" />
        </g>
      );
    case 'crm':
    case 'clients':
    case 'conversations':
      return (
        <g>
          <g transform="rotate(-9 86 44)">
            <rect x="46" y="24" width="78" height="47" rx="7" fill="white" />
            <circle cx="67" cy="40" r="7" fill="var(--bl-area-soft)" />
            <path d="M55 59q12-18 24 0Zm32-17h23M87 52h15" />
          </g>
          <path
            d="M108 13h31q7 0 7 7v15q0 6-7 6h-16l-11 9v-9h-4q-7 0-7-7V20q0-7 7-7Z"
            fill="#ffdc73"
          />
          <path d="M112 27h1m10 0h1m10 0h1" strokeWidth="4" />
        </g>
      );
    case 'workflow':
    case 'skills':
    case 'playground':
    case 'funnel':
      return (
        <g>
          <path d="M49 48h29V22h41m-41 26v17h41" />
          <rect x="30" y="31" width="38" height="34" rx="8" fill="white" />
          <path d="m50 37-9 13h8l-1 9 9-13h-8Z" fill="#ffdb66" />
          <rect x="107" y="9" width="32" height="26" rx="6" fill="white" />
          <rect x="107" y="52" width="32" height="26" rx="6" fill="var(--bl-area-strong)" />
          <path d="m117 21 5 6 8-10" />
          <circle cx="78" cy="48" r="4" fill="white" />
        </g>
      );
    default:
      return (
        <g transform="rotate(8 92 44)">
          <rect x="52" y="19" width="70" height="56" rx="8" fill="var(--bl-area-strong)" />
          <rect x="62" y="12" width="70" height="56" rx="8" fill="white" />
          <Icon x="80" y="23" width="34" height="34" strokeWidth={1.6} />
        </g>
      );
  }
}
export function BandArt(props: { area: string; icon: AreaIcon }) {
  return (
    <svg
      viewBox="0 0 184 90"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="94" cy="76" rx="64" ry="5" fill="currentColor" stroke="none" opacity=".11" />
      <path
        d="M4 65q1-35 20-20t-2 13q-11-8 26-35M134 54q35-22 46 5"
        strokeDasharray="3 5"
        opacity=".6"
      />
      <path d="M31 9v14m-7-7h14m118 15v12m-6-6h12" />
      <circle cx="158" cy="61" r="4" fill="white" />
      <circle cx="48" cy="13" r="3" fill="#ffdb66" />
      <Subject {...props} />
    </svg>
  );
}
