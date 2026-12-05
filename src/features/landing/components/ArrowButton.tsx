import type { CSSProperties, ReactNode } from "react";
import { GREEN, GREEN_BRIGHT, OFF_WHITE } from "@/features/landing/lib/palette";

// ── ARROW BUTTON ──────────────────────────────────────────────────────────────
// The CTA from the reference, in the brand's green: a soft pill with the label
// on the left and an off-white tile holding a chevron on the right. On hover a
// second chevron enters from the left as the first one slides out to the right,
// the label nudges forward, and a brighter bar sweeps across the pill behind
// them — the same green shift the old buttons used on hover.

export function ArrowButton({
  children,
  onClick,
  reveal,
  style,
}: {
  children: ReactNode;
  onClick?: () => void;
  /** Opt into the page's scroll-reveal pass. */
  reveal?: "rise" | "fade";
  style?: CSSProperties;
}) {
  const vars = {
    "--nv-ab-bg": GREEN,
    "--nv-ab-fg": OFF_WHITE,
    "--nv-ab-tile": OFF_WHITE,
    "--nv-ab-tile-fg": GREEN,
    "--nv-ab-bar": GREEN_BRIGHT,
  } as CSSProperties;

  return (
    <button
      type="button"
      className="r-arrow-btn"
      onClick={onClick}
      data-reveal={reveal}
      style={{ ...vars, ...style }}
    >
      <span className="r-arrow-btn__bar" aria-hidden="true" />
      <span className="r-arrow-btn__label">{children}</span>
      <span className="r-arrow-btn__tile" aria-hidden="true">
        <Chevron className="r-arrow-btn__chev r-arrow-btn__chev--a" />
        <Chevron className="r-arrow-btn__chev r-arrow-btn__chev--b" />
      </span>
    </button>
  );
}

function Chevron({ className }: { className: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 3.5 10.5 8 6 12.5" />
    </svg>
  );
}
