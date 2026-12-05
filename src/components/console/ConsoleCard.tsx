import type { ReactNode } from "react";

// The console's standard panel: white surface, soft border, serif title.
export function ConsoleCard({
  title,
  subtitle,
  action,
  children,
}: {
  title?: string;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="nx-card">
      {title || action ? (
        <div className="nx-card-head">
          {title ? <h2 className="nx-card-title">{title}</h2> : null}
          {subtitle ? <span className="nx-card-sub">{subtitle}</span> : null}
          {action ? <div className="nx-card-action">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
