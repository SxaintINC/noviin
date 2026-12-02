import { NavLink } from "react-router-dom";

import type { NavItem } from "./types/console.types";

// One sidebar entry. The label collapses to zero width with the panel, and the
// native title tooltip keeps the icon unambiguous while the rail is folded.
// Nested entries are the inline children of a folder on phones.
export function SidebarLink({
  item,
  onNavigate,
  nested = false,
}: {
  item: NavItem;
  onNavigate?: () => void;
  nested?: boolean;
}) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      end
      onClick={onNavigate}
      title={item.label}
      className={({ isActive }) =>
        `nx-item${nested ? " is-sub" : ""}${isActive ? " is-active" : ""}`
      }
    >
      {({ isActive }) => (
        <>
          <span className="nx-item-icon">
            <Icon size={nested ? 16 : 18} weight={isActive ? "fill" : "regular"} />
          </span>
          <span className="nx-item-label">{item.label}</span>
          {item.badge ? <span className="nx-item-badge">{item.badge}</span> : null}
        </>
      )}
    </NavLink>
  );
}
