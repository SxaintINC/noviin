import { C } from "@/components/kit";

// ── MINI BARS ─────────────────────────────────────────────────────────────────
// Fee-collection bars — compact vertical columns with labels beneath.

export function MiniBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value)) || 1;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 132 }}>
      {data.map((d) => (
        <div key={d.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 7, height: "100%", justifyContent: "flex-end" }}>
          <span style={{ fontSize: 10.5, color: C.faint, fontWeight: 600 }}>₦{Math.round(d.value / 1000)}k</span>
          <div
            className="nx-bar-y"
            style={{
              width: "100%",
              maxWidth: 34,
              height: `${(d.value / max) * 86}%`,
              minHeight: 6,
              borderRadius: "7px 7px 3px 3px",
              background: `linear-gradient(180deg, ${C.greenBright}, ${C.green})`,
              opacity: 0.92,
              animationDelay: `${data.findIndex((x) => x.label === d.label) * 60}ms`,
            }}
          />
          <span style={{ fontSize: 11, color: C.muted }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}
