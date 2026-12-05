// ── TABLE KEYS ────────────────────────────────────────────────────────────────
// The colour palette used by the register tables is not decoration: every
// swatch is a filter key. A row lands in exactly one key (its performance band,
// its teaching load), the table shows that key as a coloured badge, and the
// swatch row above the table filters to the keys the admin selects.

import { C } from "@/components/kit";

export type TableKey = {
  key: string;
  label: string;
  color: string;
  /** Lowest score/load that still belongs to this key. */
  min: number;
};

// Ordered from strongest to weakest; `keyForValue` reads it top-down.
export const PERFORMANCE_KEYS: TableKey[] = [
  { key: "excellent", label: "Excellent", color: C.greenDark, min: 70 },
  { key: "good", label: "Good", color: C.greenText, min: 60 },
  { key: "fair", label: "Fair", color: C.amber, min: 50 },
  { key: "risk", label: "At risk", color: C.red, min: 0 },
];

export const LOAD_KEYS: TableKey[] = [
  { key: "overloaded", label: "Overloaded", color: C.red, min: 7 },
  { key: "heavy", label: "Heavy", color: C.violet, min: 5 },
  { key: "moderate", label: "Moderate", color: C.amber, min: 3 },
  { key: "light", label: "Light", color: C.greenText, min: 0 },
];

/** Band for a score / load, or null when the row has no figure yet. */
export function keyForValue(value: number | null | undefined, keys: TableKey[]) {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  const ordered = [...keys].sort((a, b) => b.min - a.min);
  return ordered.find((entry) => value >= entry.min) ?? ordered[ordered.length - 1] ?? null;
}

/** Average percentage from quiz attempts; null when the student has none. */
export function attemptAverage(
  attempts: { score: number; maxScore: number }[],
): number | null {
  const totalMax = attempts.reduce((sum, attempt) => sum + attempt.maxScore, 0);
  if (!totalMax) return null;
  const totalScore = attempts.reduce((sum, attempt) => sum + attempt.score, 0);
  return (totalScore / totalMax) * 100;
}
