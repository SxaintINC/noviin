// ── STATUS PILL ───────────────────────────────────────────────────────────────
// A dot plus a label on a tinted background. Five tones cover every state the
// product shows; the old green/amber/red/violet names still map onto them.

import type { ReactNode } from "react";

import "./ui.css";

export type PillTone = "success" | "warning" | "danger" | "info" | "neutral";

export function StatusPill({
  tone = "neutral",
  children,
  dot = true,
  icon,
}: {
  tone?: PillTone;
  children: ReactNode;
  dot?: boolean;
  icon?: ReactNode;
}) {
  return (
    <span className={`ui-pill ui-pill--${tone}`}>
      {icon ?? (dot ? <span className="ui-pill__dot" aria-hidden /> : null)}
      {children}
    </span>
  );
}
