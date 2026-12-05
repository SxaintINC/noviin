import { useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  ChevronsUpDown,
  LogOut,
  PanelLeftClose,
  Plus,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { APP_NAME, NoviinMark } from "@/components/kit";
import { clearCurrentUser, ensureSession } from "@/lib/session";
import { supabase, supabaseReady } from "@/lib/supabase";
import { NAV_SECTIONS, UTILITY_ITEM, type NavEntry } from "./console-nav";

// The console sidebar.
//
// One component owns the whole rail: section headings with flat items, the
// single expandable group (Academics, because it holds five pages), the create
// button, the pinned Settings row and the account popover. Collapsed it becomes
// a 72px strip of 44px icon squares with delayed tooltips. Active state is the
// accent tint with a 3px bar — never a black pill.

type Tip = { label: string; top: number; left: number };

export function Sidebar({
  expanded,
  mobile,
  onToggleExpanded,
  onCloseMobile,
  onNavigate,
}: {
  expanded: boolean;
  mobile: boolean;
  onToggleExpanded: () => void;
  onCloseMobile: () => void;
  onNavigate: () => void;
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = ensureSession();

  const [groups, setGroups] = useState<Record<string, boolean>>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const tipTimer = useRef<number | null>(null);

  const initials = (user.name || user.email || "N")
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const go = (to: string) => {
    setCreateOpen(false);
    setMenuOpen(false);
    onNavigate();
    navigate(to);
  };

  const logout = () => {
    clearCurrentUser();
    if (supabaseReady) void supabase.auth.signOut().catch(() => {});
    navigate("/login");
  };

  const showTip = (label: string, element: HTMLElement) => {
    if (expanded || mobile) return;
    window.clearTimeout(tipTimer.current ?? undefined);
    tipTimer.current = window.setTimeout(() => {
      const rect = element.getBoundingClientRect();
      const rail = element.closest(".nx-side")?.getBoundingClientRect();
      setTip({
        label,
        top: rect.top + rect.height / 2 - 14,
        left: (rail?.right ?? rect.right) + 10,
      });
    }, 150);
  };

  const hideTip = () => {
    window.clearTimeout(tipTimer.current ?? undefined);
    setTip(null);
  };

  const renderIcon = (Icon: LucideIcon, size = 20) => (
    <Icon size={size} strokeWidth={1.75} aria-hidden />
  );

  const isCurrent = (to: string) => pathname === to || pathname === `${to}/`;

  const renderEntry = (entry: NavEntry) => {
    if (entry.kind === "link") {
      return (
        <li key={entry.to}>
          <NavLink
            to={entry.to}
            end
            onClick={onNavigate}
            className="nx-item"
            data-label={entry.label}
            onMouseEnter={(event) => showTip(entry.label, event.currentTarget)}
            onMouseLeave={hideTip}
            onFocus={(event) => showTip(entry.label, event.currentTarget)}
            onBlur={hideTip}
          >
            {renderIcon(entry.icon)}
            <span className="nx-item-label">{entry.label}</span>
          </NavLink>
        </li>
      );
    }

    // A parent is only used for groups of four or more pages. Its children are
    // a single indented list with a guide line — no third level exists.
    const hasActiveChild = entry.children.some((child) => isCurrent(child.to));
    const open = groups[entry.label] ?? hasActiveChild;

    const toggleGroup = () => {
      if (!expanded) {
        onToggleExpanded();
        return;
      }
      setGroups((previous) => ({ ...previous, [entry.label]: !open }));
    };

    return (
      <li key={entry.label}>
        <button
          type="button"
          className={`nx-item nx-item--parent${hasActiveChild ? " is-current" : ""}`}
          aria-expanded={open}
          onClick={toggleGroup}
          data-label={entry.label}
          onMouseEnter={(event) => showTip(entry.label, event.currentTarget)}
          onMouseLeave={hideTip}
          onFocus={(event) => showTip(entry.label, event.currentTarget)}
          onBlur={hideTip}
        >
          {renderIcon(entry.icon)}
          <span className="nx-item-label">{entry.label}</span>
          <ChevronRight
            size={16}
            strokeWidth={1.75}
            className={`nx-chevron${open ? " is-open" : ""}`}
            aria-hidden
          />
        </button>

        {open && expanded ? (
          <ul className="nx-sub">
            {entry.children.map((child) => (
              <li key={child.to}>
                <NavLink
                  to={child.to}
                  end
                  onClick={onNavigate}
                  className="nx-subitem"
                  data-label={child.label}
                >
                  {child.label}
                </NavLink>
              </li>
            ))}
          </ul>
        ) : null}
      </li>
    );
  };

  return (
    <aside className="nx-side" data-expanded={expanded} aria-label="Console navigation">
      <div className="nx-side-head">
        <Link to="/home" className="nx-brand" onClick={onNavigate} aria-label={APP_NAME}>
          <NoviinMark size={26} />
          <span className="nx-brand-word">{APP_NAME}</span>
        </Link>

        {mobile ? (
          <button type="button" className="nx-collapse" onClick={onCloseMobile} aria-label="Close menu">
            <X size={18} strokeWidth={1.75} />
          </button>
        ) : (
          expanded && (
            <button
              type="button"
              className="nx-collapse"
              onClick={onToggleExpanded}
              aria-label="Collapse navigation"
              title="Collapse navigation"
            >
              <PanelLeftClose size={18} strokeWidth={1.75} />
            </button>
          )
        )}
      </div>

      <div className="nx-create-wrap">
        <button
          type="button"
          className="nx-create"
          onClick={() => {
            if (!expanded) {
              onToggleExpanded();
              return;
            }
            setMenuOpen(false);
            setCreateOpen((open) => !open);
          }}
          aria-haspopup="menu"
          aria-expanded={createOpen}
          aria-label="Create"
          title="Create"
        >
          <Plus size={18} strokeWidth={2} aria-hidden />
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
              <button type="button" role="menuitem" className="nx-pop-item" onClick={() => go("/exams")}>
                New exam
              </button>
              <button type="button" role="menuitem" className="nx-pop-item" onClick={() => go("/students")}>
                Add student
              </button>
              <button type="button" role="menuitem" className="nx-pop-item" onClick={() => go("/staff")}>
                Add staff
              </button>
            </div>
          </>
        )}
      </div>

      <nav className="nx-side-scroll" aria-label="Console sections">
        {NAV_SECTIONS.map((section) => (
          <div className="nx-section" key={section.title}>
            <div className="nx-section-label">{section.title}</div>
            <ul className="nx-list">{section.items.map(renderEntry)}</ul>
          </div>
        ))}
      </nav>

      <div className="nx-side-bottom">
        <NavLink
          to={UTILITY_ITEM.to}
          end
          onClick={onNavigate}
          className="nx-item nx-item--utility"
          data-label={UTILITY_ITEM.label}
          onMouseEnter={(event) => showTip(UTILITY_ITEM.label, event.currentTarget)}
          onMouseLeave={hideTip}
          onFocus={(event) => showTip(UTILITY_ITEM.label, event.currentTarget)}
          onBlur={hideTip}
        >
          {renderIcon(UTILITY_ITEM.icon)}
          <span className="nx-item-label">{UTILITY_ITEM.label}</span>
        </NavLink>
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
            aria-label={`${user.name || "Account"} menu`}
          >
            <span className="nx-avatar" aria-hidden>
              {initials}
            </span>
            <span className="nx-user-text">
              <span className="nx-user-name">{user.name?.trim() || "Administrator"}</span>
              <span className="nx-user-role">{user.role?.trim() || "Administrator"}</span>
            </span>
            <ChevronsUpDown size={14} strokeWidth={1.75} className="nx-user-caret" aria-hidden />
          </button>

          {menuOpen && (
            <>
              <button
                type="button"
                className="nx-menu-scrim"
                aria-label="Close account menu"
                onClick={() => setMenuOpen(false)}
              />
              <div className="nx-pop nx-user-menu" role="menu">
                <button type="button" role="menuitem" className="nx-pop-item" onClick={() => go("/settings")}>
                  Profile
                </button>
                <button type="button" role="menuitem" className="nx-pop-item" onClick={() => go("/setup")}>
                  School setup
                </button>
                <div className="nx-pop-sep" />
                <button type="button" role="menuitem" className="nx-pop-item is-danger" onClick={logout}>
                  <LogOut size={16} strokeWidth={1.75} aria-hidden />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {tip ? (
        <div className="nx-tip" role="tooltip" style={{ top: tip.top, left: tip.left }}>
          {tip.label}
        </div>
      ) : null}
    </aside>
  );
}
