// ── STAT CARD ─────────────────────────────────────────────────────────────────
// Accent icon chip, quiet label, 36px number and a helper line. An optional
// trend chip carries the "vs last term" context in a semantic tint.

import type { ReactNode } from "react";

import "./ui.css";

export type StatTrend = {
  value: string;
  tone?: "success" | "danger" | "neutral";
};

export function StatCard({
  label,
  value,
  note,
  icon,
  trend,
  className,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  icon?: ReactNode;
  trend?: StatTrend;
  className?: string;
}) {
  return (
    <article className={`ui-stat${className ? ` ${className}` : ""}`}>
      {icon ? <span className="ui-stat__icon">{icon}</span> : null}
      <div className="ui-stat__label">{label}</div>
      <div className="ui-stat__value">{value}</div>
      {note || trend ? (
        <div className="ui-stat__note">
          {trend ? (
            <span className={`ui-trend ui-trend--${trend.tone ?? "neutral"}`}>{trend.value}</span>
          ) : null}
          {note ? <span>{note}</span> : null}
        </div>
      ) : null}
    </article>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="ui-stats">{children}</div>;
}
