import { GREEN_TEXT } from "@/features/landing/lib/palette";

// ── SECTION LABEL ─────────────────────────────────────────────────────────────

export function SectionLabel({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
      <span
        style={{
          width: 0,
          height: 0,
          borderTop: `8px solid ${dark ? "#0A0A0A" : GREEN_TEXT}`,
          borderLeft: "8px solid transparent",
          opacity: 0.85,
        }}
      />
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "2.4px",
          color: dark ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.5)",
          textTransform: "uppercase",
        }}
      >
        {children}
      </span>
    </div>
  );
}
