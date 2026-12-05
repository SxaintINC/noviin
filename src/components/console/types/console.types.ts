import type { ReactNode } from "react";
import type { SquaresFour } from "@phosphor-icons/react";

import type { TableKey } from "@/lib/table-keys";

// Any Phosphor icon component; `typeof` keeps the real component type so the
// nav config can't point at something that isn't an icon.
export type NavIcon = typeof SquaresFour;

export type NavItem = {
  kind?: "link";
  label: string;
  to: string;
  icon: NavIcon;
  badge?: string;
};

/** A column inside a folder's hover panel, e.g. People or Attendance. */
export type NavSection = {
  title: string;
  icon: NavIcon;
  items: NavItem[];
};

/** A rail entry that reveals its pages in a hover/focus panel. */
export type NavFolder = {
  kind: "folder";
  label: string;
  icon: NavIcon;
  sections: NavSection[];
};

export type NavEntry = NavItem | NavFolder;

export type NavGroup = {
  title: string;
  items: NavEntry[];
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
  /** Values the "Sort by" menu compares (column key → value). */
  sort?: Record<string, string | number>;
  /** Values the dropdown filters match (filter key → value). */
  filter?: Record<string, string>;
  /** Palette key this row belongs to, used by the swatch filter. */
  group?: string;
  /** Where a click on the row goes. */
  href?: string;
};

/** One "Sort by" entry; `key` is looked up in TableRow.sort. */
export type TableSort = { key: string; label: string };

/** One dropdown filter; `key` is looked up in TableRow.filter. */
export type TableFilter = { key: string; label: string; values: string[] };

/** A palette: the swatches above the table double as its filter keys. */
export type TableKeySet = { label: string; items: TableKey[] };
