import { NAV_LINKS, MEGA_MENUS } from "@/features/landing/sections/nav/data";
import { CloseIcon } from "@/features/landing/sections/nav/icons";
import { iconBtn } from "@/features/landing/sections/nav/icon-style";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Logo } from "@/components/kit";
import { CaretLeft } from "@phosphor-icons/react";

export function MobileMenu({
  open,
  onClose,
  light,
}: {
  open: boolean;
  onClose: () => void;
  light: boolean;
}) {
  const navigate = useNavigate();
  const [sub, setSub] = useState<string | null>(null);

  // Reset sub-panel after the drawer finishes closing
  useEffect(() => {
    if (open) return;
    const t = window.setTimeout(() => setSub(null), 500);
    return () => window.clearTimeout(t);
  }, [open]);

  // Lock body scroll while open
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    return () => {
      if (open) document.body.style.overflow = "";
    };
  }, [open]);

  // Escape: leave sub-panel first, then close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (sub) setSub(null);
      else onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, sub, onClose]);

  const bg = light ? "#FAFAF7" : "#0A0B0D";
  const fg = light ? "#0A0A0A" : "#F2F2EF";
  const fgDim = light ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.55)";
  const border = light ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.08)";
  const cardBg = light ? "#FFFFFF" : "#15161B";
  const ctaBg = light ? "#0A0A0A" : "#F2F2EF";
  const ctaText = light ? "#F2F2EF" : "#0A0A0A";
  const serif = "'Source Serif 4', 'Iowan Old Style', Georgia, serif";

  const subMenu = sub ? MEGA_MENUS[sub] : null;

  // Flatten the 2-column mega-menu data into a single vertical list per category
  const flatSections = subMenu
    ? subMenu.columns.flatMap((col) => col)
    : [];

  const handleClose = () => {
    onClose();
  };

  return (
    <div
      aria-hidden={!open}
      style={{
        position: "fixed",
        inset: 0,
        background: bg,
        zIndex: 1050,
        transform: open ? "translateY(0)" : "translateY(-100%)",
        opacity: open ? 1 : 0,
        pointerEvents: open ? "auto" : "none",
        transition:
          "transform 0.45s cubic-bezier(0.65, 0, 0.35, 1), opacity 0.3s ease",
        overflow: "hidden",
        fontFamily: "inherit",
      }}
    >
      {/* Sliding container — main and sub panels live side by side */}
      <div
        style={{
          display: "flex",
          width: "200%",
          height: "100%",
          transform: sub ? "translateX(-50%)" : "translateX(0)",
          transition: "transform 0.42s cubic-bezier(0.65, 0, 0.35, 1)",
        }}
      >
        {/* ── MAIN PANEL ── */}
        <div
          style={{
            width: "50%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              padding: "14px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <a
              href="#"
              onClick={handleClose}
              style={{ display: "flex", alignItems: "center", textDecoration: "none" }}
            >
              <Logo size={15} color={fg} />
            </a>
            <button
              onClick={handleClose}
              aria-label="Close menu"
              style={iconBtn(fg, border)}
            >
              <CloseIcon />
            </button>
          </div>

          <nav
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "8px 24px 130px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {NAV_LINKS.map((item, i) => {
              const hasSub = !!MEGA_MENUS[item];
              return (
                <button
                  key={item}
                  onClick={() => (hasSub ? setSub(item) : handleClose())}
                  style={{
                    background: "transparent",
                    border: "none",
                    borderBottom: i === NAV_LINKS.length - 1 ? "none" : `1px solid ${border}`,
                    padding: "26px 0",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                    color: fg,
                    fontFamily: serif,
                    fontSize: 38,
                    fontWeight: 500,
                    letterSpacing: "-1.2px",
                    textAlign: "left",
                  }}
                >
                  <span>{item}</span>
                  <span style={{ color: fgDim, fontSize: 28, fontFamily: "inherit" }}>›</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* ── SUB PANEL ── */}
        <div
          style={{
            width: "50%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              padding: "14px 18px",
              display: "flex",
              alignItems: "center",
              position: "relative",
              minHeight: 60,
            }}
          >
            <button
              onClick={() => setSub(null)}
              aria-label="Back"
              style={iconBtn(fg, border, { background: "transparent", border: "none" })}
            >
              <CaretLeft size={22} weight="bold" />
              </button>
            <span
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                textAlign: "center",
                fontSize: 16,
                fontWeight: 500,
                color: fg,
                pointerEvents: "none",
                fontFamily: "inherit",
              }}
            >
              {sub || ""}
            </span>
            <button
              onClick={handleClose}
              aria-label="Close menu"
              style={{ ...iconBtn(fg, border), marginLeft: "auto" }}
            >
              <CloseIcon />
            </button>
          </div>

          <nav
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "4px 24px 130px",
            }}
          >
            {flatSections.map((section, si) => (
              <div key={si}>
                {section.heading && (
                  <div
                    style={{
                      fontSize: 14,
                      color: fgDim,
                      fontWeight: 500,
                      padding: "22px 0 10px",
                      letterSpacing: 0.2,
                    }}
                  >
                    {section.heading}
                  </div>
                )}
                {section.links.map((l, li) => (
                  <a
                    key={l.label}
                    href="#"
                    onClick={handleClose}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "16px 0",
                      borderBottom:
                        li === section.links.length - 1
                          ? "none"
                          : `1px solid ${border}`,
                      fontSize: 24,
                      fontWeight: 500,
                      color: fg,
                      textDecoration: "none",
                      letterSpacing: "-0.5px",
                      fontFamily: serif,
                    }}
                  >
                    <span>{l.label}</span>
                    <span style={{ color: fgDim, fontSize: 22, fontFamily: "inherit" }}>›</span>
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* Floating bottom action card — same on both panels */}
      <div
        style={{
          position: "absolute",
          left: 14,
          right: 14,
          bottom: 14,
          background: cardBg,
          border: `1px solid ${border}`,
          borderRadius: 16,
          padding: 10,
          display: "flex",
          gap: 10,
          boxShadow: light
            ? "0 16px 40px rgba(0,0,0,0.14)"
            : "0 16px 40px rgba(0,0,0,0.5)",
          opacity: open ? 1 : 0,
          transform: open ? "translateY(0)" : "translateY(12px)",
          transition: "opacity 0.35s 0.25s ease, transform 0.4s 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <button
          onClick={() => {
            handleClose();
            navigate("/login");
          }}
          style={{
            flex: 1,
            background: "transparent",
            border: `1px solid ${border}`,
            borderRadius: 12,
            padding: "14px",
            color: fg,
            fontSize: 15,
            fontWeight: 500,
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          Log In
        </button>
        <button
          onClick={() => {
            handleClose();
            navigate("/signup");
          }}
          style={{
            flex: 1,
            background: ctaBg,
            color: ctaText,
            border: "none",
            borderRadius: 12,
            padding: "14px",
            fontSize: 15,
            fontWeight: 600,
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          Get Started
        </button>
      </div>
    </div>
  );
}
