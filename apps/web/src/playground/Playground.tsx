import { displayText } from '@bloomlab/design-system';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';

import {
  Button,
  BandArt,
  IconBolt,
  IconCalendar,
  IconChat,
  IconClients,
  IconMap,
  IconRecords,
  Stack,
  StatusPill,
  Surface,
  PageHeader,
} from '@bloomlab/design-system';
import { validateScenario, type SimulatorScenario } from '@bloomlab/simulator-core';

import { content } from '../content/bundle';
import { db } from '../data/db';
import { useSkillProgress } from '../data/learning';
import { savedRuns } from '../simulator/currentRun';
import { startRun } from '../simulator/store';
import { CRM_SCENARIO_ID } from '../crm/useCrmRun';
import { unlockedFeatures } from './unlocks';
import styles from './playground.module.css';

/**
 * The Playground (SIM-015, D-111).
 *
 * Free experimentation with what has been unlocked, with no exercise assigned. The Playground
 * owns no simulator of its own: it lists the runnable scenarios, starts or resumes a saved run of
 * the one chosen, and opens the Labs on it — the same run, the same account, the same engine.
 * What it adds is the unlock rule made visible: every feature the learner has earned, how they
 * earned it, and whether the simulator runs it or GHL does.
 */

const scenarios = (content.scenarios as unknown as SimulatorScenario[]).filter(
  (candidate) => validateScenario(candidate).length === 0,
);

export default function Playground() {
  const progress = useSkillProgress();
  const runs = useLiveQuery(
    () => db.sim_projects.filter((row) => row.deleted_at === null).toArray(),
    [],
  );
  const [scenarioId, setScenarioId] = useState(scenarios[0]?.id ?? '');
  const [starting, setStarting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const scenario = scenarios.find((row) => row.id === scenarioId) ?? scenarios[0] ?? null;

  const unlocked = useMemo(
    () =>
      unlockedFeatures(content.ghl_features, content.skills, progress ?? [], runs ?? [], scenarios),
    [progress, runs],
  );
  const runsOfChosen = (runs ?? []).filter((row) => row.scenario_id === scenario?.id);

  const open = async () => {
    if (!scenario) return;
    setStarting(true);
    setProblem(null);
    try {
      const saved = await savedRuns(scenario.id);
      if (saved.length === 0) await startRun(scenario);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'The run could not be started.');
    } finally {
      setStarting(false);
    }
  };

  return (
    <Stack as="section" gap={4} className={styles.screen} aria-labelledby="playground-title">
      <div className={styles.header}>
        <PageHeader
          id="playground-title"
          intro="Choose a scenario and try your unlocked tools without a grade."
        >
          Playground
        </PageHeader>
      </div>

      <Surface tone="snow" padding="md">
        <div className={styles.scenarioRow}>
          <div role="group" aria-label="Scenario" className={styles.choices}>
            {scenarios.map((row, i) => (
              <button
                type="button"
                key={row.id}
                data-scenario={row.id}
                aria-pressed={row.id === scenarioId}
                data-palette={['sky', 'lavender', 'peach', 'teal'][i % 4]}
                onClick={() => setScenarioId(row.id)}
              >
                <BandArt
                  area={/book|show/i.test(row.title ?? '') ? 'calendar' : 'playground'}
                  icon={/message|text/i.test(row.title ?? '') ? IconChat : IconMap}
                />
                {displayText(row.title ?? row.id)}
              </button>
            ))}
          </div>
          <p className={styles.muted}>
            {runsOfChosen.length === 0
              ? 'Not opened yet. The first Lab you open starts a run and keeps it.'
              : `${runsOfChosen.length} saved run${runsOfChosen.length === 1 ? '' : 's'}. The Labs resume the one you were working in.`}
          </p>
        </div>
        {scenario && (
          <div className={styles.actions}>
            <Button size="sm" loading={starting} onClick={() => void open()} data-testid="open-run">
              {runsOfChosen.length === 0 ? 'Start this scenario' : 'Resume this scenario'}
            </Button>
            <Link className={styles.linkButton} to={`/workflow?scenario=${scenario.id}`}>
              Open in Workflow Lab
            </Link>
            <Link className={styles.linkButton} to={`/conversations?scenario=${scenario.id}`}>
              Open Conversations
            </Link>
            {scenario.id === CRM_SCENARIO_ID && (
              <Link className={styles.linkButton} to="/crm">
                Open in CRM Lab
              </Link>
            )}
          </div>
        )}
        {problem && (
          <p className={styles.refusal} role="alert">
            {problem}
          </p>
        )}
      </Surface>

      <section aria-labelledby="unlocked-title" className={styles.section}>
        <h2 id="unlocked-title" className={styles.sectionTitle}>
          Unlocked features
        </h2>
        <p className={styles.muted}>
          A feature unlocks when a skill that teaches it has any evidence, or when you have opened a
          scenario that uses it. It never locks again.
        </p>
        {progress === undefined || runs === undefined ? (
          <p className={styles.muted}>Reading your progress…</p>
        ) : unlocked.length === 0 ? (
          <p className={styles.muted} data-testid="nothing-unlocked">
            Nothing yet. Open a scenario above or work through an Academy unit, and what you meet
            there appears here.
          </p>
        ) : (
          <div className={styles.featureTable}>
            <div className={styles.featureHead} role="group" aria-label="Feature columns">
              <span>Feature</span>
              <span>Area</span>
              <span>Mode</span>
              <span>Where you met it</span>
            </div>
            <ul className={styles.features} aria-label="Unlocked features">
              {unlocked.map(({ feature, via, by }) => {
                const simulated =
                  feature.simulation_fidelity === 'A' || feature.simulation_fidelity === 'B';
                const encounter =
                  via === 'skill'
                    ? `From ${content.skills.find((skill) => skill.id === by)?.title ?? by}`
                    : `Met in ${scenarios.find((row) => row.id === by)?.title ?? by}`;
                const Icon = /calendar/i.test(feature.area)
                  ? IconCalendar
                  : /contact|crm/i.test(feature.area)
                    ? IconClients
                    : /message|sms|email/i.test(feature.official_name)
                      ? IconChat
                      : /workflow/i.test(feature.area)
                        ? IconBolt
                        : IconRecords;
                return (
                  <li key={feature.id} className={styles.feature} data-feature={feature.id}>
                    <span className={styles.featureName}>
                      <Icon size={17} /> {feature.official_name}
                    </span>
                    <span className={styles.featureArea}>{feature.area}</span>
                    <StatusPill
                      label={
                        feature.simulation_fidelity === 'A'
                          ? 'Simulated'
                          : feature.simulation_fidelity === 'B'
                            ? 'Close to GHL'
                            : 'Practised in GHL'
                      }
                      tone={simulated ? 'success' : 'neutral'}
                      glyph={simulated ? 'check' : 'dash'}
                    />
                    <span className={styles.featureVia} title={displayText(encounter)}>
                      {encounter.replace(/^Met in .+? — /, 'Met in ').replaceAll(' — ', ' · ')}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </Stack>
  );
}
