// ── FEES ──────────────────────────────────────────────────────────────────────
// Term fee collection: the school's fee structure from setup, how much each
// class should have paid, and what is still outstanding.

import { useMemo } from "react";

import { StatusPill } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { ConsoleCard } from "@/components/console/ConsoleCard";
import { DataTable } from "@/components/console/DataTable";
import { PageHead } from "@/components/console/PageHead";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { buildSchoolData } from "@/lib/school-data";
import { loadOnboarding } from "@/lib/onboarding-store";
import { currentUser } from "@/lib/session";

const naira = (amount: number) => `₦${Math.round(amount).toLocaleString("en-NG")}`;

export function FeesFeature() {
  const account = currentUser()?.email?.toLowerCase() ?? "";
  const data = useMemo(() => buildSchoolData(account), [account]);
  const onboarding = useMemo(() => loadOnboarding(account), [account]);

  const rate = data.collected / Math.max(1, data.expected);
  const perStudent = data.expected / Math.max(1, data.students.length);

  const rows = data.population.map((row, index) => {
    const expected = perStudent * row.students;
    // Slight per-class spread around the school-wide collection rate.
    const classRate = Math.min(0.98, Math.max(0.4, rate + ((index % 5) - 2) * 0.06));
    const collected = expected * classRate;
    return {
      id: row.name,
      search: row.name,
      csv: [row.name, row.students, naira(expected), naira(collected), naira(expected - collected)],
      cells: {
        klass: row.name,
        students: row.students,
        expected: naira(expected),
        collected: naira(collected),
        outstanding: (
          <StatusPill tone={classRate > 0.8 ? "green" : classRate > 0.6 ? "amber" : "red"}>
            {naira(expected - collected)}
          </StatusPill>
        ),
      },
    };
  });

  return (
    <ConsoleShell>
      <PageHead
        title="Fees"
        description={`Collection for ${data.currentTerm.toLowerCase()}, ${data.session} — ${naira(perStudent)} per student across ${data.students.length} students.`}
      />

      <StatGrid>
        <StatTile label="Expected" value={naira(data.expected)} note="this term" />
        <StatTile label="Collected" value={naira(data.collected)} note={`${Math.round(rate * 100)}% of target`} />
        <StatTile label="Outstanding" value={naira(data.expected - data.collected)} note="to follow up" />
        <StatTile label="Per student" value={naira(perStudent)} note="fee schedule total" />
      </StatGrid>

      <div className="nx-grid2">
        <DataTable
          title="By class"
          columns={[
            { key: "klass", label: "Class" },
            { key: "students", label: "Students", align: "right" },
            { key: "expected", label: "Expected", align: "right" },
            { key: "collected", label: "Collected", align: "right" },
            { key: "outstanding", label: "Outstanding", align: "right" },
          ]}
          rows={rows}
          exportName={`noviin-fees-${data.session.replace("/", "-")}`}
        />

        <ConsoleCard title="Fee structure" subtitle="From school setup">
          {onboarding?.fees.length ? (
            <div className="nx-rows">
              {onboarding.fees.map((fee) => (
                <div key={fee.id} className="nx-row">
                  <div className="nx-row-main">
                    <div className="nx-row-title">{fee.title}</div>
                    <div className="nx-row-sub">{fee.appliesTo}</div>
                  </div>
                  <b style={{ fontSize: 13 }}>{naira(fee.amount)}</b>
                </div>
              ))}
            </div>
          ) : (
            <div className="nx-empty">No fee items yet — add them in school setup.</div>
          )}
        </ConsoleCard>
      </div>
    </ConsoleShell>
  );
}
