import type { ReactNode } from "react";

import { StatCard, type StatTrend } from "@/components/ui/StatCard";

// One headline number for a screen's summary row. The presentation lives in
// components/ui/StatCard so every page gets the same icon chip, type scale and
// trend chip.
export function StatTile({
  label,
  value,
  note,
  icon,
  trend,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  icon?: ReactNode;
  trend?: StatTrend;
}) {
  return <StatCard label={label} value={value} note={note} icon={icon} trend={trend} />;
}
