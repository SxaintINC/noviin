import { OFF_WHITE } from "@/features/landing/lib/palette";
import { MEGA_MENUS } from "@/features/landing/sections/nav/data";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "@/features/landing/lib/gsap";

// ── MEGA PANEL ────────────────────────────────────────────────────────────────

export function MegaPanel({ openKey }: { openKey: string | null }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const menu = openKey ? MEGA_MENUS[openKey] : null;
  const open = !!menu;

  // Re-run the entrance choreography every time openKey switches to a
  // different menu. Slow + smooth: text stagger-fades up, images zoom from
  // 1.08 down to 1 (subtle "settle into place" feel).
  useEffect(() => {
    if (!open || !panelRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".mp-heading",
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.85, ease: "power3.out", stagger: 0.04 }
      );
      gsap.fromTo(
        ".mp-link",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.85, ease: "power3.out", stagger: 0.035, delay: 0.06 }
      );
      gsap.fromTo(
        ".mp-media-card",
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 1.0, ease: "power3.out", stagger: 0.08, delay: 0.05 }
      );
      gsap.fromTo(
        ".mp-media-img",
        { scale: 1.12 },
        { scale: 1, duration: 1.6, ease: "power3.out", stagger: 0.05, delay: 0.05 }
      );
    }, panelRef);
    return () => ctx.revert();
  }, [openKey, open]);

  return (
    <div
      ref={panelRef}
      style={{
        overflow: "hidden",
        maxHeight: open ? 540 : 0,
        opacity: open ? 1 : 0,
        transition: "max-height 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease",
      }}
    >
      {menu && (
        <div
          style={{
            maxWidth: 1500,
            margin: "0 auto",
            padding: "12px 40px 60px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1.6fr",
            gap: 60,
            color: "#0A0A0A",
          }}
        >
          {[0, 1].map((ci) => (
            <div key={ci} style={{ display: "flex", flexDirection: "column", gap: 32 }}>
              {(menu.columns[ci] || []).map((section, si) => (
                <div key={si}>
                  {section.heading && (
                    <div
                      className="mp-heading"
                      style={{
                        fontSize: 14,
                        color: "rgba(0,0,0,0.5)",
                        marginBottom: 18,
                        fontWeight: 500,
                      }}
                    >
                      {section.heading}
                    </div>
                  )}
                  <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                    {section.links.map((l) => (
                      <li key={l.label} style={{ marginBottom: 12 }}>
                        <a
                          href={l.label === "About" ? "/about" : "#"}
                          className="mp-link"
                          style={{
                            fontSize: 18,
                            fontWeight: l.primary ? 600 : 500,
                            color: "#0A0A0A",
                            textDecoration: "none",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            transition: "color 0.2s",
                          }}
                          onClick={(e) => {
                            if (l.label === "About") {
                              e.preventDefault();
                              navigate("/about");
                            }
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(0,0,0,0.55)")}
                          onMouseLeave={(e) => (e.currentTarget.style.color = "#0A0A0A")}
                        >
                          {l.label}
                          <span className="mp-arrow">›</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}

          {/* Media column */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            {menu.media.kind === "feature" ? (
              <a
                href="#"
                className="mp-media-card"
                style={{
                  display: "block",
                  borderRadius: 14,
                  height: 380,
                  position: "relative",
                  overflow: "hidden",
                  textDecoration: "none",
                  color: OFF_WHITE,
                  background: "#1A1A1C",
                }}
              >
                <img
                  src={menu.media.image}
                  alt=""
                  className="mp-media-img"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transformOrigin: "center center",
                    willChange: "transform",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.7) 100%)",
                    pointerEvents: "none",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    padding: "26px 30px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                  }}
                >
                  {menu.media.tag && (
                    <div
                      className="mp-link"
                      style={{
                        fontSize: 11,
                        letterSpacing: 2,
                        fontWeight: 700,
                        color: "rgba(255,255,255,0.78)",
                        marginBottom: 10,
                      }}
                    >
                      {menu.media.tag}
                    </div>
                  )}
                  {menu.media.title && (
                    <div
                      className="mp-link"
                      style={{
                        fontSize: 22,
                        fontWeight: 600,
                        lineHeight: 1.22,
                        color: OFF_WHITE,
                        maxWidth: 380,
                      }}
                    >
                      {menu.media.title}
                    </div>
                  )}
                </div>
              </a>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, height: 380 }}>
                {menu.media.items.map((c, i) => (
                  <a
                    key={i}
                    href="#"
                    className="mp-media-card"
                    style={{
                      borderRadius: 14,
                      position: "relative",
                      overflow: "hidden",
                      textDecoration: "none",
                      color: OFF_WHITE,
                      background: "#1A1A1C",
                    }}
                  >
                    <img
                      src={c.image}
                      alt=""
                      className="mp-media-img"
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transformOrigin: "center center",
                        willChange: "transform",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)",
                        pointerEvents: "none",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        padding: "22px 24px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "flex-end",
                      }}
                    >
                      <div
                        className="mp-link"
                        style={{
                          fontSize: 10,
                          letterSpacing: 2,
                          fontWeight: 700,
                          color: "rgba(255,255,255,0.72)",
                          marginBottom: 8,
                        }}
                      >
                        {c.tag}
                      </div>
                      <div
                        className="mp-link"
                        style={{
                          fontSize: 17,
                          fontWeight: 600,
                          lineHeight: 1.3,
                          color: OFF_WHITE,
                        }}
                      >
                        {c.title}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
