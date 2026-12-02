import { useMemo, useState } from "react";
import { DownloadSimple, MagnifyingGlass } from "@phosphor-icons/react";

import { downloadCsv } from "@/lib/csv";
import type { TableColumn, TableRow } from "./types/console.types";

// Card-wrapped table for the console screens. It filters on plain row text and
// exports exactly what the caller marked for CSV, so the buttons are real.
export function DataTable({
  title,
  subtitle,
  columns,
  rows,
  exportName,
  action,
  empty = "Nothing to show yet.",
}: {
  title?: string;
  subtitle?: string;
  columns: TableColumn[];
  rows: TableRow[];
  exportName?: string;
  action?: React.ReactNode;
  empty?: string;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) => row.search.toLowerCase().includes(needle));
  }, [query, rows]);

  const exportable = rows.filter((row) => row.csv);

  return (
    <section className="nx-card">
      {title || action ? (
        <div className="nx-card-head">
          {title ? <h2 className="nx-card-title">{title}</h2> : null}
          {subtitle ? <span className="nx-card-sub">{subtitle}</span> : null}
          {action ? <div className="nx-card-action">{action}</div> : null}
        </div>
      ) : null}

      {(rows.length > 8 || exportName) && (
        <div className="nx-table-tools">
          {rows.length > 8 && (
            <label className="nx-search">
              <MagnifyingGlass size={13} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search this table"
                aria-label="Search this table"
              />
            </label>
          )}
          {exportName && exportable.length > 0 && (
            <button
              type="button"
              className="nx-btn"
              onClick={() =>
                downloadCsv(
                  exportName,
                  columns.map((column) => column.label),
                  exportable.map((row) => row.csv as (string | number)[]),
                )
              }
            >
              <DownloadSimple size={13} />
              Export CSV
            </button>
          )}
          <span className="nx-card-sub" style={{ marginLeft: "auto" }}>
            {filtered.length} of {rows.length}
          </span>
        </div>
      )}

      {filtered.length > 0 ? (
        <div className="nx-table-wrap">
          <table className="nx-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key} className={column.align === "right" ? "is-right" : undefined}>
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={column.align === "right" ? "is-right" : undefined}
                    >
                      {row.cells[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="nx-empty">{rows.length === 0 ? empty : `No rows match “${query.trim()}”.`}</div>
      )}
    </section>
  );
}
