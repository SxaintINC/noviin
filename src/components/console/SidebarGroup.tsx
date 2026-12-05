import { SidebarFolder } from "./SidebarFolder";
import { SidebarLink } from "./SidebarLink";
import type { NavGroup } from "./types/console.types";

// One quiet nav section. Sections are separated by a hairline in the sidebar;
// there are no uppercase labels to compete with the links themselves. Related
// pages live in folders, which reveal a floating panel on hover.
export function SidebarGroup({
  group,
  mobile = false,
  onNavigate,
}: {
  group: NavGroup;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <div className="nx-group" role="group" aria-label={group.title}>
      <div className="nx-group-items">
        {group.items.map((entry) =>
          entry.kind === "folder" ? (
            <SidebarFolder
              key={entry.label}
              folder={entry}
              mobile={mobile}
              onNavigate={onNavigate}
            />
          ) : (
            <SidebarLink key={entry.to} item={entry} onNavigate={onNavigate} />
          ),
        )}
      </div>
    </div>
  );
}
