import type { RankedCandidate } from "../alternativeRanker.js";

export function getReplacementCandidates(candidates: readonly RankedCandidate[]) {
  return candidates.filter(({ alternative }) => alternative.monthlySavings > 0);
}
