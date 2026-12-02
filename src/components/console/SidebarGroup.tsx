import { SidebarLink } from "./SidebarLink";
import type { NavGroup } from "./types/console.types";

// A sidebar section: a tiny uppercase label when the panel is expanded, and a
// hairline divider when it is folded to the icon rail. The links themselves
// stay visible either way — nothing hides behind a disclosure triangle.
export function SidebarGroup({
  group,
  collapsed,
  onNavigate,
}: {
  group: NavGroup;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <div className="nx-group">
      <div className="nx-group-label" aria-hidden={collapsed}>
        {group.title}
      </div>
      <div className="nx-group-items">
        {group.items.map((item) => (
          <SidebarLink key={item.to} item={item} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
}
