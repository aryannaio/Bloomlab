import { useState } from 'react';
import { IconPlus, Input, IconInfo, StepIcon, ToolPanel, Popover } from '@bloomlab/design-system';
import { actions, type PaletteEntry } from './palette';
import styles from './workflow.module.css';
interface Props {
  afterSelection: boolean;
  onAdd: (entry: PaletteEntry) => void;
  onEnd: () => void;
}
export function StepPalette({ afterSelection, onAdd, onEnd }: Props) {
  const [filter, setFilter] = useState('');
  const query = filter.trim().toLowerCase();
  const groups = ['Messages', 'Contacts & CRM', 'Flow control', 'Other actions', 'In HighLevel'];
  const groupOf = (entry: PaletteEntry) => {
    if (!entry.runnable) return 4;
    if (/send|email|sms|notif|call/i.test(entry.name)) return 0;
    if (/contact|tag|opportunity|assign|field|task/i.test(entry.name)) return 1;
    if (/if|else|wait|go to|branch|delay/i.test(entry.name)) return 2;
    return 3;
  };
  const matches = actions().filter((entry) => entry.name.toLowerCase().includes(query));
  const endMatches = 'end'.includes(query);
  return (
    <ToolPanel title="Add a step" density="high" data-testid="palette">
      <p className={styles.muted}>
        {afterSelection ? 'Placed after the selected step.' : 'Placed at the end.'}
      </p>
      <Input
        standalone
        type="search"
        aria-label="Filter steps"
        placeholder="Filter steps…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      {!matches.length && !endMatches && <p role="status">No matching steps.</p>}
      {groups.map((group, i) => {
        const items = matches.filter((entry) => groupOf(entry) === i);
        const showEnd = i === 2 && endMatches;
        if (!items.length && !showEnd) return null;
        return (
          <section key={group} className={styles.group}>
            <h3>{group}</h3>
            <ul className={styles.paletteList}>
              {items.map((entry) => (
                <li
                  key={entry.id}
                  className={styles.paletteItem}
                  data-palette={entry.id}
                  data-runnable={entry.runnable}
                >
                  <span className={`${styles.paletteName} ${styles.paletteHeading}`}>
                    <StepIcon name={entry.name} />
                    <span>{entry.name}</span>
                    {(entry.approximation || entry.practised) && (
                      <Popover
                        label={`About ${entry.name}`}
                        trigger={(props) => (
                          <button
                            {...props}
                            type="button"
                            className={styles.paletteHelp}
                            aria-label={`About ${entry.name}`}
                          >
                            <IconInfo size={16} />
                          </button>
                        )}
                      >
                        <p>{entry.approximation ?? entry.practised}</p>
                      </Popover>
                    )}
                  </span>
                  {entry.runnable ? (
                    <button
                      aria-label="Add"
                      title={'Add ' + entry.name}
                      aria-description={entry.name}
                      className={styles.addAction}
                      onClick={() => onAdd(entry)}
                    >
                      <IconPlus size={16} />
                    </button>
                  ) : (
                    <span className={styles.practised}>Practised in GHL</span>
                  )}
                </li>
              ))}
              {showEnd && (
                <li className={styles.paletteItem} data-palette="end">
                  <span className={styles.paletteName}>End</span>
                  <button
                    aria-label="Add"
                    title="Add End"
                    aria-description="End"
                    className={styles.addAction}
                    onClick={onEnd}
                  >
                    <IconPlus size={16} />
                  </button>
                </li>
              )}
            </ul>
          </section>
        );
      })}
    </ToolPanel>
  );
}
