// ── CARD ──────────────────────────────────────────────────────────────────────
// White surface on the cream canvas: one border, one shadow, 14px radius.
// `hoverable` adds the 1px lift for cards that are themselves clickable.

import type { ReactNode } from "react";

import "./ui.css";

export function Card({
  title,
  subtitle,
  action,
  children,
  hoverable,
  pad = true,
  className,
}: {
  title?: string;
  subtitle?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  hoverable?: boolean;
  /** Set false when the card contains a full-bleed table. */
  pad?: boolean;
  className?: string;
}) {
  const hasHead = Boolean(title || action || subtitle);
  return (
    <section
      className={[
        "ui-card",
        pad && !hasHead ? "ui-card--pad" : "",
        hoverable ? "ui-card--hoverable" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {hasHead ? (
        <header className="ui-card__head">
          {title ? <h2 className="ui-card__title">{title}</h2> : null}
          {subtitle ? <span className="ui-card__sub">{subtitle}</span> : null}
          {action ? <div className="ui-card__action">{action}</div> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}
