import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowsDownUp, DownloadSimple, MagnifyingGlass } from "@phosphor-icons/react";

import { downloadCsv } from "@/lib/csv";
import { EmptyState } from "@/components/ui/EmptyState";
import "@/components/ui/ui.css";
import { TablePagination } from "./TablePagination";
import type {
  TableColumn,
  TableFilter,
  TableKeySet,
  TableRow,
  TableSort,
} from "./types/console.types";

// The console's register table: a white card with a toolbar (search, sort,
// filters, palette keys, export), 56px rows on a divided header band, and a
// designed empty state. Rows with an href (or an onRowClick) open a detail page.
export function DataTable({
  title,
  subtitle,
  columns,
  rows,
  exportName,
  action,
  empty = "Nothing to show yet.",
  emptyTitle,
  emptyAction,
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
  emptyTitle?: string;
  emptyAction?: React.ReactNode;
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

  // A column sorts when the screen gave it a sort key; pressing its header
  // toggles direction and the "Sort by" menu stays in sync.
  const canSort = (key: string) => Boolean(sortOptions?.some((option) => option.key === key));
  const sortByHeader = (key: string) => {
    if (sortKey === key) setSortDesc((value) => !value);
    else {
      setSortKey(key);
      setSortDesc(defaultDesc(key));
    }
    resetPage();
  };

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
  const hasTools = rows.length > 0;

  const openRow = (row: TableRow) => {
    if (row.href) navigate(row.href);
    else onRowClick?.(row.id);
  };

  const clickable = Boolean(onRowClick) || rows.some((row) => row.href);

  return (
    <section className="ui-card ui-tablecard" style={{ marginBottom: 28 }}>
      {title ? (
        <header className="ui-card__head">
          <h2 className="ui-card__title">{title}</h2>
          {subtitle ? <span className="ui-card__sub">{subtitle}</span> : null}
          {action ? <div className="ui-card__action">{action}</div> : null}
        </header>
      ) : null}

      {hasTools ? (
        <div className="ui-toolbar">
          {rows.length > 6 ? (
            <label className="ui-toolbar__search">
              <MagnifyingGlass aria-hidden />
              <input
                className="ui-input"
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
            <select
              className="ui-select"
              style={{ width: "auto" }}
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
                  Sort: {option.label}
                </option>
              ))}
            </select>
          ) : null}

          {sortOptions?.length ? (
            <button
              type="button"
              className="ui-btn ui-btn--secondary ui-btn--sm"
              onClick={() => setSortDesc((value) => !value)}
              aria-label={sortDesc ? "Sort descending" : "Sort ascending"}
              title={sortDesc ? "Descending" : "Ascending"}
            >
              <ArrowsDownUp size={14} />
              {sortDesc ? "Desc" : "Asc"}
            </button>
          ) : null}

          {filters?.map((filter) => (
            <select
              key={filter.key}
              className="ui-select"
              style={{ width: "auto" }}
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

          <span className="ui-toolbar__spacer" />

          <span className="ui-card__sub" style={{ fontVariantNumeric: "tabular-nums" }}>
            {filtered.length} of {rows.length}
          </span>

          {exportName && exportable.length > 0 ? (
            <button
              type="button"
              className="ui-btn ui-btn--secondary ui-btn--sm"
              onClick={() =>
                downloadCsv(
                  exportName,
                  columns.map((column) => column.label),
                  exportable.map((row) => row.csv as (string | number)[]),
                )
              }
            >
              <DownloadSimple size={14} />
              Export CSV
            </button>
          ) : null}
        </div>
      ) : null}

      {visible.length > 0 ? (
        <>
          <div className="ui-table-scroll">
            <table className={`ui-table${clickable ? " is-clickable" : ""}`}>
              <thead>
                <tr>
                  {columns.map((column) => {
                    const sorted = sortKey === column.key;
                    return (
                      <th
                        key={column.key}
                        className={column.align === "right" ? "is-right" : undefined}
                        aria-sort={sorted ? (sortDesc ? "descending" : "ascending") : undefined}
                      >
                        {canSort(column.key) ? (
                          <button
                            type="button"
                            className={`nx-th-sort${sorted ? " is-sorted" : ""}`}
                            onClick={() => sortByHeader(column.key)}
                            title={`Sort by ${column.label}`}
                          >
                            {column.label}
                            <ArrowsDownUp size={11} weight="bold" aria-hidden />
                          </button>
                        ) : (
                          <span>{column.label}</span>
                        )}
                      </th>
                    );
                  })}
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
                    {columns.map((column, index) => (
                      <td
                        key={column.key}
                        className={column.align === "right" ? "is-right" : undefined}
                      >
                        {index === 0 && row.avatar ? (
                          <div className="ui-table__identity">
                            <span className="ui-avatar" aria-hidden>
                              {row.avatar}
                            </span>
                            <div style={{ minWidth: 0 }}>{row.cells[column.key]}</div>
                          </div>
                        ) : (
                          row.cells[column.key]
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ padding: "0 16px 12px" }}>
            <TablePagination page={current} pageCount={pageCount} onChange={setPage} />
          </div>
        </>
      ) : (
        <EmptyState
          title={emptyTitle ?? (rows.length === 0 ? "Nothing here yet" : "No matching rows")}
          text={rows.length === 0 ? empty : "Adjust the search or filters to see more."}
          action={rows.length === 0 ? emptyAction : undefined}
        />
      )}
    </section>
  );
}
