import { Link, useLocation } from "react-router-dom";
import { CalendarBlank, List, SidebarSimple } from "@phosphor-icons/react";

import { APP_NAME, SERIF } from "@/components/kit";
import { ensureSession } from "@/lib/session";
import { navItemFor } from "./console-nav";

// Sticky console header: drawer button on phones, rail toggle on desktop, the
// current screen's name, the term pill, and a shortcut to account settings.
export function ConsoleTopbar({
  collapsed,
  term,
  onOpenMobile,
  onToggleCollapse,
}: {
  collapsed: boolean;
  term: string;
  onOpenMobile: () => void;
  onToggleCollapse: () => void;
}) {
  const { pathname } = useLocation();
  const user = ensureSession();
  const current = navItemFor(pathname);

  const initials = (user.name || user.email || "N")
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="nx-topbar">
      <button
        type="button"
        className="nx-iconbtn nx-topbar-menu"
        onClick={onOpenMobile}
        aria-label="Open menu"
      >
        <List size={18} />
      </button>

      {collapsed && (
        <button
          type="button"
          className="nx-iconbtn nx-topbar-collapse"
          onClick={onToggleCollapse}
          aria-label="Expand sidebar"
          title="Expand sidebar"
        >
          <SidebarSimple size={17} />
        </button>
      )}

      <div className="nx-topbar-title">
        <strong style={{ fontFamily: SERIF }}>{current?.label ?? APP_NAME}</strong>
        <span>{user.school?.trim() || "Admin console"}</span>
      </div>

      <div className="nx-topbar-right">
        <span className="nx-term">
          <CalendarBlank size={13} />
          {term}
        </span>
        <Link to="/settings" className="nx-account" title="Account and school settings">
          <span className="nx-avatar">{initials}</span>
          <span className="nx-account-name">{user.name?.trim() || user.email || "Account"}</span>
        </Link>
      </div>
    </header>
  );
}
