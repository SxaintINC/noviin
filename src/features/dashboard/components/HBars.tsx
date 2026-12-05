import { C } from "@/components/kit";

// ── HORIZONTAL BARS ───────────────────────────────────────────────────────────
// Subject ranking: value bar, average marker, trend chip at the end.

export function HBars({
  rows,
  max = 100,
}: {
  rows: { name: string; avg: number; trend: number }[];
  max?: number;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {rows.map((r) => (
        <div key={r.name}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.ink }}>{r.name}</span>
            <span
              style={{
                marginLeft: "auto",
                fontSize: 12,
                fontWeight: 600,
                color: r.trend >= 0 ? C.green : C.red,
                background: r.trend >= 0 ? C.greenDarkWash : C.redWash,
                borderRadius: "var(--radius-control)",
                padding: "2px 8px",
              }}
            >
              {r.trend >= 0 ? "▲" : "▼"} {Math.abs(r.trend)}
            </span>
            <b style={{ fontSize: 13.5, fontWeight: 700, minWidth: 34, textAlign: "right" }}>{r.avg}%</b>
          </div>
          <div style={{ height: 9, borderRadius: "var(--radius-control)", background: C.blob, overflow: "hidden" }}>
            <div
              className="nx-bar-x"
              style={{
                height: "100%",
                width: `${(r.avg / max) * 100}%`,
                borderRadius: "var(--radius-control)",
                background: `linear-gradient(90deg, ${C.green}, ${C.greenBright})`,
                transition: "width 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
                animationDelay: `${rows.findIndex((x) => x.name === r.name) * 90}ms`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
