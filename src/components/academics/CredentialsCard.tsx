// ── CREDENTIALS CARD ──────────────────────────────────────────────────────────
// Shown once after a student/teacher account is created. The admin hands these
// over (or exports them); the password is never readable from the database
// again, so the card makes that explicit.

import { Check, Copy } from "@phosphor-icons/react";
import { useState } from "react";

import { C, StatusPill } from "@/components/kit";
import type { Credentials } from "@/lib/academics";

const rowStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "9px 0",
  borderBottom: `1px solid ${C.lineSoft}`,
  fontSize: 13,
  flexWrap: "wrap",
};

export function CredentialsCard({
  title,
  credentials,
  note,
}: {
  title: string;
  credentials: Credentials;
  note?: string;
}) {
  const [copied, setCopied] = useState(false);

  const lines = [
    `Login: ${credentials.login}`,
    credentials.email && credentials.email !== credentials.login ? `Email: ${credentials.email}` : "",
    `Password: ${credentials.password}`,
  ].filter(Boolean);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      style={{
        background: C.greenWash,
        border: `1px solid rgba(90, 122, 63, 0.28)`,
        borderRadius: "var(--radius-card)",
        padding: "16px 18px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
        <StatusPill tone="green">Account created</StatusPill>
        <span style={{ fontSize: 13, fontWeight: 650 }}>{title}</span>
        <button
          type="button"
          onClick={copy}
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            border: `1px solid ${C.line}`,
            background: C.card,
            color: C.ink,
            borderRadius: "var(--radius-control)",
            padding: "6px 12px",
            fontSize: 12,
            fontWeight: 600,
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div>
        <div style={rowStyle}>
          <span style={{ color: C.muted, width: 86 }}>Login</span>
          <code style={{ fontFamily: "inherit", fontWeight: 650 }}>{credentials.login}</code>
        </div>
        {credentials.email && credentials.email !== credentials.login ? (
          <div style={rowStyle}>
            <span style={{ color: C.muted, width: 86 }}>Email</span>
            <code style={{ fontFamily: "inherit" }}>{credentials.email}</code>
          </div>
        ) : null}
        <div style={{ ...rowStyle, borderBottom: "none" }}>
          <span style={{ color: C.muted, width: 86 }}>Password</span>
          <code style={{ fontFamily: "inherit", fontWeight: 650 }}>{credentials.password}</code>
        </div>
      </div>

      <p style={{ margin: "8px 0 0", fontSize: 11.5, color: C.muted, lineHeight: 1.6 }}>
        {note ??
          "Write this down now — the password is not shown anywhere else. You can reset it from this screen at any time."}
      </p>
    </section>
  );
}
