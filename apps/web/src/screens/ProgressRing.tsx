import styles from './ProgressRing.module.css';
export function ProgressRing({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const ratio = total ? value / total : 0;
  return (
    <span
      className={styles.ring}
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total || 1}
      aria-valuetext={value + ' of ' + total}
    >
      <svg aria-hidden="true" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="18" opacity=".16" />
        <circle cx="20" cy="20" r="18" pathLength="1" strokeDasharray={ratio + ' 1'} />
      </svg>
      {value}/{total}
    </span>
  );
}
