import {
  evidenceKey,
  evidenceKeys,
  projectEvidence,
  type EvidenceKey,
  type ProjectEvidence,
} from '@bloomlab/shared';
import type { Course } from './course';

export const blankEvidence = () =>
  Object.fromEntries(evidenceKeys.map((k) => [k, ''])) as ProjectEvidence;
export const required: EvidenceKey[] = ['title', 'goal', 'problem', 'work', 'credits', 'test'];
export const sections: { title: string; keys: EvidenceKey[] }[] = [
  { title: 'Project', keys: ['title', 'goal', 'problem', 'work', 'credits'] },
  { title: 'Decisions', keys: ['flow', 'decision', 'exception', 'test'] },
  { title: 'Results', keys: ['result', 'source', 'lesson', 'service'] },
];
export const questions: Record<EvidenceKey, [string, string]> = {
  title: ['Project title', 'Use an anonymous title, like Workshop registration.'],
  goal: ['Business goal', 'What did the owner want customers to be able to do?'],
  problem: ['What got in the way?', 'Describe one point where a real customer got stuck.'],
  work: [
    'My contribution',
    'Write in the first person. What did you personally build, decide or change?',
  ],
  credits: [
    'Other contributions',
    'Credit your partner, client, templates or AI. If you worked alone, say so.',
  ],
  flow: ['Customer journey', 'Put one step per line, from the first action to the final handoff.'],
  decision: ['Why this approach?', 'What alternative did you consider? Explain the trade-off.'],
  exception: ['What could go wrong?', 'Describe one failure and how you handled it.'],
  test: [
    'How I checked it',
    'Describe your test and what you actually observed. Keep business results below.',
  ],
  result: [
    'Observed result',
    'Optional. Include the period, units and limits. Avoid implying a cause you cannot prove.',
  ],
  source: [
    'Private source note',
    'Where did you check that result? Use a short reference. No names, links or files. This stays out of drafts.',
  ],
  lesson: ['What I learned', 'What would you change or check earlier next time?'],
  service: [
    'Repeatable service',
    'What could you do for a similar business, and where would the scope end?',
  ],
};

export function records(course: Course) {
  return course.entries
    .flatMap((entry) => {
      if (entry.owner !== course.seat || !evidenceKey.test(entry.field)) return [];
      const record = projectEvidence(entry.value);
      return record ? [{ entry, record }] : [];
    })
    .sort((a, b) => a.record.title.localeCompare(b.record.title));
}
export const gaps = (r: ProjectEvidence) => required.filter((key) => !r[key].trim());
export const formats = [
  'Case study',
  'Interview answer',
  'Proposal example',
  'Carousel',
  'Discovery call',
] as const;
export type Format = (typeof formats)[number];
type Part = [string, string];
const part = (name: string, text: string): Part => [name, text.trim()];

export function outline(r: ProjectEvidence, format: Format, includeResult: boolean): Part[] {
  const outcome = includeResult && r.source.trim() ? r.result : '';
  const work = [r.work, r.credits].filter(Boolean).join('\n');
  const check = [r.test, outcome].filter(Boolean).join('\n');
  const context = [r.goal, r.problem].filter(Boolean).join('\n');
  switch (format) {
    case 'Case study':
      return [
        part('The brief', context),
        part('My part', r.work),
        part('Other contributions', r.credits),
        part('How it works', r.flow),
        part('Why I chose this approach', r.decision),
        part('Exception handling', r.exception),
        part('How I checked it', r.test),
        part('Observed result', outcome),
        part('What I learned', r.lesson),
        part('Repeatable service', r.service),
      ];
    case 'Interview answer':
      return [
        part('Situation', r.problem),
        part('Goal', r.goal),
        part('Action', work),
        part('Decision', r.decision),
        part('What I verified', check),
        part('What I took away', r.lesson),
      ];
    case 'Proposal example':
      return [
        part('A similar project', context),
        part('Scope and roles', work),
        part('Acceptance check', check),
        part('Possible scope for a new project', r.service),
        part(
          'One question before quoting',
          'Which step needs to work first, and who will confirm it?',
        ),
      ];
    case 'Carousel':
      return [
        part('01 · The obstacle', r.problem),
        part('02 · The goal', r.goal),
        part('03 · Behind the scenes', work),
        part('04 · The check', check),
        part('05 · Takeaway', r.lesson || 'Where does the handoff break down in your process?'),
      ];
    case 'Discovery call':
      return [
        part(
          'Start with their last example',
          'Can you walk me through the last time this happened?',
        ),
        part('A relevant comparison', context),
        part('How I helped', work),
        part('A risk to explore', r.exception),
        part('What I could verify', check),
        part('Agree on success', 'What would you need to see to call the fix complete?'),
      ];
  }
}
