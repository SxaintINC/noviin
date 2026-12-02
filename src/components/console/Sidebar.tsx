import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CaretUpDown,
  FileText,
  GearSix,
  GraduationCap,
  MagnifyingGlass,
  Plus,
  SidebarSimple,
  SignOut,
  Users,
  X,
} from "@phosphor-icons/react";

import { APP_NAME, NoviinMark } from "@/components/kit";
import { clearCurrentUser, ensureSession } from "@/lib/session";
import { supabase, supabaseReady } from "@/lib/supabase";
import { NAV_GROUPS } from "./console-nav";
import { SidebarGroup } from "./SidebarGroup";

// Quick-create destinations. Each one is a real screen, so the menu never
// promises an action the console cannot deliver yet.
const CREATE_ACTIONS = [
  { label: "New exam", to: "/exams", icon: FileText },
  { label: "Add student", to: "/students", icon: Users },
  { label: "Add staff", to: "/staff", icon: GraduationCap },
];

// The admin sidebar: brand + school at the top, a Create action, a menu filter,
// grouped routes, and the signed-in account at the bottom. On desktop it folds
// into a floating icon rail; on phones the same panel slides in as a drawer.
export function Sidebar({
  collapsed,
  onToggleCollapse,
  onNavigate,
  mobile = false,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate?: () => void;
  mobile?: boolean;
  onCloseMobile?: () => void;
}) {
  const navigate = useNavigate();
  const user = ensureSession();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Focus the menu filter, expanding the rail first when it is collapsed.
  const focusSearch = () => {
    if (collapsed) {
      onToggleCollapse();
      window.setTimeout(() => searchRef.current?.focus(), 340);
    } else {
      searchRef.current?.focus();
    }
  };

  // "/" focuses the menu filter, like the keyboard hint on the field.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const el = document.activeElement;
      const typing =
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        (el instanceof HTMLElement && el.isContentEditable);
      if (event.key === "/" && !typing) {
        event.preventDefault();
        focusSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // focusSearch closes over `collapsed`; re-bind when the rail changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collapsed]);

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return NAV_GROUPS;
    return NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => item.label.toLowerCase().includes(needle)),
    })).filter((group) => group.items.length > 0);
  }, [query]);

  const initials = (user.name || user.email || "N")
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

  const go = (to: string) => {
    setCreateOpen(false);
    setMenuOpen(false);
    onNavigate?.();
    navigate(to);
  };

  return (
    <aside className="nx-side" aria-label="Console navigation">
      <div className="nx-side-head">
        <Link
          to="/home"
          className="nx-brand"
          onClick={onNavigate}
          title={user.school?.trim() || APP_NAME}
        >
          <span className="nx-brand-mark">
            <NoviinMark size={28} color="currentColor" />
          </span>
          <span className="nx-brand-text">
            <span className="nx-brand-name">{user.school?.trim() || APP_NAME}</span>
            <span className="nx-brand-role">{user.role?.trim() || "Administrator"}</span>
          </span>
        </Link>

        {mobile ? (
          <button
            type="button"
            className="nx-collapse"
            onClick={onCloseMobile}
            aria-label="Close menu"
            title="Close menu"
          >
            <X size={15} weight="bold" />
          </button>
        ) : (
          <button
            type="button"
            className="nx-collapse"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <SidebarSimple size={15} />
          </button>
        )}
      </div>

      <div className="nx-create-wrap">
        <button
          type="button"
          className="nx-create"
          onClick={() => {
            setMenuOpen(false);
            setCreateOpen((open) => !open);
          }}
          aria-haspopup="menu"
          aria-expanded={createOpen}
          title="Create"
        >
          <span className="nx-create-icon">
            <Plus size={18} weight="bold" />
          </span>
          <span className="nx-create-label">Create</span>
          <CaretUpDown size={12} weight="bold" className="nx-create-caret" />
        </button>

        {createOpen && (
          <>
            <button
              type="button"
              className="nx-menu-scrim"
              aria-label="Close create menu"
              onClick={() => setCreateOpen(false)}
            />
            <div className="nx-pop nx-create-menu" role="menu" aria-label="Create">
              <div className="nx-pop-title">Create</div>
              {CREATE_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.to}
                    type="button"
                    role="menuitem"
                    className="nx-pop-item"
                    onClick={() => go(action.to)}
                  >
                    <Icon size={16} />
                    {action.label}
                  </button>
                );
              })}
              <div className="nx-pop-sep" />
              <button
                type="button"
                role="menuitem"
                className="nx-pop-item"
                onClick={() => go("/setup")}
              >
                <GearSix size={16} />
                School setup
              </button>
            </div>
          </>
        )}
      </div>

      <div className="nx-side-search-wrap" aria-hidden={collapsed}>
        <div className="nx-side-search">
          <MagnifyingGlass size={13} />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search menu"
            aria-label="Search menu"
            tabIndex={collapsed ? -1 : undefined}
          />
          <span className="nx-kbd">/</span>
        </div>
      </div>

      <button
        type="button"
        className="nx-rail-search"
        onClick={focusSearch}
        aria-label="Search menu"
        title="Search menu"
      >
        <MagnifyingGlass size={17} />
      </button>

      <div className="nx-side-scroll">
        {groups.map((group) => (
          <SidebarGroup
            key={group.title}
            group={group}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
        ))}
        {query.trim() && groups.length === 0 && (
          <div className="nx-side-note">No menu items match “{query.trim()}”.</div>
        )}
      </div>

      <div className="nx-side-foot">
        <div className="nx-user-wrap">
          <button
            type="button"
            className="nx-user"
            onClick={() => {
              setCreateOpen(false);
              setMenuOpen((open) => !open);
            }}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            title={`${user.name || "Administrator"} · Account`}
          >
            <span className="nx-avatar">{initials}</span>
            <span className="nx-user-text">
              <span className="nx-user-name">{user.name?.trim() || "Administrator"}</span>
              <span className="nx-user-mail">{user.email || "Sign in to sync"}</span>
            </span>
            <CaretUpDown size={12} weight="bold" className="nx-user-caret" />
          </button>

          {menuOpen && (
            <>
              <button
                type="button"
                className="nx-menu-scrim"
                aria-label="Close account menu"
                onClick={() => setMenuOpen(false)}
              />
              <div className="nx-pop nx-account-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="nx-pop-item"
                  onClick={() => go("/settings")}
                >
                  <GearSix size={16} />
                  School settings
                </button>
                <div className="nx-pop-sep" />
                <button type="button" role="menuitem" className="nx-pop-item" onClick={logout}>
                  <SignOut size={16} />
                  Log out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
