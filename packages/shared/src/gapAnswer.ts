export interface GapAnswer {
  stage: number;
  affected: number;
  fix: number;
  brief: string;
}

export function gapAnswer(value: unknown): GapAnswer | undefined {
  const { stage, affected, fix, brief } = (value ?? {}) as GapAnswer;
  if (
    !Number.isInteger(stage) ||
    stage < 0 ||
    stage > 3 ||
    !Number.isInteger(affected) ||
    affected < 0 ||
    affected > 200 ||
    !Number.isInteger(fix) ||
    fix < 0 ||
    fix > 2 ||
    typeof brief !== 'string' ||
    brief.length > 640 ||
    !brief.trim()
  )
    return;
  return { stage, affected, fix, brief: brief.trim() };
}
