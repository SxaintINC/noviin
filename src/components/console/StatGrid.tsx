import type { ReactNode } from "react";

// Auto-fitting row of StatTiles (two per line on phones).
export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="nx-stats">{children}</div>;
}
