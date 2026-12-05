import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";

import { C } from "@/components/kit";
import { buildSchoolData } from "@/lib/school-data";
import { currentUser } from "@/lib/session";
import { useMediaQuery } from "@/lib/use-media-query";
import { ConsoleTopbar } from "./ConsoleTopbar";
import { Sidebar } from "./Sidebar";
import "./console.css";

const COLLAPSE_KEY = "noviin:console:collapsed";

// Shared chrome for every admin screen: the sidebar, the top bar and the
// content column.
//
// The sidebar is a floating card that is 264px wide or 72px folded; folding is
// remembered in localStorage. Below 1024px it is always folded, and below 768px
// it becomes an off-canvas drawer with a backdrop and its full labels.
export function ConsoleShell({
  children,
  contentClassName,
}: {
  children: ReactNode;
  /** Extra classes for the content column, e.g. a full-bleed settings route. */
  contentClassName?: string;
}) {
  const isMobile = useMediaQuery("(max-width: 767px)");
  const isCompact = useMediaQuery("(max-width: 1023px)");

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
      /* storage blocked — folding still works for this session */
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
  const expanded = isMobile || (!isCompact && !collapsed);

  const toggleSidebar = () => {
    if (isMobile) setMobileOpen((open) => !open);
    else setCollapsed((value) => !value);
  };

  const palette = {
    "--nx-paper": C.paper,
    "--nx-card": C.card,
    "--nx-white": C.white,
    "--nx-line": C.lineSoft,
    "--nx-ink": C.ink,
    "--nx-muted": C.muted,
    "--nx-faint": C.faint,
    "--nx-green": C.green,
    "--nx-greenBright": C.greenBright,
    "--nx-wash": C.greenWash,
    "--nx-blob": C.blob,
    "--nx-hover": "rgba(22, 21, 15, 0.045)",
    "--nx-r-sm": "8px",
    "--nx-r-md": "10px",
    "--nx-r-lg": "14px",
    "--nx-r-xl": "18px",
  } as CSSProperties;

  return (
    <div
      className="nx-console"
      data-expanded={expanded}
      data-mobile-open={mobileOpen}
      style={palette}
    >
      <Sidebar
        expanded={expanded}
        mobile={isMobile}
        onToggleExpanded={() => setCollapsed((value) => !value)}
        onCloseMobile={() => setMobileOpen(false)}
        onNavigate={() => setMobileOpen(false)}
      />

      {mobileOpen && isMobile && (
        <button
          type="button"
          className="nx-scrim"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="nx-shell">
        <ConsoleTopbar
          term={term}
          expanded={expanded}
          onOpenMobile={() => setMobileOpen(true)}
          onToggleSidebar={toggleSidebar}
        />
        <main className={`nx-main${contentClassName ? ` ${contentClassName}` : ""}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
