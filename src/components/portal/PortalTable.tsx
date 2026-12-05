// ── PORTAL TABLE ──────────────────────────────────────────────────────────────
// Plain data table for the portals. It stays horizontal-scrollable on phones
// instead of collapsing, so score sheets keep their column alignment.

import type { ReactNode } from "react";
import { C } from "@/components/kit";

export type PortalColumn = {
  key: string;
  label: string;
  align?: "left" | "right";
};

export function PortalTable({
  columns,
  rows,
  empty = "Nothing to show yet.",
}: {
  columns: PortalColumn[];
  rows: { id: string; cells: Record<string, ReactNode> }[];
  empty?: string;
}) {
  if (!rows.length) {
    return <div style={{ padding: "18px 4px", fontSize: 13.5, color: C.faint }}>{empty}</div>;
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                style={{
                  textAlign: column.align === "right" ? "right" : "left",
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.9px",
                  textTransform: "uppercase",
                  color: C.faint,
                  padding: "10px 14px",
                  borderBottom: `1px solid ${C.lineSoft}`,
                  whiteSpace: "nowrap",
                }}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  style={{
                    textAlign: column.align === "right" ? "right" : "left",
                    padding: "11px 14px",
                    borderBottom: `1px solid ${C.lineSoft}`,
                    color: C.ink,
                    whiteSpace: "nowrap",
                  }}
                >
                  {row.cells[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
