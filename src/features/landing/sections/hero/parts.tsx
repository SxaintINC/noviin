import { OFF_WHITE } from "@/features/landing/lib/palette";

// Reusable text block placed left or right of the centered video
export function StageBlock({
  refEl,
  side,
  children,
}: {
  refEl: React.RefObject<HTMLDivElement | null>;
  side: "left" | "right";
  children: React.ReactNode;
}) {
  return (
    <div
      ref={refEl}
      className="r-stage-block"
      style={{
        position: "absolute",
        top: "50%",
        transform: "translateY(-50%)",
        [side]: "6%",
        maxWidth: 480,
        zIndex: 5,
        color: OFF_WHITE,
      }}
    >
      {children}
    </div>
  );
}

export function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2
      style={{
        fontSize: "clamp(36px, 4vw, 56px)",
        fontWeight: 500,
        color: OFF_WHITE,
        letterSpacing: "-1.8px",
        lineHeight: 1.06,
        margin: 0,
        marginBottom: 22,
      }}
    >
      {children}
    </h2>
  );
}

export function Body({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        fontSize: 16,
        color: "rgba(255,255,255,0.55)",
        lineHeight: 1.6,
        margin: 0,
        marginBottom: 32,
      }}
    >
      {children}
    </p>
  );
}

export function LogoStrip() {
  const logos: { src: string; alt: string; h: number; invert?: boolean }[] = [
    { src: "/images/waec.svg", alt: "WAEC", h: 36, invert: true },
    { src: "/images/neco.png", alt: "NECO", h: 36 },
    { src: "/images/jamb.png", alt: "JAMB", h: 36 },
  ];
  return (
    <div className="r-logostrip" style={{ marginTop: 44 }}>
      <div
        style={{
          fontSize: 11,
          letterSpacing: 2,
          fontWeight: 600,
          color: "rgba(255,255,255,0.4)",
          marginBottom: 14,
          textTransform: "uppercase",
        }}
      >
        Aligned with
      </div>
      <div
        style={{
          display: "flex",
          gap: 32,
          alignItems: "center",
          opacity: 0.75,
        }}
      >
        {logos.map((l) => (
          <img
            key={l.alt}
            src={l.src}
            alt={l.alt}
            style={{
              height: l.h,
              width: "auto",
              objectFit: "contain",
              // brightness(0) invert(1) recolours a single-tone SVG to white;
              // for full-colour PNG logos (NECO, JAMB), leave them as-is.
              filter: l.invert ? "brightness(0) invert(1) opacity(0.85)" : "none",
              transition: "opacity 0.2s",
            }}
          />
        ))}
      </div>
    </div>
  );
}
