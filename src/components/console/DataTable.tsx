import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowsDownUp, DownloadSimple, MagnifyingGlass } from "@phosphor-icons/react";

import { downloadCsv } from "@/lib/csv";
import { TablePagination } from "./TablePagination";
import type {
  TableColumn,
  TableFilter,
  TableKeySet,
  TableRow,
  TableSort,
} from "./types/console.types";

// Card-wrapped register table. Above the rows: text search, a "Sort by" menu,
// dropdown filters, and the palette swatches that act as filter keys. Below
// them: pagination. Rows with an href (or an onRowClick) open a detail page.
export function DataTable({
  title,
  subtitle,
  columns,
  rows,
  exportName,
  action,
  empty = "Nothing to show yet.",
  sortOptions,
  filters,
  keys,
  onRowClick,
  pageSize = 10,
}: {
  title?: string;
  subtitle?: string;
  columns: TableColumn[];
  rows: TableRow[];
  exportName?: string;
  action?: React.ReactNode;
  empty?: string;
  sortOptions?: TableSort[];
  filters?: TableFilter[];
  keys?: TableKeySet;
  onRowClick?: (id: string) => void;
  pageSize?: number;
}) {
  const navigate = useNavigate();

  // Numeric columns open high-to-low, text columns A-to-Z.
  const defaultDesc = (key: string) => {
    const sample = rows.find((row) => row.sort && key in row.sort)?.sort?.[key];
    return typeof sample === "number";
  };

  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState(sortOptions?.[0]?.key ?? "");
  const [sortDesc, setSortDesc] = useState(() => defaultDesc(sortOptions?.[0]?.key ?? ""));
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [activeKeys, setActiveKeys] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const resetPage = () => setPage(1);

  const filtered = useMemo(() => {
    let result = rows;

    const needle = query.trim().toLowerCase();
    if (needle) result = result.filter((row) => row.search.toLowerCase().includes(needle));

    if (filters) {
      for (const filter of filters) {
        const value = activeFilters[filter.key];
        if (value) result = result.filter((row) => row.filter?.[filter.key] === value);
      }
    }

    if (activeKeys.length) {
      result = result.filter((row) => row.group && activeKeys.includes(row.group));
    }

    if (sortKey) {
      const direction = sortDesc ? -1 : 1;
      result = [...result].sort((a, b) => {
        const left = a.sort?.[sortKey] ?? "";
        const right = b.sort?.[sortKey] ?? "";
        if (typeof left === "number" && typeof right === "number") {
          return (left - right) * direction;
        }
        return String(left).localeCompare(String(right)) * direction;
      });
    }

    return result;
  }, [rows, query, filters, activeFilters, activeKeys, sortKey, sortDesc]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);
  const exportable = filtered.filter((row) => row.csv);
  const hasTools = rows.length > 6 || Boolean(exportName && exportable.length);

  const openRow = (row: TableRow) => {
    if (row.href) navigate(row.href);
    else onRowClick?.(row.id);
  };

  const clickable = Boolean(onRowClick) || rows.some((row) => row.href);

  return (
    <section className="nx-card">
      {title || action ? (
        <div className="nx-card-head">
          {title ? <h2 className="nx-card-title">{title}</h2> : null}
          {subtitle ? <span className="nx-card-sub">{subtitle}</span> : null}
          {action ? <div className="nx-card-action">{action}</div> : null}
        </div>
      ) : null}

      {hasTools ? (
        <div className="nx-table-tools">
          {rows.length > 6 ? (
            <label className="nx-search">
              <MagnifyingGlass size={13} />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  resetPage();
                }}
                placeholder="Search this table"
                aria-label="Search this table"
              />
            </label>
          ) : null}

          {sortOptions?.length ? (
            <div className="nx-tool-group">
              <span className="nx-tool-label">Sort by</span>
              <span className="nx-select">
                <select
                  value={sortKey}
                  onChange={(event) => {
                    setSortKey(event.target.value);
                    setSortDesc(defaultDesc(event.target.value));
                    resetPage();
                  }}
                  aria-label="Sort by"
                >
                  {sortOptions.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </span>
              <button
                type="button"
                className="nx-tool-icon"
                onClick={() => setSortDesc((value) => !value)}
                aria-label={sortDesc ? "Sort descending" : "Sort ascending"}
                title={sortDesc ? "Descending" : "Ascending"}
              >
                <ArrowsDownUp size={13} />
              </button>
            </div>
          ) : null}

          {filters?.map((filter) => (
            <span key={filter.key} className="nx-select">
              <select
                value={activeFilters[filter.key] ?? ""}
                onChange={(event) => {
                  const value = event.target.value;
                  setActiveFilters((previous) => ({ ...previous, [filter.key]: value }));
                  resetPage();
                }}
                aria-label={`Filter by ${filter.label}`}
              >
                <option value="">{`All ${filter.label.toLowerCase()}`}</option>
                {filter.values.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </span>
          ))}

          {keys ? (
            <div className="nx-keys" role="group" aria-label={`Filter by ${keys.label}`}>
              {keys.items.map((item) => {
                const active = activeKeys.includes(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    className="nx-key"
                    aria-pressed={active}
                    title={`${item.label} — filter by this key`}
                    onClick={() => {
                      setActiveKeys((previous) =>
                        previous.includes(item.key)
                          ? previous.filter((entry) => entry !== item.key)
                          : [...previous, item.key],
                      );
                      resetPage();
                    }}
                  >
                    <span className="nx-key-dot" style={{ background: item.color }} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          ) : null}

          {exportName && exportable.length > 0 ? (
            <button
              type="button"
              className="nx-btn"
              style={{ marginLeft: "auto" }}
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
          ) : null}

          <span className="nx-card-sub" style={{ marginLeft: exportName ? 0 : "auto" }}>
            {filtered.length} of {rows.length}
          </span>
        </div>
      ) : null}

      {visible.length > 0 ? (
        <>
          <div className="nx-table-wrap">
            <table className={`nx-table${clickable ? " is-clickable" : ""}`}>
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
                {visible.map((row) => (
                  <tr
                    key={row.id}
                    tabIndex={clickable ? 0 : undefined}
                    aria-label={clickable ? `Open ${row.search.split(" ").slice(0, 3).join(" ")}` : undefined}
                    onClick={(event) => {
                      if (!clickable) return;
                      if ((event.target as HTMLElement).closest("button, a, input, select")) return;
                      openRow(row);
                    }}
                    onKeyDown={(event) => {
                      if (!clickable) return;
                      if (event.key !== "Enter" && event.key !== " ") return;
                      if ((event.target as HTMLElement).closest("button, a, input, select")) return;
                      event.preventDefault();
                      openRow(row);
                    }}
                  >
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

          <TablePagination page={current} pageCount={pageCount} onChange={setPage} />
        </>
      ) : (
        <div className="nx-empty">
          {rows.length === 0
            ? empty
            : `No rows match the current search or filters.`}
        </div>
      )}
    </section>
  );
}
