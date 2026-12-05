// ── PORTAL PANEL ──────────────────────────────────────────────────────────────
// Borderless card used by the student and teacher portals, with an optional
// title, trailing action and padding toggle (for full-bleed tables).

import type { ReactNode } from "react";
import { C, SERIF } from "@/components/kit";

export function Panel({
  title,
  note,
  action,
  children,
  pad = true,
  style,
}: {
  title?: string;
  note?: string;
  action?: ReactNode;
  children: ReactNode;
  pad?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <section
      style={{
        background: C.card,
        border: `1px solid ${C.lineSoft}`,
        borderRadius: "var(--radius-card)",
        boxShadow: "0 12px 30px rgba(30,35,20,0.04)",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      {title ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: pad ? "20px 22px 0" : "18px 22px",
            borderBottom: pad ? undefined : `1px solid ${C.lineSoft}`,
          }}
        >
          <h2 style={{ margin: 0, fontFamily: SERIF, fontSize: 17, fontWeight: 500, letterSpacing: "-0.2px" }}>
            {title}
          </h2>
          {note ? <span style={{ fontSize: 12, color: C.faint }}>{note}</span> : null}
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>{action}</div>
        </div>
      ) : null}
      <div style={{ padding: pad ? "16px 22px 20px" : 0, minWidth: 0, flex: 1 }}>{children}</div>
    </section>
  );
}
