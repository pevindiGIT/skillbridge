export interface Requirement {
  skillId: number;
  requiredLevel: number;
  importance: number;
}

// Each requirement earns importance * min(level, required) / required; readiness is earned / total importance.
export function readinessPercent(reqs: Requirement[], levels: Map<number, number>): number {
  const total = reqs.reduce((sum, r) => sum + r.importance, 0);
  if (total === 0) return 0;
  const earned = reqs.reduce((sum, r) => {
    const ratio = r.requiredLevel <= 0 ? 1 : Math.min(levels.get(r.skillId) ?? 0, r.requiredLevel) / r.requiredLevel;
    return sum + r.importance * ratio;
  }, 0);
  return Math.round((earned / total) * 1000) / 10;
}
