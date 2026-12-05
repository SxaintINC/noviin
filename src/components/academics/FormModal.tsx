// ── FORM MODAL ────────────────────────────────────────────────────────────────
// Centred dialog used for "Add student", "Invite teacher" and the quiz builder.
// Closes on Escape or a click on the backdrop, and locks page scroll while open.

import { useEffect, type ReactNode } from "react";
import { X } from "@phosphor-icons/react";

import { C, GhostButton, PrimaryButton, SERIF } from "@/components/kit";

export function FormModal({
  title,
  description,
  children,
  onClose,
  onSubmit,
  submitLabel,
  busy,
  error,
  wide,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
  onSubmit?: () => void;
  submitLabel?: string;
  busy?: boolean;
  error?: string | null;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        background: "rgba(24, 28, 18, 0.42)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "28px 16px",
        overflowY: "auto",
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit?.();
        }}
        style={{
          width: "100%",
          maxWidth: wide ? 720 : 520,
          background: C.card,
          borderRadius: 22,
          border: `1px solid ${C.lineSoft}`,
          boxShadow: "0 30px 70px rgba(24, 28, 18, 0.26)",
          padding: "22px 24px 24px",
          marginBottom: 24,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 18 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ margin: 0, fontFamily: SERIF, fontSize: 20, fontWeight: 500, letterSpacing: "-0.3px" }}>
              {title}
            </h2>
            {description ? (
              <p style={{ margin: "5px 0 0", fontSize: 12.5, color: C.muted, lineHeight: 1.6 }}>{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              border: `1px solid ${C.line}`,
              background: C.white,
              color: C.muted,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <X size={14} />
          </button>
        </div>

        <div style={{ display: "grid", gap: 14 }}>{children}</div>

        {error ? (
          <div
            role="alert"
            style={{
              marginTop: 14,
              background: "rgba(197, 48, 48, 0.08)",
              color: C.red,
              borderRadius: 12,
              padding: "10px 12px",
              fontSize: 12.5,
              lineHeight: 1.55,
            }}
          >
            {error}
          </div>
        ) : null}

        {onSubmit ? (
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <GhostButton onClick={onClose}>Cancel</GhostButton>
            <PrimaryButton type="submit" loading={busy} disabled={busy}>
              {submitLabel ?? "Save"}
            </PrimaryButton>
          </div>
        ) : null}
      </form>
    </div>
  );
}

/** Two inputs side by side on desktop, stacked on phones. */
export function FieldRow({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: 12,
      }}
    >
      {children}
    </div>
  );
}
