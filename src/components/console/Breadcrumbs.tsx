import { Link } from "react-router-dom";
import { CaretRight } from "@phosphor-icons/react";

export type Crumb = { label: string; to?: string };

// Trail above a screen title: Home › Students › Chidera Okonkwo. The last item
// is the current page and is not a link.
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="nx-crumbs" aria-label="Breadcrumb">
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="nx-crumb">
            {item.to && !last ? (
              <Link to={item.to} className="nx-crumb-link">
                {item.label}
              </Link>
            ) : (
              <span className={last ? "nx-crumb-now" : undefined} aria-current={last ? "page" : undefined}>
                {item.label}
              </span>
            )}
            {!last ? <CaretRight size={11} weight="bold" className="nx-crumb-sep" /> : null}
          </span>
        );
      })}
    </nav>
  );
}
