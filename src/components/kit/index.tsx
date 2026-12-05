/* eslint-disable react-refresh/only-export-components -- design-kit files intentionally export tokens alongside components */
// ── AUTH DESIGN KIT ──────────────────────────────────────────────────────────
// Shared visual language for the authentication flow. Structure follows the
// stepped-form reference (top stepper, centered card, serif title + accent
// underline, 2-column fields, Previous/Next actions) while the surface styling
// follows the softer pastel reference: warm ivory canvas, borderless white
// cards with wide soft shadows, pill buttons with a black primary, pastel
// status chips, and a circle-check progress indicator.

import React from "react";
import { NoviinLoader } from "@/components/NoviinLoader";
import { NOVIIN_WORDMARK } from "@/lib/noviin-wordmark";
import {
  Check,
  X,
  Eye,
  EyeSlash,
  CaretLeft,
  CaretRight,
  CircleNotch,
  GoogleLogo,
  AppleLogo,
  WindowsLogo,
  GlobeIcon,
} from "@phosphor-icons/react";

export const C = {
  ink: "#16150F",
  paper: "#F4F3EE",
  card: "#FCFCFA",
  white: "#FFFFFF",
  green: "#5A7A3F",
  greenBright: "#6C8C4F",
  greenText: "#88A99A",
  greenWash: "#E4EDD9",
  blob: "#E9EAE0",
  line: "rgba(0,0,0,0.10)",
  lineSoft: "rgba(0,0,0,0.06)",
  muted: "rgba(0,0,0,0.52)",
  faint: "rgba(0,0,0,0.36)",
  stepIdle: "#E4E3DB",
  red: "#C05B5B",
  redWash: "#F9E3E3",
  amber: "#A8842C",
  amberWash: "#FAF0D7",
  greenDark: "#5A7A3F",
  greenDarkWash: "#E4EDD9",
  violet: "#7B6BB5",
  violetWash: "#ECE9F8",
  greenFg: "#F4F3EE",
} as const;

export const SERIF = "'Source Serif 4', 'Iowan Old Style', Georgia, serif";

// The one true product name. Change it here and it changes everywhere.
export const APP_NAME = "Noviin";

// ── LOGO ──────────────────────────────────────────────────────────────────────
// Noviin mark: the slatted sphere, clipped to its disc. The clip id is unique
// per instance so several marks can share a page without colliding.

function NoviinMarkGlyph() {
  const clip = `noviin-disc-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <circle cx="469" cy="480" r="259" />
        </clipPath>
      </defs>
      <g
        clipPath={`url(#${clip})`}
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinejoin="round"
      >
        <rect x="340" y="190" width="245" height="70" rx="14" />
        <rect x="200" y="295" width="275" height="26" rx="12" />
        <rect x="553" y="295" width="150" height="22" rx="11" />
        <path d="M200 351H388Q394 351 394 357V367Q394 373 400 373H585Q591 373 591 367V357Q591 351 597 351H740V391H200Z" />
        <path d="M200 424H343Q349 424 349 430V437Q349 443 355 443H655Q661 443 661 437V430Q661 424 667 424H740V460H200Z" />
        <path d="M200 508H360Q368 508 372 514L378 520H678Q684 520 684 514V502Q684 496 690 496H740V532H200Z" />
        <path d="M200 566H288Q294 566 294 572V576Q294 582 300 582H404Q410 582 410 588V593Q410 599 416 599H590Q596 599 596 593V572Q596 566 602 566H740V607H200Z" />
        <rect x="561" y="630" width="150" height="22" rx="11" />
        <path d="M200 648H368Q374 648 374 654V662Q374 668 380 668H508A6 6 0 0 1 508 680H200Z" />
        <rect x="355" y="713" width="235" height="80" rx="14" />
      </g>
    </>
  );
}

export function NoviinMark({ size = 30, color = C.ink }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="205 216 528 528"
      role="img"
      aria-label="Noviin"
      style={{ color }}
    >
      <NoviinMarkGlyph />
    </svg>
  );
}

// Full lockup: mark plus the "noviin" wordmark, drawn in the same 666×200
// frame as public/noviin-lockup.svg so it inherits the current text colour.
export function NoviinLogo({
  height = 22,
  color = C.ink,
}: { height?: number; color?: string }) {
  const width = (height * 666) / 200;
  return (
    <svg
      width={width}
      height={height}
      viewBox="-6 -50 666 200"
      role="img"
      aria-label={APP_NAME}
      style={{ color, display: "block" }}
    >
      <g transform="translate(95 50) scale(0.3668) translate(-469 -480)">
        <NoviinMarkGlyph />
      </g>
      <path transform="translate(262 0)" fill="currentColor" fillRule="evenodd" d={NOVIIN_WORDMARK} />
    </svg>
  );
}

export function Logo({ color = C.ink, size = 20 }: { color?: string; size?: number }) {
  const dark = color.toLowerCase() === C.ink.toLowerCase() || color.toLowerCase() === "#0a0a0a";
  return (
    <img
      src="/noviin-lockup.svg"
      alt={APP_NAME}
      style={{
        display: "block",
        width: size * 6,
        height: "auto",
        filter: dark ? "brightness(0)" : "none",
      }}
    />
  );
}

// ── SHELL ─────────────────────────────────────────────────────────────────────
// Single-column page: logo pinned top-left, repeated brand marks behind,
// centered content column. No split-screen brand panel.

export function AuthShell({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div
      style={{
        height: "100dvh",
        background: C.paper,
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        color: C.ink,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* One oversized brand mark peeks in from the bottom-left edge. */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          left: "-290px",
          bottom: "-330px",
          opacity: 0.055,
          pointerEvents: "none",
        }}
      >
        <NoviinMark size={860} color={C.ink} />
      </div>

      {/* Centered content column */}
      <div
        style={{
          position: "relative",
          maxWidth: 760,
          height: "100dvh",
          margin: "0 auto",
          padding: "6px 24px 24px",
          overflowY: "auto",
          scrollbarWidth: "none",
        }}
      >
        {children}
      </div>
      {/* {footer && (
        <div
          aria-label="Account and policy links"
          style={{
            position: "absolute",
            zIndex: 2,
            left: 24,
            right: 24,
            bottom: 18,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 26,
            pointerEvents: "none",
          }}
        >
          <div style={{ pointerEvents: "auto" }}>{footer}</div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 22,
              color: C.muted,
              fontSize: 13,
              pointerEvents: "auto",
            }}
          >
            <span>Privacy &amp; Terms</span>
            <span>Contact Us</span>
            <span><GlobeIcon size={19} />

 Change region</span>
          </div>
        </div>
      )} */}

      {footer && (
  <div
    aria-label="Account and policy links"
    style={{
      position: "absolute",
      zIndex: 2,
      left: 24,
      right: 24,
      bottom: 18,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 26,
      pointerEvents: "none",
    }}
  >
    <div style={{ pointerEvents: "auto" }}>
      {footer}
    </div>

    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 22,
        color: C.muted,
        fontSize: 13,
        pointerEvents: "auto",
      }}
    >
      <span>Privacy &amp; Terms</span>
      <span>Contact Us</span>

      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <GlobeIcon size={19} />
        Change region
      </span>
    </div>
  </div>
)}
    </div>
  );
}

// ── CARD ──────────────────────────────────────────────────────────────────────
// Reference treatment: borderless near-white surface, big radius, wide soft
// shadow that barely lifts it off the ivory canvas.

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.lineSoft}`,
        borderRadius: 24,
        padding: "44px clamp(24px, 5vw, 56px) 40px",
        boxShadow: "0 30px 70px rgba(30, 35, 20, 0.07), 0 4px 16px rgba(30, 35, 20, 0.03)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ── FORM TITLE ────────────────────────────────────────────────────────────────
// Centered serif heading with the short accent underline from the reference.

export function FormTitle({
  children,
  subtitle,
}: {
  children: React.ReactNode;
  subtitle?: string;
}) {
  return (
    <div
      style={{
        textAlign: "center",
        marginBottom: 30,
      }}
    >
      <h2
        style={{
          fontFamily: SERIF,
          fontSize: "clamp(26px, 3.4vw, 34px)",
          fontWeight: 500,
          letterSpacing: "-0.6px",
          margin: 0,
          marginBottom: 14,
          color: C.ink,
        }}
      >
        {children}
      </h2>
      <div
        style={{
          width: 74,
          height: 2,
          background: C.green,
          margin: "0 auto",
          opacity: 0.7,
        }}
      />
      {subtitle && (
        <p
          style={{
            fontSize: 14,
            color: C.muted,
            margin: "14px auto 0",
            maxWidth: 420,
            lineHeight: 1.55,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

// ── STEP PROGRESS INDICATOR ───────────────────────────────────────────────────
// Circle-check stepper from the reference: completed steps are soft sage
// discs with a green check, the current step is a white disc with a dark ring
// and ink numeral, upcoming steps are faint outlined discs. Thin connectors,
// labels underneath. Sits at the top of the page, above the card.

export function StepProgress({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <div
      className="auth-stepper"
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        marginBottom: 34,
        padding: "6px 8px 0",
      }}
    >
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        const isLast = i === steps.length - 1;
        return (
          <div
            key={label}
            style={{
              display: "flex",
              alignItems: "flex-start",
              flex: isLast ? "0 0 auto" : 1,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 9,
                minWidth: 86,
              }}
            >
              {/* Circle */}
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14.5,
                  fontWeight: 500,
                  color: done ? C.green : active ? C.ink : C.faint,
                  background: done ? C.greenWash : C.white,
                  border: active ? `1.5px solid ${C.ink}` : `1px solid ${done ? C.greenWash : C.line}`,
                  boxShadow: active
                    ? "0 0 0 5px rgba(22, 21, 15, 0.05)"
                    : done
                      ? "none"
                      : "inset 0 0 0 4px rgba(255,255,255,0.6)",
                  transition: "all 0.3s ease",
                }}
              >
                {done ? <Check size={16} weight="bold" color={C.green} /> : i + 1}
              </div>
              {/* Label */}
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: active ? 700 : 500,
                  letterSpacing: "1.1px",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  color: done ? C.green : active ? C.ink : C.faint,
                  transition: "color 0.3s ease",
                }}
              >
                {label}
              </span>
            </div>
            {/* Connector */}
            {!isLast && (
              <div
                style={{
                  flex: 1,
                  height: 1,
                  borderRadius: 2,
                  marginTop: 20,
                  margin: "20px 14px 0",
                  background: done ? C.green : C.line,
                  transition: "background 0.3s ease",
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── TEXT FIELD ────────────────────────────────────────────────────────────────
// Reference treatment: small quiet label above a soft-bordered white box.

export function TextField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  hint,
  autoComplete,
  clearable,
}: {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  autoComplete?: string;
  clearable?: boolean;
}) {
  const [focused, setFocused] = React.useState(false);
  const [show, setShow] = React.useState(false);
  const isPassword = type === "password";

  const borderColor = error ? C.red : focused ? C.green : C.line;

  return (
    <label style={{ display: "block" }}>
      <div
        style={{
          fontSize: 12.5,
          fontWeight: 500,
          color: error ? C.red : C.muted,
          marginBottom: 7,
        }}
      >
        {label}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          border: `1px solid ${borderColor}`,
          background: C.white,
          borderRadius: 14,
          padding: "0 14px",
          transition: "border-color 0.2s ease, box-shadow 0.2s ease",
          boxShadow: focused ? "0 0 0 3px rgba(90, 122, 63, 0.12)" : "none",
        }}
      >
        <input
          name={name}
          type={isPassword && show ? "text" : type}
          value={value}
          autoComplete={autoComplete}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width: "100%",
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 14.5,
            fontWeight: 500,
            color: C.ink,
            padding: "13px 0",
            fontFamily: "inherit",
          }}
        />
        {clearable && !isPassword && value && (
          <button
            type="button"
            aria-label="Clear field"
            onClick={(e) => {
              e.preventDefault();
              onChange?.("");
            }}
            style={{
              background: "rgba(0,0,0,0.07)",
              border: "none",
              borderRadius: "50%",
              width: 20,
              height: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: C.muted,
              flexShrink: 0,
              padding: 0,
            }}
          >
            <X size={10} weight="bold" />
          </button>
        )}
        {isPassword && (
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={(e) => {
              e.preventDefault();
              setShow((v) => !v);
            }}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: C.faint,
              display: "flex",
              padding: 4,
            }}
          >
            {show ? <EyeSlash size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>
      {(error || hint) && (
        <div
          style={{
            fontSize: 12.5,
            marginTop: 6,
            marginLeft: 2,
            color: error ? C.red : C.faint,
          }}
        >
          {error || hint}
        </div>
      )}
    </label>
  );
}

// ── SELECT FIELD ──────────────────────────────────────────────────────────────
// Native select styled like the text fields ("---Please Select---" affordance).

export function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  placeholder = "---Please Select---",
  error,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
  error?: string;
}) {
  return (
    <label style={{ display: "block" }}>
      <div
        style={{
          fontSize: 12.5,
          fontWeight: 500,
          color: error ? C.red : C.muted,
          marginBottom: 7,
        }}
      >
        {label}
      </div>
      <div
        style={{
          position: "relative",
          border: `1px solid ${error ? C.red : C.line}`,
          borderRadius: 14,
          background: C.white,
          transition: "border-color 0.2s ease, box-shadow 0.2s ease",
        }}
      >
        <select
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "100%",
            appearance: "none",
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 14.5,
            fontWeight: 500,
            color: value ? C.ink : C.faint,
            padding: "13px 38px 13px 14px",
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <svg
          style={{
            position: "absolute",
            right: 14,
            top: "50%",
            transform: "translateY(-50%)",
            pointerEvents: "none",
            color: C.muted,
          }}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {error && (
        <div style={{ fontSize: 12.5, marginTop: 6, marginLeft: 2, color: C.red }}>{error}</div>
      )}
    </label>
  );
}



// ── BUTTONS ───────────────────────────────────────────────────────────────────
// Reference treatment: fully rounded pill buttons; black is the primary,
// white-with-soft-border is the secondary.

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled,
  loading,
  full,
  style,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  loading?: boolean;
  full?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        width: full ? "100%" : undefined,
        background: C.ink,
        color: "#FCFCFA",
        border: "none",
        borderRadius: 999,
        padding: "13px 26px",
        fontSize: 14,
        fontWeight: 600,
        letterSpacing: "0.2px",
        fontFamily: "inherit",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled || loading ? 0.55 : 1,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        transition: "transform 0.2s ease, opacity 0.2s ease",
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) e.currentTarget.style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {loading && <ButtonLoader size={14} color="#FCFCFA" />}
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  type = "button",
  full,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  full?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      style={{
        width: full ? "100%" : undefined,
        background: C.white,
        border: `1px solid ${C.line}`,
        borderRadius: 999,
        padding: "13px 26px",
        color: C.ink,
        fontSize: 14,
        fontWeight: 600,
        letterSpacing: "0.2px",
        fontFamily: "inherit",
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        transition: "background 0.2s ease",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.035)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = C.white)}
    >
      {children}
    </button>
  );
}

// Previous / Next pair from the reference: white "previous", black "next",
// right-aligned at the bottom of the card.

export function StepNav({
  onBack,
  onNext,
  backLabel = "Previous",
  nextLabel = "Next",
  loading,
  showBack = true,
}: {
  onBack?: () => void;
  onNext?: () => void;
  backLabel?: string;
  nextLabel?: string;
  loading?: boolean;
  showBack?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        gap: 12,
        marginTop: 30,
      }}
      className="auth-stepnav"
    >
      {showBack && (
        <GhostButton onClick={onBack}>
          <CaretLeft size={14} weight="bold" />
          {backLabel}
        </GhostButton>
      )}
      <PrimaryButton type={onNext ? "button" : "submit"} onClick={onNext} loading={loading}>
        {nextLabel}
        {!loading && <CaretRight size={14} weight="bold" />}
      </PrimaryButton>
    </div>
  );
}

export function Spinner({ size = 16, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <CircleNotch
      size={size}
      color={color}
      style={{ animation: "authspin 0.8s linear infinite", flexShrink: 0 }}
    />
  );
}

// ── BUTTON LOADER ─────────────────────────────────────────────────────────────
// Clean CSS ring spinner used inside PrimaryButton while a submission is in
// flight. Small enough to sit beside button text without crowding it.

export function ButtonLoader({ size = 14, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        border: `2px solid rgba(255, 255, 255, 0.35)`,
        borderTop: `2px solid ${color}`,
        borderRadius: "50%",
        animation: "buttonSpin 0.6s linear infinite",
      }}
    />
  );
}

// ── PAGE LOADER ───────────────────────────────────────────────────────────────
// Full-screen overlay for operations that are taking long (network trouble):
// pulsing mark, spinner, and rotating status text so the wait feels
// intentional — "recording your progress…", "reaching the servers…".

export function PageLoader({ messages }: { messages: string[] }) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    const t = window.setInterval(() => setI((v) => (v + 1) % messages.length), 2200);
    return () => window.clearInterval(t);
  }, [messages.length]);
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        background: "rgba(244, 243, 238, 0.9)",
        backdropFilter: "blur(6px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
      }}
    >
      <NoviinLoader size={118} color={C.ink} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          color: C.ink,
          fontSize: 15,
          fontWeight: 600,
        }}
      >
        <Spinner size={17} color={C.green} />
        <span key={i} style={{ animation: "nexusfade 0.45s ease" }}>
          {messages[Math.min(i, messages.length - 1)]}
        </span>
      </div>
      <style>
        {"@keyframes nexusfade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}"}
      </style>
    </div>
  );
}

// ── SKELETON ────────────────────────────────────────────────────────────────────
// The placeholder that follows the loader: same surfaces as the real content,
// shimmering until the data is ready. Login and signup fade into a form
// skeleton; the dashboard fades into its own console skeleton.

export function Skeleton({
  width = "100%",
  height = 12,
  radius = 10,
  style,
}: {
  width?: number | string;
  height?: number | string;
  radius?: number;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className="nx-skel"
      aria-hidden
      style={{ width, height, borderRadius: radius, flexShrink: 0, ...style }}
    />
  );
}

// Stand-in for the login / signup form while the page settles.
export function AuthFormSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading form"
      style={{ maxWidth: 460, margin: "0 auto", paddingTop: "9vh" }}
    >
      <Skeleton width={26} height={26} radius={13} style={{ margin: "0 auto 26px" }} />
      <Skeleton width="66%" height={26} radius={8} style={{ margin: "0 auto" }} />
      <Skeleton width="44%" height={20} radius={8} style={{ margin: "12px auto 34px" }} />

      <Skeleton width={92} height={11} radius={6} style={{ marginBottom: 9 }} />
      <Skeleton height={46} radius={12} style={{ marginBottom: 18 }} />
      <Skeleton height={44} radius={999} />

      <div style={{ display: "flex", alignItems: "center", gap: 14, margin: "26px 0 20px" }}>
        <Skeleton height={1} radius={0} style={{ flex: 1 }} />
        <Skeleton width={92} height={10} radius={5} />
        <Skeleton height={1} radius={0} style={{ flex: 1 }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Skeleton height={44} radius={999} />
        <Skeleton height={44} radius={999} />
      </div>
    </div>
  );
}

// ── AUTH LOADER ────────────────────────────────────────────────────────────────
// Used on login/signup when an operation takes longer than expected.

export function AuthLoader() {
  const css = (obj: Record<string, string | number>) => obj as React.CSSProperties;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        background: "rgba(244, 243, 238, 0.95)",
        backdropFilter: "blur(6px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="190 201 558 558"
        width="96"
        height="96"
        color={C.ink}
        role="img"
        aria-label="Loading Noviin"
        style={{ overflow: "visible" }}
      >
        <style>{`
          .s,.g{animation-duration:3.4s;animation-iteration-count:infinite;animation-fill-mode:backwards;animation-delay:calc(var(--i)*.085s)}
          .s{animation-name:flow;animation-timing-function:linear}
          .g{animation-name:glint}
          .s>*{fill:currentColor;stroke:currentColor;stroke-width:6;stroke-linejoin:round}
          @keyframes flow{
            0%{transform:translateX(var(--d));opacity:0;animation-timing-function:cubic-bezier(.16,1,.3,1)}
            24%,66%{transform:translateX(0);opacity:1;animation-timing-function:cubic-bezier(.7,0,.84,0)}
            90%,100%{transform:translateX(calc(var(--d)*-1));opacity:0}
          }
          @keyframes glint{
            0%,34%{opacity:1} 44%{opacity:.35} 54%,100%{opacity:1}
          }
          @media (prefers-reduced-motion:reduce){.s{animation:none}.g{animation-duration:6.8s}}
        `}</style>
        <defs>
          <clipPath id="disc">
            <circle cx="469" cy="480" r="259" />
          </clipPath>
        </defs>
        <g clipPath="url(#disc)">
          <g className="g" style={css({ "--i": 0 })}>
            <g className="s" style={css({ "--i": 0, "--d": "420px" })}>
              <rect x="340" y="190" width="245" height="70" rx="14" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 1 })}>
            <g className="s" style={css({ "--i": 1, "--d": "-420px" })}>
              <rect x="200" y="295" width="275" height="26" rx="12" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 2 })}>
            <g className="s" style={css({ "--i": 2, "--d": "420px" })}>
              <rect x="553" y="295" width="150" height="22" rx="11" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 3 })}>
            <g className="s" style={css({ "--i": 3, "--d": "-420px" })}>
              <path d="M200 351H388Q394 351 394 357V367Q394 373 400 373H585Q591 373 591 367V357Q591 351 597 351H840V391H200Z" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 4 })}>
            <g className="s" style={css({ "--i": 4, "--d": "420px" })}>
              <path d="M200 424H343Q349 424 349 430V437Q349 443 355 443H655Q661 443 661 437V430Q661 424 667 424H840V460H200Z" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 5 })}>
            <g className="s" style={css({ "--i": 5, "--d": "-420px" })}>
              <path d="M200 508H360Q368 508 372 514L378 520H678Q684 520 684 514V502Q684 496 690 496H840V532H200Z" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 6 })}>
            <g className="s" style={css({ "--i": 6, "--d": "420px" })}>
              <path d="M200 566H288Q294 566 294 572V576Q294 582 300 582H404Q410 582 410 588V593Q410 599 416 599H590Q596 599 596 593V572Q596 566 602 566H840V607H200Z" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 7 })}>
            <g className="s" style={css({ "--i": 7, "--d": "-420px" })}>
              <rect x="561" y="630" width="150" height="22" rx="11" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 8 })}>
            <g className="s" style={css({ "--i": 8, "--d": "420px" })}>
              <path d="M200 648H368Q374 648 374 654V662Q374 668 380 668H508A6 6 0 0 1 508 680H200Z" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 9 })}>
            <g className="s" style={css({ "--i": 9, "--d": "-420px" })}>
              <rect x="355" y="713" width="235" height="80" rx="14" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

// ── ANIMATED CHECK ───────────────────────────────────────────────────────────
// Success moment: the ring draws itself, then the tick draws in while the
// whole badge pops. Pure CSS/SVG — plays every time it mounts.

export function AnimatedCheck({ size = 80 }: { size?: number }) {
  const R = 30;
  const CIRC = 2 * Math.PI * R;
  const CHECK_LEN = 42;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: C.greenWash,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        animation: "nexuspop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both",
      }}
    >
      <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 76 76" fill="none" aria-hidden>
        <circle
          cx="38"
          cy="38"
          r={R}
          stroke={C.green}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC}
          style={{ animation: "nexusdraw 0.7s ease-out 0.15s forwards" }}
        />
        <path
          d="M24 39.5 34 49 52 29"
          stroke={C.green}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={CHECK_LEN}
          strokeDashoffset={CHECK_LEN}
          style={{ animation: "nexusdraw 0.45s ease-out 0.8s forwards" }}
        />
      </svg>
      <style>
        {"@keyframes nexusdraw{to{stroke-dashoffset:0}}@keyframes nexuspop{0%{transform:scale(0.5);opacity:0}60%{transform:scale(1.06);opacity:1}100%{transform:scale(1);opacity:1}}"}
      </style>
    </div>
  );
}

// ── STATUS PILL ───────────────────────────────────────────────────────────────
// Pastel chip with a small glyph, like the status badges in the reference UI.

export function StatusPill({
  tone = "green",
  children,
  icon,
}: {
  tone?: "green" | "amber" | "red" | "violet";
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  const tones: Record<string, { bg: string; fg: string }> = {
    green: { bg: C.greenDarkWash, fg: C.greenDark },
    amber: { bg: C.amberWash, fg: C.amber },
    red: { bg: C.redWash, fg: C.red },
    violet: { bg: C.violetWash, fg: C.violet },
  };
  const t = tones[tone];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        background: t.bg,
        color: t.fg,
        borderRadius: 999,
        padding: "5px 13px",
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {icon}
      {children}
    </span>
  );
}

// ── TIP BANNER ────────────────────────────────────────────────────────────────
// Soft amber helper box, like the signup tip in the reference.

export function TipBanner({
  children,
  action,
  onAction,
}: {
  children: React.ReactNode;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div
      style={{
        position: "relative",
        background: "#FFF3BF",
        border: "1px solid #F0E2A1",
        borderRadius: 7,
        padding: "13px 14px",
        fontSize: 13,
        color: "#5D4A18",
        fontWeight: 500,
        lineHeight: 1.45,
      }}
    >
      <span
        aria-hidden
        style={{
          position: "absolute",
          left: 22,
          top: -7,
          width: 12,
          height: 12,
          background: "#FFF3BF",
          borderLeft: "1px solid #F0E2A1",
          borderTop: "1px solid #F0E2A1",
          transform: "rotate(45deg)",
        }}
      />
      <span style={{ position: "relative" }}>{children}</span>
      {action && (
        <button
          type="button"
          onClick={onAction}
          style={{
            display: "block",
            marginTop: 4,
            padding: 0,
            border: 0,
            background: "transparent",
            color: "#1264A3",
            fontSize: 12,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          {action}
        </button>
      )}
    </div>
  );
}

// ── CHECKBOX ──────────────────────────────────────────────────────────────────

export function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        cursor: "pointer",
        fontSize: 13.5,
        color: C.muted,
        lineHeight: 1.45,
        userSelect: "none",
      }}
    >
      <span
        onClick={(e) => {
          e.preventDefault();
          onChange(!checked);
        }}
        style={{
          flexShrink: 0,
          width: 19,
          height: 19,
          borderRadius: 7,
          border: `1px solid ${checked ? C.green : C.line}`,
          background: checked ? C.greenWash : C.white,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.15s ease",
          marginTop: 1,
        }}
      >
        {checked && <Check size={12} weight="bold" color={C.green} />}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
      />
      <span>{children}</span>
    </label>
  );
}

// ── SOCIAL ROW ────────────────────────────────────────────────────────────────

export function SocialButtons({
  busy = null,
  onSelect,
}: {
  busy?: string | null;
  onSelect?: (provider: "google" | "apple") => void;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      <SocialButton
        loading={busy === "google"}
        disabled={busy != null && busy !== "google"}
        onClick={() => onSelect?.("google")}
      >
        <GoogleGlyph />
        Google
      </SocialButton>
      <SocialButton
        loading={busy === "apple"}
        disabled={busy != null && busy !== "apple"}
        onClick={() => onSelect?.("apple")}
      >
        <AppleGlyph />
        Apple
      </SocialButton>
    </div>
  );
}

export function SocialButton({
  children,
  onClick,
  loading,
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        background: C.white,
        border: `1px solid ${C.line}`,
        borderRadius: 999,
        padding: "12px 18px",
        color: C.ink,
        fontSize: 13.5,
        fontWeight: 600,
        fontFamily: "inherit",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled || loading ? 0.6 : 1,
        transition: "background 0.2s ease, opacity 0.2s ease",
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) e.currentTarget.style.background = "rgba(0,0,0,0.035)";
      }}
      onMouseLeave={(e) => (e.currentTarget.style.background = C.white)}
    >
      {loading ? <Spinner size={16} color={C.green} /> : children}
    </button>
  );
}

export function Divider() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        color: C.faint,
        fontSize: 12.5,
        margin: "20px 0",
      }}
    >
      <span style={{ flex: 1, height: 1, background: C.lineSoft }} />
      OR SIGN IN WITH
      <span style={{ flex: 1, height: 1, background: C.lineSoft }} />
    </div>
  );
}

export function GoogleGlyph() {
  return <GoogleLogo size={16} />;
}

export function MicrosoftGlyph() {
  return <WindowsLogo size={15} />;
}

export function AppleGlyph() {
  return <AppleLogo size={16} />;
}

// ── SHARED FORM GRID ──────────────────────────────────────────────────────────
// Two-column field grid on desktop, single column on mobile (reference layout).

export function FieldGrid({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="auth-fieldgrid"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "18px 22px",
      }}
    >
      {children}
    </div>
  );
}

export const AUTH_CSS = `
  @media (max-width: 640px) {
    .auth-fieldgrid { grid-template-columns: 1fr !important; }
    .auth-stepper { flex-wrap: wrap; row-gap: 14px; }
  }
`;
