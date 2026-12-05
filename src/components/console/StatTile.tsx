import type { ReactNode } from "react";

// One headline number for a screen's summary row.
export function StatTile({
  label,
  value,
  note,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
}) {
  return (
    <div className="nx-tile">
      <div className="nx-tile-label">{label}</div>
      <div className="nx-tile-value">{value}</div>
      {note ? <div className="nx-tile-note">{note}</div> : null}
    </div>
  );
}
