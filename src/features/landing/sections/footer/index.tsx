import { OFF_WHITE } from "@/features/landing/lib/palette";
import { ArrowButton } from "@/features/landing/components/ArrowButton";
import { Keycap } from "@/features/landing/sections/footer/Keycap";
import { LanguageSwitcher } from "@/features/landing/sections/footer/LanguageSwitcher";
import { NoviinMark } from "@/components/kit";
import { InstagramLogo, LinkedinLogo, XLogo, YoutubeLogo } from "@phosphor-icons/react";

// ── FOOTER ────────────────────────────────────────────────────────────────────

export function Footer() {
  const linkCols = [
    {
      h: "Resources",
      links: [
        { label: "Mobile", badge: "New" },
        { label: "Manifesto" },
        { label: "Press" },
        { label: "Bug Bounty" },
      ],
    },
    {
      h: "Support",
      links: [{ label: "Help Center" }, { label: "Contact Us" }],
    },
    {
      h: "Legal",
      links: [
        { label: "Privacy Policy" },
        { label: "Terms of Service" },
        { label: "Subprocessors" },
      ],
    },
  ];

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  // Light footer palette
  const BG = "#E7E8EE";
  const FG = "#0A0A0A";
  const FG_MUTED = "rgba(0,0,0,0.55)";
  const FG_DIM = "rgba(0,0,0,0.4)";
  const DIVIDER = "rgba(0,0,0,0.08)";

  return (
    <footer
      style={{
        background: BG,
        padding: "80px 5% 40px",
        color: FG,
        borderTop: `1px solid ${DIVIDER}`,
        // Clip falling grade particles so they can't extend the document height
        overflow: "hidden",
      }}
    >
      {/* ── Top CTA + keycaps ── */}
      <div
        className="r-footer-cta"
        style={{
          maxWidth: 1500,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: 60,
          alignItems: "center",
          paddingBottom: 100,
          position: "relative",
        }}
      >
        <div>
          <h2
            data-reveal-lines
            style={{
              fontSize: "clamp(28px, 3vw, 44px)",
              fontWeight: 600,
              color: FG,
              letterSpacing: "-1.2px",
              lineHeight: 1.15,
              margin: 0,
              marginBottom: 14,
            }}
          >
            School software that runs when the bell rings, not after.
          </h2>
          <p
            data-reveal="rise"
            style={{
              fontSize: "clamp(20px, 2vw, 32px)",
              color: FG_MUTED,
              margin: 0,
              marginBottom: 36,
              fontWeight: 600,
              letterSpacing: "-0.6px",
              lineHeight: 1.2,
            }}
          >
            <span style={{ color: FG }}>Try Noviin</span> at your school this term.
          </p>
          <ArrowButton onClick={scrollTop} reveal="rise">
            Book a Demo
          </ArrowButton>
        </div>

        <div
          className="r-keycaps-wrap"
          data-reveal="fade"
          style={{ position: "relative", height: 360 }}
        >
          <Keycap
            symbol="⌘"
            rotate="rotate(-14deg) rotateX(18deg) rotateY(-22deg)"
            pos={{ left: "18%", top: "42%" }}
            delay={0}
            onActivate={scrollTop}
          />
          <Keycap
            symbol={
              <span style={{ fontSize: 44, lineHeight: 1, transform: "translateY(-4px)" }}>
                ↵
              </span>
            }
            rotate="rotate(16deg) rotateX(-12deg) rotateY(18deg)"
            pos={{ right: "10%", top: "8%" }}
            delay={0.6}
            burst
            onActivate={() => {}}
          />
        </div>
      </div>

      {/* ── Logo + link columns ── */}
      <div
        className="r-footer-grid"
        style={{
          maxWidth: 1500,
          margin: "0 auto",
          paddingTop: 60,
          borderTop: `1px solid ${DIVIDER}`,
          display: "grid",
          gridTemplateColumns: "1.6fr 1fr 1fr 1fr",
          gap: 60,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 18 }}>
            <NoviinMark size={50} color={FG} />
          </div>
          <p
            style={{
              fontSize: 14,
              color: FG_MUTED,
              lineHeight: 1.7,
              maxWidth: 320,
              margin: 0,
              marginBottom: 28,
            }}
          >
            The school management system built for the way African schools
            actually run — offline-first, district-scale, and built for the
            school day.
          </p>
          <div style={{ marginBottom: 16 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(255,255,255,0.6)",
                border: "1px solid rgba(0,0,0,0.06)",
                borderRadius: 999,
                padding: "8px 14px",
                fontSize: 13,
                color: FG,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#1F9F76",
                  boxShadow: "0 0 8px #1F9F76",
                }}
              />
              All systems operational
            </span>
          </div>
         

          {/* Parent-company stamp à la Anthropic */}
          <div style={{ marginTop: 44 }}>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: "1.2px",
                marginTop: "80px",
                color: FG_DIM,
              }}
            >
              BY SXAINT
            </div>
            <div style={{ fontSize: 12, color: FG_DIM, marginTop: 6, letterSpacing: "0.5px" }}>
              © 2026 SXAINT TECHNOLOGIES
            </div>
          </div>
        </div>

        {linkCols.map((c) => (
          <div key={c.h} data-reveal="rise">
            <div
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: FG,
                marginBottom: 22,
              }}
            >
              {c.h}
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {c.links.map((l) => (
                <li key={l.label} style={{ marginBottom: 14 }}>
                  <a
                    href="#"
                    style={{
                      fontSize: 15,
                      color: FG,
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = FG_MUTED)}
                    onMouseLeave={(e) => (e.currentTarget.style.color = FG)}
                  >
                    {l.label}
                    {l.badge && (
                      <span
                        style={{
                          background: "#3B82F6",
                          color: OFF_WHITE,
                          fontSize: 10,
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: 999,
                          letterSpacing: 0.5,
                        }}
                      >
                        {l.badge}
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* ── Bottom row: socials (left) · language switcher (right) ── */}
      <div
        className="r-footer-bottom"
        data-reveal="fade"
        style={{
          maxWidth: 1500,
          margin: "0 auto",
          marginTop: 30,
          paddingTop: 28,
          borderTop: `1px solid ${DIVIDER}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", gap: 22 }}>
          {[XLogo, LinkedinLogo, YoutubeLogo, InstagramLogo].map((Icon, i) => (
            <a
              key={i}
              href="#"
              style={{
                width: 22,
                height: 22,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: FG_DIM,
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = FG)}
              onMouseLeave={(e) => (e.currentTarget.style.color = FG_DIM)}
            >
              <Icon size={20} />
            </a>
          ))}
        </div>

        <LanguageSwitcher />
      </div>


    </footer>
  );
}
