import { GREEN, GREEN_BRIGHT } from "@/features/landing/lib/palette";
import { COOKIE_KEY, ghostButtonStyle } from "@/features/landing/sections/cookies/constants";
import { PrefRow } from "@/features/landing/sections/cookies/PrefRow";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/features/landing/lib/gsap";
import type { CookiePrefs } from "@/features/landing/sections/cookies/constants";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [prefs, setPrefs] = useState<CookiePrefs>({
    essential: true,
    analytics: true,
    marketing: false,
  });
  const bar = useRef<HTMLDivElement>(null);
  const modal = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);

  // Show after the intro finishes — long enough that the user isn't bombarded
  // immediately, short enough they don't think it's missing.
  useEffect(() => {
    if (typeof localStorage !== "undefined" && localStorage.getItem(COOKIE_KEY)) return;
    const t = window.setTimeout(() => setVisible(true), 5200);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!visible || !bar.current) return;
    gsap.fromTo(
      bar.current,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }
    );
  }, [visible]);

  useEffect(() => {
    if (!settingsOpen) return;
    if (modal.current) {
      gsap.fromTo(
        modal.current,
        { y: 30, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: "power3.out" }
      );
    }
    if (scrim.current) {
      gsap.fromTo(scrim.current, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSettingsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settingsOpen]);

  const persist = (p: CookiePrefs) => {
    try {
      localStorage.setItem(COOKIE_KEY, JSON.stringify({ ...p, at: Date.now() }));
    } catch {
      // ignore
    }
  };

  const hideBar = () => {
    if (!bar.current) {
      setVisible(false);
      return;
    }
    gsap.to(bar.current, {
      y: 40,
      opacity: 0,
      duration: 0.45,
      ease: "power2.in",
      onComplete: () => setVisible(false),
    });
  };

  const acceptAll = () => {
    const p: CookiePrefs = { essential: true, analytics: true, marketing: true };
    setPrefs(p);
    persist(p);
    setSettingsOpen(false);
    hideBar();
  };
  const rejectAll = () => {
    const p: CookiePrefs = { essential: true, analytics: false, marketing: false };
    setPrefs(p);
    persist(p);
    setSettingsOpen(false);
    hideBar();
  };
  const savePrefs = () => {
    persist(prefs);
    setSettingsOpen(false);
    hideBar();
  };

  const linkStyle = {
    color: "#F2F2EF" as const,
    textDecoration: "underline" as const,
    fontWeight: 500 as const,
  };

  if (!visible) return null;

  return (
    <>
      <div
        ref={bar}
        role="dialog"
        aria-label="Cookie preferences"
        className="r-cookie"
        style={{
          position: "fixed",
          left: 28,
          right: 28,
          bottom: 32,
          zIndex: 1200,
          background: "rgba(0,0,0,0.62)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.10)",
          borderRadius: 14,
          padding: "14px 24px",
          color: "#F2F2EF",
          fontSize: 13.5,
          lineHeight: 1.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          fontFamily: "inherit",
          boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
          minHeight: 56,
        }}
      >
        {/* Copy + policy links (left) */}
        <div style={{ flex: 1, minWidth: 0, fontSize: 13, color: "rgba(255,255,255,0.88)", lineHeight: 1.55 }}>
          <p style={{ margin: 0, display: "inline" }}>
            This website uses cookies and similar technologies to ensure
            functionality, evaluate website usage, and to serve marketing
            content. Visit our{" "}
          </p>
          <a href="/privacy" style={linkStyle} onClick={(e) => e.preventDefault()}>Cookie Policy</a>{" "}
          and{" "}
          <a href="/privacy" style={linkStyle} onClick={(e) => e.preventDefault()}>Privacy Policy</a>{" "}
          for more information.
        </div>

        {/* Dismiss (top-right X) */}
        <button
          onClick={hideBar}
          aria-label="Dismiss"
          style={{
            background: "transparent",
            border: "none",
            color: "rgba(255,255,255,0.5)",
            width: 22,
            height: 22,
            padding: 0,
            cursor: "pointer",
            fontSize: 18,
            lineHeight: 1,
            flexShrink: 0,
            marginRight: 6,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#F2F2EF")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.5)")}
        >
          ×
        </button>

        {/* Actions (right) */}
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexShrink: 0 }}>
          <button
            onClick={() => setSettingsOpen(true)}
            style={ghostButtonStyle(false)}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.10)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            Cookie Preferences
          </button>
          <button
            onClick={rejectAll}
            style={ghostButtonStyle(false)}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.10)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            Reject Cookies
          </button>
          <button
            onClick={acceptAll}
            style={{
              background: "#F2F2EF",
              border: "none",
              borderRadius: 10,
              padding: "10px 18px",
              color: "#0A0A0A",
              fontSize: 13.5,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "inherit",
              boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 10px 26px rgba(0,0,0,0.35)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.25)";
            }}
          >
            Accept Cookies ›
          </button>
        </div>
      </div>

      {settingsOpen && (
        <>
          <div
            ref={scrim}
            onClick={() => setSettingsOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.55)",
              backdropFilter: "blur(6px)",
              zIndex: 1300,
            }}
          />
          <div
            ref={modal}
            role="dialog"
            aria-modal="true"
            style={{
              position: "fixed",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(520px, calc(100vw - 40px))",
              maxHeight: "calc(100vh - 60px)",
              overflowY: "auto",
              background: "#FBFBF9",
              borderRadius: 20,
              boxShadow: "0 40px 80px rgba(0,0,0,0.4)",
              zIndex: 1301,
              color: "#0A0A0A",
              fontFamily: "inherit",
            }}
          >
            <div style={{ padding: "28px 28px 8px", display: "flex", alignItems: "flex-start", gap: 16 }}>
              <div style={{ flex: 1 }}>
                <h3
                  style={{
                    fontSize: 22,
                    fontWeight: 600,
                    letterSpacing: "-0.6px",
                    margin: 0,
                    marginBottom: 6,
                  }}
                >
                  Cookie preferences
                </h3>
                <p style={{ fontSize: 14, color: "rgba(0,0,0,0.55)", lineHeight: 1.55, margin: 0 }}>
                  Decide what Noviin is allowed to remember about you. You can
                  change this anytime from the footer.
                </p>
              </div>
              <button
                onClick={() => setSettingsOpen(false)}
                aria-label="Close"
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: 22,
                  color: "rgba(0,0,0,0.45)",
                  cursor: "pointer",
                  padding: 4,
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "16px 28px" }}>
              <PrefRow
                title="Essential"
                desc="Required for the site to function — login, security, basic preferences. Always on."
                on={true}
                disabled
                onChange={() => {}}
              />
              <PrefRow
                title="Analytics"
                desc="Helps us understand what's working so we can improve it. Aggregated, never sold."
                on={prefs.analytics}
                onChange={(v) => setPrefs({ ...prefs, analytics: v })}
              />
              <PrefRow
                title="Marketing"
                desc="Lets us show relevant content to schools that might find Noviin useful."
                on={prefs.marketing}
                onChange={(v) => setPrefs({ ...prefs, marketing: v })}
              />
            </div>

            <div
              style={{
                padding: "16px 28px 24px",
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <button
                onClick={rejectAll}
                style={{
                  background: "transparent",
                  border: "1px solid rgba(0,0,0,0.15)",
                  borderRadius: 10,
                  padding: "10px 16px",
                  color: "#0A0A0A",
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                Reject non-essential
              </button>
              <button
                onClick={savePrefs}
                style={{
                  background: "transparent",
                  border: "1px solid rgba(0,0,0,0.15)",
                  borderRadius: 10,
                  padding: "10px 16px",
                  color: "#0A0A0A",
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                Save selection
              </button>
              <button
                onClick={acceptAll}
                style={{
                  background: `linear-gradient(135deg, ${GREEN_BRIGHT}, ${GREEN})`,
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 16px",
                  color: "#F2F2EF",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  boxShadow: `0 6px 20px ${GREEN}55`,
                }}
              >
                Accept all
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
