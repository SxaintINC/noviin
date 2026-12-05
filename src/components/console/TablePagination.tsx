import { CaretLeft, CaretRight, DotsThree } from "@phosphor-icons/react";

// Page numbers with first/last pinned and an ellipsis in the middle, e.g.
// 1 … 4 5 6 … 10. Used by DataTable under every long register.
export function TablePagination({
  page,
  pageCount,
  onChange,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;

  const numbers = pageNumbers(page, pageCount);

  return (
    <nav className="nx-pager" aria-label="Table pages">
      <button
        type="button"
        className="nx-pager-step"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
      >
        <CaretLeft size={12} weight="bold" />
        Previous
      </button>

      {numbers.map((entry, index) =>
        entry === "gap" ? (
          <span key={`gap-${index}`} className="nx-pager-gap" aria-hidden>
            <DotsThree size={16} weight="bold" />
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            className="nx-pager-num"
            aria-current={entry === page ? "page" : undefined}
            onClick={() => onChange(entry)}
          >
            {entry}
          </button>
        ),
      )}

      <button
        type="button"
        className="nx-pager-step"
        onClick={() => onChange(page + 1)}
        disabled={page >= pageCount}
      >
        Next
        <CaretRight size={12} weight="bold" />
      </button>
    </nav>
  );
}

function pageNumbers(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);

  const pages = new Set<number>([1, pageCount, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((value) => pages.add(value));
  if (page >= pageCount - 2) {
    [pageCount - 1, pageCount - 2, pageCount - 3].forEach((value) => pages.add(value));
  }

  const sorted = [...pages].filter((value) => value >= 1 && value <= pageCount).sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((value, index) => {
    if (index > 0 && value - sorted[index - 1] > 1) result.push("gap");
    result.push(value);
  });
  return result;
}
