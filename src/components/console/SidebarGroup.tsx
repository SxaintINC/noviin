import { SidebarLink } from "./SidebarLink";
import type { NavGroup } from "./types/console.types";

// One quiet nav section. Sections are separated by a hairline in the sidebar;
// there are no uppercase labels to compete with the links themselves.
export function SidebarGroup({
  group,
  onNavigate,
}: {
  group: NavGroup;
  onNavigate?: () => void;
}) {
  return (
    <div className="nx-group" role="group" aria-label={group.title}>
      <div className="nx-group-items">
        {group.items.map((item) => (
          <SidebarLink key={item.to} item={item} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
}
