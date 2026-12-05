// ── PORTAL SHELL ──────────────────────────────────────────────────────────────
// Chrome for the student and teacher portals. Deliberately lighter than the
// admin console: student and teacher accounts should not see the school's
// management sidebar, only their own workspace. Same palette and type as the
// rest of Noviin (see components/kit C tokens).

import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SignOut } from "@phosphor-icons/react";

import { APP_NAME, C, NoviinLogo, SERIF } from "@/components/kit";
import { clearCurrentUser, currentUser } from "@/lib/session";
import { supabase, supabaseReady } from "@/lib/supabase";

export function PortalShell({
  role,
  subtitle,
  actions,
  nav,
  children,
}: {
  role: "Student" | "Teacher";
  subtitle?: string;
  actions?: ReactNode;
  /** The portal's sections; each one is a real route. */
  nav?: { label: string; to: string }[];
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = currentUser();

  const initials = (user?.name || user?.email || role)
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const logout = () => {
    clearCurrentUser();
    if (supabaseReady) void supabase.auth.signOut().catch(() => {});
    navigate("/login");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.paper,
        color: C.ink,
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      }}
    >
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: "rgba(244,243,238,0.86)",
          backdropFilter: "blur(14px)",
          borderBottom: `1px solid ${C.lineSoft}`,
        }}
      >
        <div
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "14px 22px",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <Link
            to={role === "Student" ? "/student" : "/teacher"}
            style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none", color: C.ink }}
            title={APP_NAME}
          >
            <NoviinLogo height={22} />
          </Link>

          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "1.1px",
              textTransform: "uppercase",
              color: C.greenDark,
              background: C.greenWash,
              borderRadius: "var(--radius-control)",
              padding: "5px 11px",
            }}
          >
            {role} portal
          </span>

          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            {actions}
            <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: C.ink,
                  color: C.paper,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11.5,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {initials}
              </span>
              <div style={{ minWidth: 0, lineHeight: 1.2 }}>
                <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 200 }}>
                  {user?.name?.trim() || role}
                </div>
                <div style={{ fontSize: 11.5, color: C.faint, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 200 }}>
                  {user?.email || subtitle || ""}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Log out"
              aria-label="Log out"
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                border: `1px solid ${C.line}`,
                background: C.card,
                color: C.muted,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <SignOut size={15} />
            </button>
          </div>
        </div>

        {nav?.length ? (
          <nav
            aria-label={`${role} portal sections`}
            style={{
              maxWidth: 1180,
              margin: "0 auto",
              padding: "0 14px 10px",
              display: "flex",
              gap: 4,
              overflowX: "auto",
              scrollbarWidth: "none",
            }}
          >
            {nav.map((item) => {
              const active = pathname === item.to || pathname === `${item.to}/`;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  style={{
                    flex: "0 0 auto",
                    textDecoration: "none",
                    fontSize: 13,
                    fontWeight: active ? 650 : 500,
                    color: active ? C.ink : C.muted,
                    background: active ? C.white : "transparent",
                    border: `1px solid ${active ? C.line : "transparent"}`,
                    borderRadius: "var(--radius-control)",
                    padding: "7px 14px",
                    whiteSpace: "nowrap",
                    boxShadow: active ? "0 2px 8px rgba(30,35,20,0.08)" : "none",
                    transition: "all 0.2s ease",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        ) : null}
      </header>

      <main style={{ maxWidth: 1180, margin: "0 auto", padding: "26px 22px 72px" }}>
        {subtitle ? (
          <p style={{ margin: "0 0 20px", fontFamily: SERIF, fontSize: 15, color: C.muted }}>{subtitle}</p>
        ) : null}
        {children}
      </main>
    </div>
  );
}
