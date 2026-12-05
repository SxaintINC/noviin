// ── PORTAL STATS ──────────────────────────────────────────────────────────────
// Auto-fitting row of headline numbers for the portal landing tabs.

import { C, SERIF } from "@/components/kit";

export function Stats({
  items,
}: {
  items: { label: string; value: string | number; note?: string }[];
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: 12,
        marginBottom: 16,
      }}
    >
      {items.map((item) => (
        <div
          key={item.label}
          style={{
            background: C.card,
            border: `1px solid ${C.lineSoft}`,
            borderRadius: "var(--radius-card)",
            padding: "16px 18px",
            boxShadow: "0 8px 22px rgba(30,35,20,0.04)",
            minWidth: 0,
          }}
        >
          <div
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: "1px",
              textTransform: "uppercase",
              color: C.muted,
            }}
          >
            {item.label}
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: SERIF,
              fontSize: 27,
              fontWeight: 500,
              letterSpacing: "-0.5px",
              lineHeight: 1.05,
            }}
          >
            {item.value}
          </div>
          {item.note ? <div style={{ marginTop: 5, fontSize: 12, color: C.faint }}>{item.note}</div> : null}
        </div>
      ))}
    </div>
  );
}
