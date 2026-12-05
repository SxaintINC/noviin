// ── SETTINGS LAYOUT ───────────────────────────────────────────────────────────
// The full-height shell shared by Settings and Billing & payments: an 80px
// header (title · school chip · action), a column of grouped nav rows that sits
// straight on the page gradient, and one white panel that fills the rest of the
// viewport to the right of the console sidebar.
//
// Nothing here is centred or max-width bound; the panel takes every pixel it is
// given and its body is the only scroller, so a short screen of settings still
// draws a tall panel instead of a card that dies mid-page.

import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Info, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ArrowSquareOutIcon } from "@phosphor-icons/react";

export type SettingsEntry = {
  key: string;
  label: string;
  icon: LucideIcon;
  /** Present when the section is its own route instead of a panel. */
  to?: string;
};

export type SettingsGroup = {
  key: string;
  label: string;
  icon: LucideIcon;
  items: SettingsEntry[];
};

function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "NV";
  return (words[0][0] + (words[1]?.[0] ?? "")).toUpperCase();
}

export function SettingsLayout({
  title,
  scope,
  actions,
  nav,
  active,
  onSelect,
  children,
}: {
  title: string;
  scope?: { name: string; sub?: string };
  actions?: ReactNode;
  nav: SettingsGroup[];
  active: string;
  onSelect?: (key: string) => void;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  // Groups open by default; only the ones the reader closed are tracked.
  const [closed, setClosed] = useState<Record<string, boolean>>({});

  const toggleGroup = (key: string) =>
    setClosed((current) => ({ ...current, [key]: !current[key] }));

  return (
    <div className="nx-settings-page">
      <header className="nx-settings-head">
        <h1 className="nx-settings-head__title">{title}</h1>

        {scope ? (
          <div className="nx-settings-head__scope">
            <span className="nx-settings-head__mark" aria-hidden>
              {initialsOf(scope.name)}
            </span>
            <div className="nx-settings-head__text">
              <div className="nx-settings-head__name">{scope.name}</div>
              {scope.sub ? <div className="nx-settings-head__sub">{scope.sub}</div> : null}
            </div>
          </div>
        ) : null}

        {actions ? <div className="nx-settings-head__actions">{actions}</div> : null}
      </header>

      <div className="nx-settings" data-collapsed={collapsed ? "true" : "false"}>
        <nav className="nx-settings-nav" aria-label={title}>
          <div className="nx-settings-nav__scroll">
            {nav.map((group) => {
              const GroupIcon = group.icon;
              const open = !closed[group.key];
              return (
                <div className="nx-settings-group" key={group.key}>
                  <button
                    type="button"
                    className="nx-settings-groupbtn"
                    aria-expanded={open}
                    title={collapsed ? group.label : undefined}
                    onClick={() => toggleGroup(group.key)}
                  >
                    <GroupIcon size={18} strokeWidth={1.75} aria-hidden />
                    <span className="nx-settings-groupbtn__label">{group.label}</span>
                    <ChevronDown className="nx-settings-groupbtn__chev" size={16} aria-hidden />
                  </button>

                    <ul className={`nx-settings-list ${open ? "is-open" : "is-closed"}`}>
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const body = (
                          <>
                            <span className="nx-settings-link__icon" aria-hidden>
                              <Icon size={18} strokeWidth={1.75} />
                            </span>
                            <span className="nx-settings-link__label">{item.label}</span>
                            {item.to ? (
                              <ArrowSquareOutIcon
                                className="nx-settings-link__out"
                                size={14}
                                aria-hidden
                              />
                            ) : null}
                          </>
                        );
                        return (
                          <li key={item.key}>
                            {item.to ? (
                              <Link
                                to={item.to}
                                className="nx-settings-link"
                                title={collapsed ? item.label : undefined}
                              >
                                {body}
                              </Link>
                            ) : (
                              <button
                                type="button"
                                className="nx-settings-link"
                                aria-current={active === item.key ? "page" : undefined}
                                title={collapsed ? item.label : undefined}
                                onClick={() => onSelect?.(item.key)}
                              >
                                {body}
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                </div>
              );
            })}
          </div>

          <div className="nx-settings-foot">
            <button
              type="button"
              className="nx-settings-collapse"
              aria-label={collapsed ? "Expand settings navigation" : "Collapse settings navigation"}
              title={collapsed ? "Expand navigation" : "Collapse navigation"}
              onClick={() => setCollapsed((value) => !value)}
            >
              {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>
          </div>
        </nav>

        <div className="nx-settings-main">{children}</div>
      </div>
    </div>
  );
}

// ── PANEL ────────────────────────────────────────────────────────────────────
// One white panel per screen: a header row (title + hint, then search, filter
// and the primary action) over a body that owns the scrolling.

export function SettingsPanel({
  title,
  hint,
  tools,
  tabs,
  tab,
  onTab,
  bodyClassName,
  children,
}: {
  title: string;
  hint?: string;
  tools?: ReactNode;
  tabs?: { key: string; label: string }[];
  tab?: string;
  onTab?: (key: string) => void;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <section className="nx-panel">
      <header className="nx-panel-head">
        <div className="nx-panel-head__title">
          <h2 className="nx-panel-title">{title}</h2>
          {hint ? (
            <span className="nx-hint" title={hint} aria-label={hint}>
              <Info size={15} aria-hidden />
            </span>
          ) : null}
        </div>
        {tools ? <div className="nx-panel-tools">{tools}</div> : null}
      </header>

      {tabs?.length ? (
        <div className="nx-tabs" role="tablist">
          {tabs.map((entry) => (
            <button
              key={entry.key}
              type="button"
              role="tab"
              className="nx-tab"
              aria-selected={tab === entry.key}
              onClick={() => onTab?.(entry.key)}
            >
              {entry.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className={bodyClassName ?? "nx-panel-body"}>{children}</div>
    </section>
  );
}
