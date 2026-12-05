// ── MODAL ─────────────────────────────────────────────────────────────────────
// The one dialog primitive for the console. Portal to <body>, backdrop click and
// Escape to close, focus moved into the panel and restored on close, Tab kept
// inside, page scroll locked. Pass `onSubmit` to make the panel a form, then a
// submit button in the footer (or anywhere inside) can submit it.
//
//   <Modal title="Add student" onClose={close} onSubmit={save} footer={…}>…</Modal>
//
// For a plain confirmation or preview, leave `onSubmit` out.

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "@phosphor-icons/react";

import "./modal.css";

export type ModalSize = "sm" | "md" | "lg" | "xl";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const WIDTHS: Record<ModalSize, number> = { sm: 400, md: 540, lg: 720, xl: 940 };

export function Modal({
  title,
  description,
  children,
  footer,
  onClose,
  onSubmit,
  size = "md",
  label,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  onSubmit?: () => void;
  size?: ModalSize;
  /** Accessible label override when the title is not descriptive enough. */
  label?: string;
}) {
  const panelRef = useRef<HTMLFormElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const body = document.body;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

    const focusables = () =>
      Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (element) => element.offsetParent !== null || element === document.activeElement,
      );

    // Land on the first field when there is one, otherwise on the panel itself,
    // so keyboard users are never left behind on the page underneath. The
    // close button is skipped: it sits before the fields in DOM order.
    const field = panelRef.current?.querySelector<HTMLElement>(
      'input:not([type="hidden"]), select, textarea',
    );
    (field ?? panelRef.current)?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      const active = document.activeElement;
      if (!event.shiftKey && active === lastItem) {
        event.preventDefault();
        firstItem.focus();
      } else if (event.shiftKey && (active === firstItem || active === panelRef.current)) {
        event.preventDefault();
        lastItem.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  const heading = (
    <div className="nx-modal-head">
      <div className="nx-modal-heading">
        <h2 id={titleId} className="nx-modal-title">
          {title}
        </h2>
        {description ? (
          <p id={descriptionId} className="nx-modal-desc">
            {description}
          </p>
        ) : null}
      </div>
      <button type="button" className="nx-modal-close" onClick={onClose} aria-label="Close">
        <X size={15} weight="bold" />
      </button>
    </div>
  );

  return createPortal(
    <div
      className="nx-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        ref={panelRef}
        className="nx-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        aria-label={label}
        tabIndex={-1}
        style={{ maxWidth: WIDTHS[size] }}
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit?.();
        }}
      >
        {heading}
        <div className="nx-modal-body">{children}</div>
        {footer ? <div className="nx-modal-foot">{footer}</div> : null}
      </form>
    </div>,
    document.body,
  );
}

/** Two inputs side by side on desktop, stacked on phones. */
export function FieldRow({ children }: { children: ReactNode }) {
  return <div className="nx-fieldrow">{children}</div>;
}
