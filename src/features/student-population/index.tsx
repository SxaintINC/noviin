// ── STUDENT POPULATION ────────────────────────────────────────────────────────
// Headcount per class and the staff each class carries, with share-of-school
// bars so the biggest classes are obvious at a glance.

import { useMemo } from "react";

import { ConsoleShell } from "@/components/console/ConsoleShell";
import { ConsoleCard } from "@/components/console/ConsoleCard";
import { DataTable } from "@/components/console/DataTable";
import { PageHead } from "@/components/console/PageHead";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { buildSchoolData } from "@/lib/school-data";
import { currentUser } from "@/lib/session";

export function StudentPopulationFeature() {
  const data = useMemo(
    () => buildSchoolData(currentUser()?.email?.toLowerCase() ?? ""),
    [],
  );

  const total = data.population.reduce((sum, row) => sum + row.students, 0);
  const biggest = [...data.population].sort((a, b) => b.students - a.students)[0];

  const rows = data.population.map((row) => {
    const share = Math.round((row.students / Math.max(1, total)) * 100);
    return {
      id: row.name,
      search: row.name,
      csv: [row.name, row.students, row.staff, `${share}%`],
      cells: {
        klass: row.name,
        students: row.students,
        staff: row.staff,
        ratio: `1 : ${Math.max(1, Math.round(row.students / Math.max(1, row.staff)))}`,
        share: (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span className="nx-meter" style={{ flexBasis: 64 }}>
              <span style={{ width: `${share}%` }} />
            </span>
            {share}%
          </span>
        ),
      },
    };
  });

  return (
    <ConsoleShell>
      <PageHead
        title="Student population"
        description={`How ${total} students are spread across ${data.classes.length} classes this ${data.currentTerm.toLowerCase()}.`}
      />

      <StatGrid>
        <StatTile label="Students" value={total} note="on roll" />
        <StatTile label="Staff" value={data.staffCount} note="assigned to classes" />
        <StatTile label="Classes" value={data.classes.length} note="all levels" />
        <StatTile
          label="Largest class"
          value={biggest?.name ?? "—"}
          note={biggest ? `${biggest.students} students` : undefined}
        />
      </StatGrid>

      <ConsoleCard title="Share of school" subtitle="Students per class">
        <div className="nx-rows">
          {data.population.map((row) => (
            <div key={row.name} className="nx-row">
              <div className="nx-row-main">
                <div className="nx-row-title">{row.name}</div>
                <div className="nx-row-sub">
                  {row.students} students · {row.staff} staff
                </div>
              </div>
              <span className="nx-meter">
                <span style={{ width: `${(row.students / Math.max(1, total)) * 100}%` }} />
              </span>
            </div>
          ))}
        </div>
      </ConsoleCard>

      <DataTable
        title="By class"
        columns={[
          { key: "klass", label: "Class" },
          { key: "students", label: "Students", align: "right" },
          { key: "staff", label: "Staff", align: "right" },
          { key: "ratio", label: "Student : staff", align: "right" },
          { key: "share", label: "Share", align: "right" },
        ]}
        rows={rows}
        exportName="noviin-population"
      />
    </ConsoleShell>
  );
}
