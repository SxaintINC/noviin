import { BLACK, OFF_WHITE } from "@/features/landing/lib/palette";
import { useIsMobile } from "@/features/landing/lib/use-is-mobile";
import { CAP_ICONS } from "@/features/landing/sections/capabilities/data";
import { CAPS } from "@/features/landing/sections/capabilities/caps";
import { CapContent } from "@/features/landing/sections/capabilities/mockups";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/features/landing/lib/gsap";
import UserCursor from "@/components/originkit/ui/UserCursor";
import type { CapKey } from "@/features/landing/sections/capabilities/data";

export function Capabilities() {
  const [active, setActive] = useState<CapKey>("records");
  const [overflowOpen, setOverflowOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const overflowRef = useRef<HTMLDivElement>(null);
  const cap = CAPS.find((c) => c.key === active)!;
  const isMobile = useIsMobile();

  const activeIdx = CAPS.findIndex((c) => c.key === active);
  // On mobile: show first 2 + active (or first 3 if active is in first 2),
  // then push the remaining tabs into a "⋯" overflow menu.
  const visibleIdxs = isMobile
    ? activeIdx < 2
      ? [0, 1, 2]
      : [0, 1, activeIdx]
    : CAPS.map((_, i) => i);
  const hiddenIdxs = isMobile
    ? CAPS.map((_, i) => i).filter((i) => !visibleIdxs.includes(i))
    : [];

  // Quick crossfade on tab switch
  useEffect(() => {
    if (!cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { opacity: 0.0, y: 14 },
      { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }
    );
  }, [active]);

  // Close the overflow dropdown on outside click + Escape
  useEffect(() => {
    if (!overflowOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (overflowRef.current && !overflowRef.current.contains(e.target as Node)) {
        setOverflowOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOverflowOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [overflowOpen]);

  // Reset overflow open state when switching tabs
  useEffect(() => {
    setOverflowOpen(false);
  }, [active]);

  return (
    <UserCursor
      name="Guest"
      color="#0A0A0A"
      textColor="#FFFFFF"
      arrow={(color: string) => (
        <svg width="31" height="31" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M5 3 L23 14 L14 16 L11 24 Z"
            fill={color}
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      )}
      classNames={{
        root: "r-capabilities-usercursor",
        label: "r-capabilities-usercursor-label",
      }}
      style={{ width: "100%", height: "auto", minWidth: 0, minHeight: 0, overflow: "visible" }}
    >
      <section
        style={{
          background: BLACK,
          padding: "72px 5% 100px",
          color: OFF_WHITE,
        }}
      >
      {/* Pill tab bar */}
      <div
        className="r-cap-pills"
        data-reveal="rise"
        style={{ display: "flex", justifyContent: "center", marginBottom: 32, position: "relative" }}
      >
        <div
          ref={overflowRef}
          style={{
            display: "inline-flex",
            flexWrap: "wrap",
            justifyContent: "center",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 999,
            padding: 5,
            columnGap: 2,
            rowGap: 4,
            position: "relative",
            maxWidth: "100%",
          }}
        >
          {visibleIdxs.map((i) => {
            const c = CAPS[i];
            const on = c.key === active;
            return (
              <button
                key={c.key}
                onClick={() => setActive(c.key)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "9px 16px",
                  borderRadius: 999,
                  border: "none",
                  background: on ? "rgba(255,255,255,0.08)" : "transparent",
                  color: on ? OFF_WHITE : "rgba(255,255,255,0.5)",
                  fontSize: 13.5,
                  fontWeight: 500,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  transition: "color 0.2s, background 0.2s",
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={(e) => {
                  if (!on) e.currentTarget.style.color = OFF_WHITE;
                }}
                onMouseLeave={(e) => {
                  if (!on) e.currentTarget.style.color = "rgba(255,255,255,0.5)";
                }}
              >
                <span style={{ display: "inline-flex" }}>{CAP_ICONS[c.key]}</span>
                {c.label}
              </button>
            );
          })}

          {hiddenIdxs.length > 0 && (
            <button
              onClick={() => setOverflowOpen((v) => !v)}
              aria-label="More options"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                padding: "9px 14px",
                borderRadius: 999,
                border: "none",
                background: overflowOpen ? "rgba(255,255,255,0.08)" : "transparent",
                color: overflowOpen ? OFF_WHITE : "rgba(255,255,255,0.5)",
                fontSize: 18,
                fontWeight: 600,
                letterSpacing: 1,
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "color 0.2s, background 0.2s",
              }}
            >
              <span style={{ lineHeight: 0.5, transform: "translateY(-3px)" }}>…</span>
            </button>
          )}

          {overflowOpen && hiddenIdxs.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                right: 0,
                background: "rgba(20,21,26,0.96)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 18,
                padding: 6,
                boxShadow: "0 18px 38px rgba(0,0,0,0.5)",
                display: "flex",
                flexDirection: "column",
                gap: 2,
                zIndex: 30,
                minWidth: 180,
              }}
            >
              {hiddenIdxs.map((i) => {
                const c = CAPS[i];
                return (
                  <button
                    key={c.key}
                    onClick={() => {
                      setActive(c.key);
                      setOverflowOpen(false);
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "11px 16px",
                      borderRadius: 12,
                      border: "none",
                      background: "transparent",
                      color: "rgba(255,255,255,0.78)",
                      fontSize: 14,
                      fontWeight: 500,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      textAlign: "left",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "rgba(255,255,255,0.06)")
                    }
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <span style={{ display: "inline-flex" }}>{CAP_ICONS[c.key]}</span>
                    {c.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Coloured card */}
      <div
        ref={cardRef}
        className="r-cap-card"
        data-reveal="clip"
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          background: cap.bg,
          borderRadius: 26,
          padding: "70px 60px",
          position: "relative",
          minHeight: 520,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          transition: "background 0.5s ease",
        }}
      >
        {/* Subtle organic background lines */}
        <svg
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid slice"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            opacity: 0.18,
            pointerEvents: "none",
          }}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={`M -50 ${80 + i * 110} Q 250 ${60 + i * 110 + (i % 2) * 40} 500 ${100 + i * 110} T 1050 ${90 + i * 110}`}
              fill="none"
              stroke="rgba(0,0,0,0.6)"
              strokeWidth="1.2"
            />
          ))}
        </svg>

        <div style={{ position: "relative", zIndex: 2, width: "100%" }}>
          <CapContent k={active} />
        </div>
      </div>

      {/* Heading + description below the card */}
      <div
        className="r-cap-meta"
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          marginTop: 60,
          display: "grid",
          gridTemplateColumns: "minmax(220px, 280px) 1fr",
          gap: 80,
          alignItems: "start",
        }}
      >
        <h3
          data-reveal="rise"
          style={{
            fontSize: 36,
            fontWeight: 600,
            letterSpacing: "-1px",
            margin: 0,
            color: OFF_WHITE,
            fontFamily: "'Source Serif 4', 'Iowan Old Style', Georgia, 'Times New Roman', serif",
          }}
        >
          {cap.heading}
        </h3>
        <p
          data-reveal="rise"
          style={{
            fontSize: 17,
            color: "rgba(255,255,255,0.6)",
            lineHeight: 1.55,
            margin: 0,
          }}
        >
          {cap.desc}
        </p>
      </div>
      </section>
    </UserCursor>
  );
}
