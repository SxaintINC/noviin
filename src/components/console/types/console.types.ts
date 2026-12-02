import type { ReactNode } from "react";
import type { SquaresFour } from "@phosphor-icons/react";

// Any Phosphor icon component; `typeof` keeps the real component type so the
// nav config can't point at something that isn't an icon.
export type NavIcon = typeof SquaresFour;

export type NavItem = {
  label: string;
  to: string;
  icon: NavIcon;
  badge?: string;
};

export type NavGroup = {
  title: string;
  items: NavItem[];
};

export type TableColumn = {
  key: string;
  label: string;
  align?: "left" | "right";
};

export type TableRow = {
  id: string;
  cells: Record<string, ReactNode>;
  /** Plain text used by the table's filter box. */
  search: string;
  /** Plain values used by the CSV export; omitted rows are not exported. */
  csv?: (string | number)[];
};
