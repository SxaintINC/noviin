import { useState } from "react";
import { C } from "@/components/kit";

const FONT = "Inter, system-ui, -apple-system, sans-serif";

// ── TREND CHART ───────────────────────────────────────────────────────────────
// The main chart: smooth area line, dotted grid, y-axis ticks, x labels, and a
// hover crosshair + tooltip (score + submissions), like the sales-trend
// reference. Data comes pre-bucketed (daily/weekly/monthly) from the caller.

export function TrendChart({ points, showTrendLine }: { points: { label: string; score: number; submissions: number }[]; showTrendLine?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 720;
  const H = 260;
  const PAD = { t: 18, r: 16, b: 30, l: 40 };
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;

  const scores = points.map((p) => p.score);
  const lo = Math.max(0, Math.floor((Math.min(...scores) - 6) / 10) * 10);
  const hi = Math.min(100, Math.ceil((Math.max(...scores) + 6) / 10) * 10);
  const span = hi - lo || 1;

  const px = (i: number) => PAD.l + (i / (points.length - 1)) * iw;
  const py = (v: number) => PAD.t + ih - ((v - lo) / span) * ih;

  // Smooth cubic path through the points.
  const line = points
    .map((p, i) => {
      if (i === 0) return `M ${px(i)} ${py(p.score)}`;
      const x0 = px(i - 1);
      const y0 = py(points[i - 1].score);
      const cx = (x0 + px(i)) / 2;
      return `C ${cx} ${y0}, ${cx} ${py(p.score)}, ${px(i)} ${py(p.score)}`;
    })
    .join(" ");
  const area = `${line} L ${px(points.length - 1)} ${PAD.t + ih} L ${PAD.l} ${PAD.t + ih} Z`;

  // Least-squares trend line (the reference's "Show Trend Line" checkbox).
  const trendPath = (() => {
    const n = points.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = scores.reduce((s, v) => s + v, 0);
    const sumXY = scores.reduce((s, v, i) => s + i * v, 0);
    const sumX2 = scores.reduce((s, _v, i) => s + i * i, 0);
    const denom = n * sumX2 - sumX * sumX || 1;
    const slope = (n * sumXY - sumX * sumY) / denom;
    const intercept = (sumY - slope * sumX) / n;
    const at = (i: number) => Math.max(lo - 4, Math.min(hi + 4, slope * i + intercept));
    return `M ${px(0)} ${py(at(0))} L ${px(n - 1)} ${py(at(n - 1))}`;
  })();

  const yTicks = 4;
  const hp = hover != null ? points[hover] : null;

  return (
    <div style={{ position: "relative", fontFamily: FONT }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ display: "block" }}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * W;
          const i = Math.round(((x - PAD.l) / iw) * (points.length - 1));
          setHover(Math.max(0, Math.min(points.length - 1, i)));
        }}
      >
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(90,122,63,0.20)" />
            <stop offset="100%" stopColor="rgba(90,122,63,0.01)" />
          </linearGradient>
        </defs>

        {/* Grid + y ticks */}
        {Array.from({ length: yTicks + 1 }, (_, i) => {
          const v = lo + (span / yTicks) * i;
          const y = py(v);
          return (
            <g key={v}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y} y2={y} stroke={C.lineSoft} strokeDasharray="2 5" />
              <text x={PAD.l - 9} y={y + 3.5} textAnchor="end" fontSize="10.5" fill={C.faint} fontFamily={FONT}>
                {v}
              </text>
            </g>
          );
        })}

        {/* Area + line */}
        <path d={area} fill="url(#trendFill)" className="nx-fade-in" />
        <path
          key={points.length + String(showTrendLine)}
          d={line}
          fill="none"
          stroke={C.green}
          strokeWidth="2.4"
          strokeLinecap="round"
          pathLength={1}
          className="nx-draw"
        />

        {/* Optional straight trend line (dashed ink) */}
        {showTrendLine && <path d={trendPath} fill="none" stroke={C.ink} strokeWidth="1.6" strokeDasharray="5 5" strokeLinecap="round" opacity={0.65} />}

        {/* X labels — thin out when crowded */}
        {points.map((p, i) => {
          const every = points.length > 10 ? Math.ceil(points.length / 8) : 1;
          if (i % every !== 0 && i !== points.length - 1) return null;
          return (
            <text key={`${p.label}-${i}`} x={px(i)} y={H - 9} textAnchor="middle" fontSize="10.5" fill={i === hover ? C.ink : C.faint} fontWeight={i === hover ? 600 : 400} fontFamily={FONT}>
              {p.label}
            </text>
          );
        })}

        {/* Crosshair */}
        {hover != null && hp && (
          <g>
            <line x1={px(hover)} x2={px(hover)} y1={PAD.t} y2={PAD.t + ih} stroke={C.ink} strokeOpacity="0.25" strokeDasharray="3 4" />
            <circle cx={px(hover)} cy={py(hp.score)} r="5.5" fill={C.white} stroke={C.green} strokeWidth="2.4" />
          </g>
        )}
      </svg>

      {/* Tooltip */}
      {hover != null && hp && (
        <div
          style={{
            position: "absolute",
            left: `calc(${((px(hover) / W) * 100).toFixed(2)}% + ${px(hover) / W > 0.75 ? -150 : 14}px)`,
            top: 6,
            background: C.white,
            border: `1px solid ${C.lineSoft}`,
            borderRadius: "var(--radius-control)",
            boxShadow: "0 12px 32px rgba(30,35,20,0.12)",
            padding: "10px 14px",
            pointerEvents: "none",
            minWidth: 132,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.6px", textTransform: "uppercase", color: C.faint, marginBottom: 6 }}>
            {hp.label}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, color: C.ink }}>
            <span style={{ width: 8, height: 8, borderRadius: 3, background: C.green, flexShrink: 0 }} />
            Avg score <b style={{ marginLeft: "auto" }}>{hp.score}%</b>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, color: C.ink, marginTop: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: 3, background: C.ink, flexShrink: 0 }} />
            Submissions <b style={{ marginLeft: "auto" }}>{hp.submissions}</b>
          </div>
        </div>
      )}
    </div>
  );
}
