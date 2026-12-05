// ── EMPTY STATE ───────────────────────────────────────────────────────────────
// A soft icon in a tinted circle, a short heading, one line of help and the
// action that resolves it. Every table and list uses this instead of "—".

import type { ReactNode } from "react";
import { Tray } from "@phosphor-icons/react";

import "./ui.css";

export function EmptyState({
  icon,
  title = "Nothing here yet",
  text,
  action,
}: {
  icon?: ReactNode;
  title?: string;
  text?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="ui-empty">
      <span className="ui-empty__icon" aria-hidden>
        {icon ?? <Tray />}
      </span>
      <h3 className="ui-empty__title">{title}</h3>
      {text ? <p className="ui-empty__text">{text}</p> : null}
      {action ? <div className="ui-empty__action">{action}</div> : null}
    </div>
  );
}
