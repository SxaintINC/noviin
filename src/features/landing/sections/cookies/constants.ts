
// ── COOKIE BANNER ─────────────────────────────────────────────────────────────
// Clean full-width bottom bar (matches the reference site): copy + policy links
// on the left, three right-aligned actions, small dismiss X top-right.

export type CookiePrefs = {
  essential: true;
  analytics: boolean;
  marketing: boolean;
};

export const COOKIE_KEY = "noviin.cookie.prefs.v1";

export const ghostButtonStyle = (active: boolean) => ({
  background: active ? "rgba(255,255,255,0.08)" : "transparent",
  border: "1px solid rgba(255,255,255,0.35)",
  borderRadius: 10,
  padding: "10px 18px",
  color: "#F2F2EF",
  fontSize: 13.5,
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: "inherit",
  transition: "background 0.2s, border-color 0.2s",
});
