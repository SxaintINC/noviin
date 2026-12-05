// ── TREND CHART ──────────────────────────────────────────────────────────────
// A compact line + area chart for a short series (quiz attempts over time,
// class performance over the term). Drawn in SVG with a viewBox, so it stretches
// to the panel width without measuring anything.

import { useId } from "react";

import { C } from "@/components/kit";

export function TrendChart({
  points,
  suffix = "%",
  max = 100,
}: {
  points: { label: string; value: number }[];
  suffix?: string;
  max?: number;
}) {
  const gradientId = `trend-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  if (points.length < 2) {
    return (
      <div style={{ fontSize: 13, color: C.faint, padding: "6px 0" }}>
        Not enough data points yet — at least two are needed to draw a trend.
      </div>
    );
  }

  const width = 320;
  const height = 120;
  const padX = 8;
  const padY = 10;
  const stepX = (width - padX * 2) / (points.length - 1);
  const scale = (value: number) =>
    height - padY - (Math.max(0, Math.min(max, value)) / max) * (height - padY * 2);

  const coords = points.map((point, index) => ({
    x: padX + index * stepX,
    y: scale(point.value),
  }));

  const line = coords.map((coord) => `${coord.x},${coord.y}`).join(" ");
  const area = `${padX},${height - padY} ${line} ${width - padX},${height - padY}`;
  const last = points[points.length - 1];
  const best = Math.max(...points.map((point) => point.value));
  const worst = Math.min(...points.map((point) => point.value));

  return (
    <div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 8 }}>
        <b style={{ fontFamily: "inherit", fontSize: 20, letterSpacing: "-0.3px" }}>
          {last.value}
          {suffix}
        </b>
        <span style={{ fontSize: 11.5, color: C.faint }}>
          latest · high {best}
          {suffix} · low {worst}
          {suffix}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={`Trend from ${points[0].value} to ${last.value}${suffix}`}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.green} stopOpacity="0.22" />
            <stop offset="100%" stopColor={C.green} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line
            key={ratio}
            x1={padX}
            x2={width - padX}
            y1={height * ratio}
            y2={height * ratio}
            stroke={C.lineSoft}
            strokeWidth="1"
          />
        ))}
        <polygon points={area} fill={`url(#${gradientId})`} />
        <polyline
          points={line}
          fill="none"
          stroke={C.green}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {coords.map((coord, index) => (
          <circle key={index} cx={coord.x} cy={coord.y} r="2.6" fill={C.green} />
        ))}
      </svg>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10.5,
          color: C.faint,
          marginTop: 2,
        }}
      >
        <span>{points[0].label}</span>
        <span>{last.label}</span>
      </div>
    </div>
  );
}
