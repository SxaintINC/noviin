// ── SETTINGS ──────────────────────────────────────────────────────────────────
// The school profile and setup summary, with a route back into the setup
// console (where those values are actually edited) and a real sign out.

import { Link, useNavigate } from "react-router-dom";
import { ArrowSquareOut, SignOut } from "@phosphor-icons/react";

import { ConsoleShell } from "@/components/console/ConsoleShell";
import { ConsoleCard } from "@/components/console/ConsoleCard";
import { PageHead } from "@/components/console/PageHead";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { buildSchoolData } from "@/lib/school-data";
import { loadOnboarding } from "@/lib/onboarding-store";
import { clearCurrentUser, ensureSession } from "@/lib/session";
import { supabase, supabaseReady } from "@/lib/supabase";

export function SettingsFeature() {
  const navigate = useNavigate();
  const user = ensureSession();
  const account = user.email?.toLowerCase() ?? "";
  const data = buildSchoolData(account);
  const onboarding = loadOnboarding(account);

  const rows = [
    { label: "School", value: user.school?.trim() || "Not set" },
    { label: "Administrator", value: user.name?.trim() || "Not set" },
    { label: "Email", value: user.email || "Not set" },
    { label: "Role", value: user.role?.trim() || "Administrator" },
    { label: "Session", value: data.session },
    { label: "Current term", value: data.currentTerm },
  ];

  const logout = () => {
    clearCurrentUser();
    if (supabaseReady) void supabase.auth.signOut().catch(() => {});
    navigate("/login");
  };

  return (
    <ConsoleShell>
      <PageHead
        title="Settings"
        description="Your school profile, the values from setup, and the account signed in to this console."
        actions={
          <Link className="nx-btn is-primary" to="/setup">
            <ArrowSquareOut size={13} />
            Open school setup
          </Link>
        }
      />

      <StatGrid>
        <StatTile label="Classes" value={onboarding?.classes.length ?? data.classes.length} note="from setup" />
        <StatTile label="Subjects" value={onboarding?.subjects.length ?? data.subjects.length} note="from setup" />
        <StatTile label="Grading bands" value={onboarding?.grading.length ?? data.grading.length} note="from setup" />
        <StatTile label="Fee items" value={onboarding?.fees.length ?? 0} note="from setup" />
      </StatGrid>

      <div className="nx-grid2">
        <ConsoleCard title="School profile">
          <div className="nx-rows">
            {rows.map((row) => (
              <div key={row.label} className="nx-row">
                <span className="nx-row-sub" style={{ flex: 1 }}>
                  {row.label}
                </span>
                <b style={{ fontSize: 13, textAlign: "right" }}>{row.value}</b>
              </div>
            ))}
          </div>
        </ConsoleCard>

        <ConsoleCard title="Account">
          <div className="nx-rows">
            <div className="nx-row">
              <div className="nx-row-main">
                <div className="nx-row-title">{user.name?.trim() || "Administrator"}</div>
                <div className="nx-row-sub">{user.email || "No email on this session"}</div>
              </div>
            </div>
          </div>
          <button type="button" className="nx-btn" onClick={logout} style={{ marginTop: 12 }}>
            <SignOut size={13} />
            Log out
          </button>
        </ConsoleCard>
      </div>
    </ConsoleShell>
  );
}
