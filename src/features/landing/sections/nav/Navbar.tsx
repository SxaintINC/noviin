import { OFF_WHITE } from "@/features/landing/lib/palette";
import { NAV_LINKS, MEGA_MENUS } from "@/features/landing/sections/nav/data";
import { MobileMenu } from "@/features/landing/sections/nav/MobileMenu";
import { MegaPanel } from "@/features/landing/sections/nav/MegaPanel";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Logo } from "@/components/kit";
import { List, X } from "@phosphor-icons/react";
import { gsap } from "@/features/landing/lib/gsap";

// ── NAVBAR ────────────────────────────────────────────────────────────────────

export function Navbar() {
  const navigate = useNavigate();
  const wrap = useRef<HTMLDivElement>(null);
  // `navLight` = the backdrop currently behind the fixed nav is light, so the
  // nav uses dark text and no surface of its own; `openMenu` = mega-menu
  // hovered open. Either condition forces the nav into light mode (white
  // surface, dark text) because the dropdown panel is always light.
  const [navLight, setNavLight] = useState(true);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const openRef = useRef<string | null>(null);
  const closeT = useRef<number | null>(null);

  useEffect(() => {
    openRef.current = openMenu;
  }, [openMenu]);

  const handleEnter = (key: string | null) => {
    if (closeT.current) {
      window.clearTimeout(closeT.current);
      closeT.current = null;
    }
    setOpenMenu(key);
  };
  const handleLeave = () => {
    if (closeT.current) window.clearTimeout(closeT.current);
    closeT.current = window.setTimeout(() => setOpenMenu(null), 140);
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrap.current,
        { yPercent: -100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.9, ease: "power3.out", delay: 0.1 }
      );
    });

    let lastY = window.scrollY;
    let hidden = false;
    const TOP_THRESHOLD = 30;

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      const top = y < TOP_THRESHOLD;
      // Don't auto-hide while a menu is open
      if (openRef.current) {
        lastY = y;
        return;
      }
      if (top) {
        if (hidden) {
          gsap.to(wrap.current, { yPercent: 0, duration: 0.35, ease: "power2.out" });
          hidden = false;
        }
      } else if (dy > 4 && y > 80) {
        if (!hidden) {
          gsap.to(wrap.current, { yPercent: -100, duration: 0.18, ease: "power3.in" });
          hidden = true;
        }
      } else if (dy < -4) {
        if (hidden) {
          gsap.to(wrap.current, { yPercent: 0, duration: 0.28, ease: "power2.out" });
          hidden = false;
        }
      }
      lastY = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ctx.revert();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // The hero timeline broadcasts its theme on every animation tick, so the
  // nav flips on the exact same frame as the stage behind it — no waiting for
  // the scroll or GSAP's scrub to settle.
  useEffect(() => {
    const onNavTheme = (e: Event) => {
      setNavLight((e as CustomEvent<"light" | "dark">).detail === "light");
    };
    window.addEventListener("noviin:nav-theme", onNavTheme);
    return () => window.removeEventListener("noviin:nav-theme", onNavTheme);
  }, []);

  // Open menu OR a light backdrop behind the nav → light surface
  const light = navLight || !!openMenu;

  const fg = light ? "#0A0A0A" : OFF_WHITE;
  const fgMuted = light ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.75)";
  // On a light backdrop the nav has no surface of its own so it blends into
  // the page; only the open mega-menu needs a solid light panel behind it.
  const navBg = openMenu
    ? "rgba(248,248,247,0.98)"
    : navLight
      ? "transparent"
      : "rgba(0,0,0,0.72)";
  const navBorder = openMenu
    ? "1px solid rgba(0,0,0,0.06)"
    : navLight
      ? "1px solid transparent"
      : "1px solid rgba(255,255,255,0.04)";
  const btnBorder = light ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.18)";
  const btnHover = light ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.06)";
  const ctaBg = light ? "#0A0A0A" : OFF_WHITE;
  const ctaText = light ? OFF_WHITE : "#0A0A0A";
  const tx = "color 0.35s ease, background 0.2s ease, border-color 0.2s ease, opacity 0.25s ease";

  return (
    <>
    <div
      ref={wrap}
      onMouseEnter={() => closeT.current && window.clearTimeout(closeT.current)}
      onMouseLeave={handleLeave}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: navBg,
        // Blur only when the nav actually paints a surface: a transparent,
        // blurred layer can composite a hair off-white over the hero.
        backdropFilter: navLight && !openMenu ? "none" : "blur(20px)",
        borderBottom: navBorder,
        transition: tx,
      }}
    >
    <nav
      className="r-nav"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "22px 40px",
      }}
    >
      <div className="r-nav-cluster" style={{ display: "flex", alignItems: "center", gap: 48 }}>
        <a href="#" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
          <Logo size={15} color={fg} />
        </a>
        <div className="r-hide-mobile" style={{ display: "flex", gap: 32 }}>
          {NAV_LINKS.map((item) => {
            const isOpen = openMenu === item;
            const dimmed = openMenu && !isOpen;
            return (
              <a
                key={item}
                href="#"
                onMouseEnter={() => handleEnter(MEGA_MENUS[item] ? item : null)}
                style={{
                  color: isOpen ? fg : dimmed ? "rgba(0,0,0,0.4)" : fgMuted,
                  fontSize: 14,
                  fontWeight: isOpen ? 600 : 500,
                  textDecoration: "none",
                  transition: tx,
                }}
              >
                {item}
              </a>
            );
          })}
        </div>
      </div>
      <div
        style={{ display: "flex", gap: 12, alignItems: "center" }}
        onMouseEnter={() => handleEnter(null)}
      >
        <button
          className="r-hide-mobile"
          style={{
            background: "transparent",
            border: `1px solid ${btnBorder}`,
            borderRadius: 12,
            padding: "9px 22px",
            color: fg,
            fontSize: 14,
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "inherit",
            transition: tx,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = btnHover)}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          onClick={() => navigate("/login")}
        >
          Log In
        </button>
        <button
          className="r-nav-cta"
          style={{
            background: ctaBg,
            border: `1px solid ${ctaBg}`,
            borderRadius: 12,
            padding: "9px 22px",
            color: ctaText,
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "inherit",
            transition: `${tx}, transform 0.2s`,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-1px)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
          onClick={() => navigate("/signup")}
        >
          Get Started
        </button>

        {/* Mobile hamburger — only visible at narrow widths */}
        <button
          className="r-show-mobile"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Menu"
          style={{
            background: "transparent",
            border: `1px solid ${btnBorder}`,
            borderRadius: 10,
            width: 38,
            height: 38,
            padding: 0,
            color: fg,
            cursor: "pointer",
            alignItems: "center",
            justifyContent: "center",
            transition: tx,
          }}
        >
          {mobileOpen ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
        </button>
      </div>
    </nav>
    <MegaPanel openKey={openMenu} />
    </div>
    {/* Rendered as a sibling of the navbar so the GSAP transform on `wrap`
        doesn't make it the containing block for this fixed-positioned drawer */}
    <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} light={light} />
    </>
  );
}
