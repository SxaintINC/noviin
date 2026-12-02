import type { ReactNode } from "react";

// Screen title + one-line description, with optional actions on the right.
export function PageHead({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="nx-pagehead">
      <div>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="nx-pagehead-actions">{actions}</div> : null}
    </div>
  );
}
