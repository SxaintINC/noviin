import type { TableKey } from "@/lib/table-keys";

// One key from the table palette, drawn as a dot + label so the same colour
// reads in the row, the filter row and the legend.
export function KeyBadge({ item, value }: { item: TableKey; value?: string }) {
  return (
    <span className="nx-keybadge">
      <span className="nx-keybadge-dot" style={{ background: item.color }} />
      {value ?? item.label}
    </span>
  );
}
