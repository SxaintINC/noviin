import type { ReactNode } from "react";

import type { TableKey } from "@/lib/table-keys";

// Table contracts for the console's DataTable. Navigation types live with the
// nav config in ./console-nav.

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
  /** Initials shown in a tinted circle before the first cell. */
  avatar?: string;
};

/** One "Sort by" entry; `key` is looked up in TableRow.sort. */
export type TableSort = { key: string; label: string };

/** One dropdown filter; `key` is looked up in TableRow.filter. */
export type TableFilter = { key: string; label: string; values: string[] };

/** A palette: the swatches above the table double as its filter keys. */
export type TableKeySet = { label: string; items: TableKey[] };
