import { useEffect, useMemo, useState, type ReactNode } from "react";

import { C } from "@/components/kit";
import { buildSchoolData } from "@/lib/school-data";
import { currentUser } from "@/lib/session";
import { useMediaQuery } from "@/lib/use-media-query";
import { ConsoleTopbar } from "./ConsoleTopbar";
import { Sidebar } from "./Sidebar";
import "./console.css";

const COLLAPSE_KEY = "noviin:console:collapsed";

// Shared chrome for every admin screen: sidebar, top bar and content column.
// The sidebar collapse is remembered across visits; on phones the same sidebar
// becomes a dismissible drawer instead of a rail.
export function ConsoleShell({ children }: { children: ReactNode }) {
  const isMobile = useMediaQuery("(max-width: 900px)");
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(COLLAPSE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0");
    } catch {
      /* storage blocked — the rail still works for this session */
    }
  }, [collapsed]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const school = useMemo(
    () => buildSchoolData(currentUser()?.email?.toLowerCase() ?? ""),
    [],
  );
  const term = `${school.currentTerm} · ${school.session}`;
  const rail = collapsed && !isMobile;

  const palette = {
    "--nx-paper": C.paper,
    "--nx-card": C.card,
    "--nx-white": C.white,
    "--nx-line": C.lineSoft,
    "--nx-ink": C.ink,
    "--nx-muted": C.muted,
    "--nx-faint": C.faint,
    "--nx-green": C.green,
    "--nx-wash": C.greenWash,
    "--nx-blob": C.blob,
  } as React.CSSProperties;

  return (
    <div
      className="nx-console"
      data-collapsed={rail}
      data-mobile-open={mobileOpen}
      style={palette}
    >
      <Sidebar
        collapsed={rail}
        mobile={isMobile}
        onToggleCollapse={() => setCollapsed((value) => !value)}
        onNavigate={() => setMobileOpen(false)}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {mobileOpen && (
        <button
          type="button"
          className="nx-scrim"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="nx-shell">
        <ConsoleTopbar
          collapsed={rail}
          term={term}
          onOpenMobile={() => setMobileOpen(true)}
          onToggleCollapse={() => setCollapsed((value) => !value)}
        />
        <main className="nx-main">{children}</main>
      </div>
    </div>
  );
}
