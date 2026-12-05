// ── PAGE HEADER ───────────────────────────────────────────────────────────────
// Breadcrumb, serif title, one-line subtitle on the left; the primary action on
// the right. The console's PageHead delegates here so all 14 screens match.

import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { CaretRight } from "@phosphor-icons/react";

import "./ui.css";

export type Crumb = { label: string; to?: string };

export function PageHeader({
  trail,
  title,
  description,
  actions,
}: {
  trail?: Crumb[];
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="ui-pagehead">
      <div className="ui-pagehead__text">
        {trail?.length ? (
          <nav className="ui-crumbs" aria-label="Breadcrumb">
            {trail.map((crumb, index) => {
              const last = index === trail.length - 1;
              return (
                <span key={`${crumb.label}-${index}`} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  {crumb.to && !last ? <Link to={crumb.to}>{crumb.label}</Link> : <span>{crumb.label}</span>}
                  {!last ? <CaretRight size={11} weight="bold" aria-hidden /> : null}
                </span>
              );
            })}
          </nav>
        ) : null}
        <h1 className="ui-pagehead__title">{title}</h1>
        {description ? <p className="ui-pagehead__sub">{description}</p> : null}
      </div>
      {actions ? <div className="ui-pagehead__actions">{actions}</div> : null}
    </header>
  );
}
