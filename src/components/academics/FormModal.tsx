// ── FORM MODAL ────────────────────────────────────────────────────────────────
// The console's form dialog: title, description, fields, an error line and a
// Cancel / submit pair. All the behaviour — portal, Escape, backdrop, focus
// trap, scroll lock — lives in the shared <Modal>, so every dialog in the
// product behaves the same.

import type { ReactNode } from "react";

import { C, GhostButton, PrimaryButton } from "@/components/kit";
import { FieldRow, Modal } from "@/components/ui/Modal";

export { FieldRow };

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
  extraActions,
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
  /** Buttons shown before Cancel, e.g. "Save as draft". */
  extraActions?: ReactNode;
}) {
  return (
    <Modal
      title={title}
      description={description}
      onClose={onClose}
      onSubmit={onSubmit}
      size={wide ? "lg" : "md"}
      footer={
        onSubmit ? (
          <>
            {extraActions}
            <GhostButton onClick={onClose}>Cancel</GhostButton>
            <PrimaryButton type="submit" loading={busy} disabled={busy}>
              {submitLabel ?? "Save"}
            </PrimaryButton>
          </>
        ) : undefined
      }
    >
      {children}
      {error ? (
        <div role="alert" className="nx-formerror" style={{ background: C.redWash, color: C.red }}>
          {error}
        </div>
      ) : null}
    </Modal>
  );
}
