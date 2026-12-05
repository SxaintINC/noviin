// ── CSV EXPORT ────────────────────────────────────────────────────────────────
// Client-side only: builds a CSV blob from a header + rows and hands it to the
// browser as a download. Used by the console tables and the reports page so
// their export buttons do something real.

export function downloadCsv(
  filename: string,
  header: string[],
  rows: (string | number)[][],
) {
  const cell = (value: string | number) => {
    const text = String(value ?? "");
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };

  const csv = [header, ...rows].map((line) => line.map(cell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
