import type { ReactNode } from "react";

import { Breadcrumbs, type Crumb } from "./Breadcrumbs";

// Screen title + one-line description, with optional actions on the right and
// an optional breadcrumb trail above the title.
export function PageHead({
  title,
  description,
  actions,
  trail,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  trail?: Crumb[];
}) {
  return (
    <div className="nx-pagehead">
      <div>
        {trail?.length ? <Breadcrumbs items={trail} /> : null}
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="nx-pagehead-actions">{actions}</div> : null}
    </div>
  );
}
