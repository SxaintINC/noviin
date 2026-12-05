import { Link } from "react-router-dom";
import { CaretLeft } from "@phosphor-icons/react";

import { SERIF } from "@/components/kit";
import { Breadcrumbs, type Crumb } from "@/components/console/Breadcrumbs";

// Shared header for the student and teacher profile screens: breadcrumb trail,
// avatar, name, a status pill and the facts that identify the record. Actions
// (new password, open portal) sit on the right.
export function ProfileHeader({
  trail,
  initials,
  name,
  subtitle,
  status,
  facts,
  actions,
}: {
  trail: Crumb[];
  initials: string;
  name: string;
  subtitle: string;
  status?: React.ReactNode;
  facts: { label: string; value: React.ReactNode }[];
  actions?: React.ReactNode;
}) {
  return (
    <section className="nx-profile">
      <Breadcrumbs items={trail} />

      <div className="nx-profile-head">
        <span className="nx-profile-avatar">{initials}</span>
        <div className="nx-profile-id">
          <h1 style={{ fontFamily: SERIF }}>{name}</h1>
          <div className="nx-profile-sub">
            <span>{subtitle}</span>
            {status}
          </div>
        </div>
        <div className="nx-profile-actions">
          {actions}
          <Link to={trail[1]?.to ?? "/home"} className="nx-btn">
            <CaretLeft size={12} weight="bold" />
            Back
          </Link>
        </div>
      </div>

      <dl className="nx-profile-facts">
        {facts.map((fact) => (
          <div key={fact.label} className="nx-profile-fact">
            <dt>{fact.label}</dt>
            <dd>{fact.value || "—"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
