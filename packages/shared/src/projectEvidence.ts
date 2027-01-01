export const evidenceKey =
  /^evidence-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const evidenceLimits = {
  title: 90,
  goal: 320,
  problem: 480,
  work: 600,
  credits: 320,
  flow: 520,
  decision: 480,
  exception: 400,
  test: 520,
  result: 420,
  source: 240,
  lesson: 360,
  service: 320,
} as const;
export type EvidenceKey = keyof typeof evidenceLimits;
export type ProjectEvidence = Record<EvidenceKey, string>;
export const evidenceKeys = Object.keys(evidenceLimits) as EvidenceKey[];

export function projectEvidence(input: unknown): ProjectEvidence | undefined {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return;
  const raw = input as Record<string, unknown>;
  if (Object.keys(raw).length !== evidenceKeys.length) return;
  const record = {} as ProjectEvidence;
  for (const key of evidenceKeys) {
    const value = raw[key];
    if (typeof value !== 'string' || value.length > evidenceLimits[key]) return;
    record[key] = value.trim();
  }
  if (record.title) return record;
}
