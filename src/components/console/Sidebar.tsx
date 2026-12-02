import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  CaretUpDown,
  FileText,
  GearSix,
  GraduationCap,
  Plus,
  SidebarSimple,
  SignOut,
  Users,
  X,
} from "@phosphor-icons/react";

import { APP_NAME, NoviinLogo, NoviinMark } from "@/components/kit";
import { clearCurrentUser, ensureSession } from "@/lib/session";
import { supabase, supabaseReady } from "@/lib/supabase";
import { NAV_GROUPS } from "./console-nav";
import { SidebarFolderProvider } from "./SidebarFolder";
import { SidebarGroup } from "./SidebarGroup";

// Quick-create destinations. Each one is a real screen, so the menu never
// promises an action the console cannot deliver yet.
const CREATE_ACTIONS = [
  { label: "New exam", to: "/exams", icon: FileText },
  { label: "Add student", to: "/students", icon: Users },
  { label: "Add staff", to: "/staff", icon: GraduationCap },
];

// The admin sidebar: a single-line brand, a Create action, three quiet nav
// sections split by hairlines, and the signed-in account at the bottom. On
// desktop it folds into a floating icon rail; on phones it slides in as a
// drawer.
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
  const { pathname } = useLocation();
  const user = ensureSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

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
        <Link to="/home" className="nx-brand" onClick={onNavigate} title={APP_NAME}>
          {collapsed ? <NoviinMark size={28} /> : <NoviinLogo height={24} />}
        </Link>

        {mobile ? (
          <button
            type="button"
            className="nx-collapse"
            onClick={onCloseMobile}
            aria-label="Close menu"
            title="Close menu"
          >
            <X size={16} weight="bold" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              className="nx-collapse"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <SidebarSimple size={16} />
            </button>
          )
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

      <div className="nx-side-scroll">
        <SidebarFolderProvider key={pathname}>
          {NAV_GROUPS.map((group) => (
            <SidebarGroup
              key={group.title}
              group={group}
              mobile={mobile}
              onNavigate={onNavigate}
            />
          ))}
        </SidebarFolderProvider>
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
              <span className="nx-user-mail">{user.role?.trim() || "Administrator"}</span>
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
