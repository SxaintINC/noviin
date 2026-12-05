import { Link, useLocation } from "react-router-dom";
import { Calendar, Menu, PanelLeft } from "lucide-react";

import { APP_NAME } from "@/components/kit";
import { ensureSession } from "@/lib/session";
import { navItemFor } from "./console-nav";

// Sticky console header: drawer button on phones, the sidebar toggle on
// desktop, the current screen's name, the term pill and the signed-in account.
export function ConsoleTopbar({
  term,
  expanded,
  onOpenMobile,
  onToggleSidebar,
}: {
  term: string;
  expanded: boolean;
  onOpenMobile: () => void;
  onToggleSidebar: () => void;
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
        <Menu size={18} strokeWidth={1.75} />
      </button>

      <button
        type="button"
        className="nx-iconbtn nx-topbar-toggle"
        onClick={onToggleSidebar}
        aria-label={expanded ? "Collapse navigation" : "Expand navigation"}
        title={expanded ? "Collapse navigation" : "Expand navigation"}
      >
        <PanelLeft size={17} strokeWidth={1.75} />
      </button>

      <div className="nx-topbar-title">
        <strong>{current?.label ?? APP_NAME}</strong>
        <span>{user.school?.trim() || "Admin console"}</span>
      </div>

      <div className="nx-topbar-right">
        <span className="nx-term">
          <Calendar size={13} strokeWidth={1.75} />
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
