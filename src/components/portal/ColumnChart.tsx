// ── COLUMN CHART ─────────────────────────────────────────────────────────────
// Vertical bars on a 0–100% grid, for a short named series (the three terms of
// the session, a class's subjects). Value labels sit on top of each column and
// an optional dashed trend line joins the values — toggled by the reader.
// Pure CSS + an SVG overlay, so it reflows with the panel and needs no chart
// dependency.

import { useState } from "react";

import { Checkbox, C } from "@/components/kit";

/** Gridlines drawn from the bottom of the plot up, as a share of `max`. */
const GRID = [0, 0.2, 0.4, 0.6, 0.8, 1];

export function ColumnChart({
  items,
  max = 100,
  suffix = "%",
  trend = true,
  height = 210,
}: {
  items: { label: string; value: number }[];
  /** Top of the scale, with `suffix` on the axis labels. */
  max?: number;
  suffix?: string;
  /** Offer the "show trend line" toggle under the chart. */
  trend?: boolean;
  /** Height of the plot area in pixels. */
  height?: number;
}) {
  const [showTrend, setShowTrend] = useState(false);

  if (!items.length) {
    return <div style={{ fontSize: 13, color: C.faint, padding: "6px 0" }}>No figures yet.</div>;
  }

  const ceiling = Math.max(1, max);
  const heads = [...GRID].reverse();

  return (
    <div>
      {/* Room above the plot so a 100% column's value label never clips. */}
      <div style={{ display: "flex", gap: 10, paddingTop: 18 }}>
        {/* Y axis */}
        <div
          style={{
            position: "relative",
            width: 38,
            height,
            flexShrink: 0,
            fontSize: 11,
            color: C.faint,
            fontVariantNumeric: "tabular-nums",
          }}
          aria-hidden="true"
        >
          {heads.map((ratio) => (
            <span
              key={ratio}
              style={{
                position: "absolute",
                right: 0,
                bottom: height * ratio,
                transform: "translateY(50%)",
                lineHeight: 1,
              }}
            >
              {Math.round(ratio * ceiling)}
              {suffix}
            </span>
          ))}
        </div>

        {/* Plot */}
        <div style={{ position: "relative", flex: 1, minWidth: 0, height }}>
          {heads.map((ratio) => (
            <div
              key={ratio}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: height * ratio,
                borderTop: `1px ${ratio === 0 ? "solid" : "dotted"} ${
                  ratio === 0 ? C.line : C.lineSoft
                }`,
              }}
            />
          ))}

          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "flex-end",
              gap: 8,
            }}
          >
            {items.map((item) => {
              const ratio = Math.max(0, Math.min(1, item.value / ceiling));
              return (
                <div
                  key={item.label}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    gap: 4,
                  }}
                  title={`${item.label}: ${item.value}${suffix}`}
                >
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: C.muted,
                      fontVariantNumeric: "tabular-nums",
                      lineHeight: 1,
                    }}
                  >
                    {item.value}
                    {suffix}
                  </span>
                  <div
                    style={{
                      width: "100%",
                      maxWidth: 56,
                      height: `${Math.max(ratio * 100, item.value > 0 ? 1.5 : 0)}%`,
                      borderRadius: "6px 6px 0 0",
                      background: `linear-gradient(180deg, ${C.greenBright}, ${C.green})`,
                      minHeight: item.value > 0 ? 3 : 0,
                    }}
                  />
                </div>
              );
            })}
          </div>

          {trend && showTrend && items.length > 1 ? (
            <svg
              viewBox={`0 0 ${items.length * 100} 100`}
              preserveAspectRatio="none"
              width="100%"
              height="100%"
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
              aria-hidden="true"
            >
              <polyline
                points={items
                  .map((item, index) => {
                    const ratio = Math.max(0, Math.min(1, item.value / ceiling));
                    return `${index * 100 + 50},${100 - ratio * 100}`;
                  })
                  .join(" ")}
                fill="none"
                stroke={C.ink}
                strokeWidth="2"
                strokeDasharray="5 4"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                opacity="0.55"
              />
            </svg>
          ) : null}
        </div>
      </div>

      {/* X axis */}
      <div
        style={{
          display: "flex",
          gap: 8,
          marginLeft: 48,
          marginTop: 8,
          fontSize: 11.5,
          color: C.muted,
        }}
      >
        {items.map((item) => (
          <span
            key={item.label}
            style={{
              flex: 1,
              minWidth: 0,
              textAlign: "center",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.label}
          </span>
        ))}
      </div>

      {trend ? (
        <div style={{ marginTop: 14 }}>
          <Checkbox checked={showTrend} onChange={setShowTrend}>
            Show trend line
          </Checkbox>
        </div>
      ) : null}
    </div>
  );
}
