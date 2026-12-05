// ── TABS ──────────────────────────────────────────────────────────────────────
// Pill tab bar shared by the student and teacher portals. Controlled, so the
// page owns which panel is visible.

import { C } from "@/components/kit";

export function Tabs<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
}) {
  return (
    <div
      role="tablist"
      style={{
        display: "inline-flex",
        background: C.blob,
        borderRadius: "var(--radius-control)",
        padding: 4,
        gap: 2,
        marginBottom: 20,
        overflowX: "auto",
        maxWidth: "100%",
      }}
    >
      {items.map((item) => {
        const active = item.key === value;
        return (
          <button
            key={item.key}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onChange(item.key)}
            style={{
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: 13,
              fontWeight: active ? 650 : 500,
              color: active ? C.ink : C.muted,
              background: active ? C.white : "transparent",
              borderRadius: "var(--radius-control)",
              padding: "8px 16px",
              whiteSpace: "nowrap",
              boxShadow: active ? "0 2px 8px rgba(30,35,20,0.10)" : "none",
              transition: "all 0.2s ease",
            }}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
