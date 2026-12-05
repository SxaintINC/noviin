// ── BAR CHART ────────────────────────────────────────────────────────────────
// Horizontal bars for a small named series (class averages, band counts,
// subject scores). Pure CSS widths, so it reflows with the panel and needs no
// chart dependency.

import { C } from "@/components/kit";

export function BarChart({
  items,
  max,
  suffix = "",
  color = C.green,
}: {
  items: { label: string; value: number; note?: string }[];
  /** Upper bound of the scale. Defaults to the largest value (min 1). */
  max?: number;
  suffix?: string;
  color?: string;
}) {
  if (!items.length) {
    return <div style={{ fontSize: 13, color: C.faint, padding: "6px 0" }}>No figures yet.</div>;
  }

  const ceiling = Math.max(1, max ?? Math.max(...items.map((item) => item.value)));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {items.map((item) => {
        const width = Math.max(2, Math.min(100, (item.value / ceiling) * 100));
        return (
          <div key={item.label}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 5 }}>
              <span style={{ fontSize: 12.5, fontWeight: 600, minWidth: 0, flex: 1 }}>
                {item.label}
              </span>
              {item.note ? (
                <span style={{ fontSize: 11.5, color: C.faint }}>{item.note}</span>
              ) : null}
              <b style={{ fontSize: 12.5, fontVariantNumeric: "tabular-nums" }}>
                {item.value}
                {suffix}
              </b>
            </div>
            <div
              style={{ height: 7, borderRadius: "var(--radius-control)", background: C.blob, overflow: "hidden" }}
              role="presentation"
            >
              <div
                style={{
                  width: `${width}%`,
                  height: "100%",
                  borderRadius: "var(--radius-control)",
                  background: color,
                  transition: "width 0.35s ease",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
