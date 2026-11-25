import { C, SERIF } from "@/components/kit";

// ── DONUT ─────────────────────────────────────────────────────────────────────
// Grade distribution ring with the pass-rate in the middle and a legend.

const DONUT_COLORS = [C.green, "#8FAF6E", "#B9CD9C", C.amber, "#D9A648", C.red];

export function Donut({
  data,
  centerLabel,
  centerSub,
  size = 190,
}: {
  data: { label: string; value: number; remark?: string }[];
  centerLabel: string;
  centerSub: string;
  size?: number;
}) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const R = 60;
  const CIRC = 2 * Math.PI * R;

  // Each segment starts where all previous ones end — computed functionally so
  // nothing mutates during render.
  const segs = data.map((d, i) => {
    const frac = d.value / total;
    const before = data.slice(0, i).reduce((s, x) => s + x.value, 0) / total;
    return { ...d, frac, dash: frac * CIRC, offset: before * CIRC, color: DONUT_COLORS[i % DONUT_COLORS.length] };
  });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }}>
      <div className="nx-pop" style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox="0 0 160 160" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="80" cy="80" r={R} fill="none" stroke={C.blob} strokeWidth="17" />
          {segs.map((s) => (
            <circle
              key={s.label}
              cx="80"
              cy="80"
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth="17"
              strokeDasharray={`${Math.max(0, s.dash - 2.5)} ${CIRC - Math.max(0, s.dash - 2.5)}`}
              strokeDashoffset={-s.offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
          }}
        >
          <span style={{ fontFamily: SERIF, fontSize: 30, fontWeight: 500, letterSpacing: "-0.5px", color: C.ink }}>{centerLabel}</span>
          <span style={{ fontSize: 11, color: C.faint, letterSpacing: "0.4px" }}>{centerSub}</span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 148 }}>
        {segs.map((s) => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 13 }}>
            <span style={{ width: 9, height: 9, borderRadius: 3, background: s.color, flexShrink: 0 }} />
            <span style={{ color: C.muted }}>
              {s.label} · {s.remark ?? ""}
            </span>
            <b style={{ marginLeft: "auto", color: C.ink, fontWeight: 600 }}>{s.value}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
