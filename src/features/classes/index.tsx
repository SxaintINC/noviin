// ── CLASSES ───────────────────────────────────────────────────────────────────
// Every class with its roll, form teacher, class average and attendance.

import { useMemo } from "react";

import { StatusPill } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { PageHead } from "@/components/console/PageHead";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { buildSchoolData } from "@/lib/school-data";
import { currentUser } from "@/lib/session";

export function ClassesFeature() {
  const data = useMemo(
    () => buildSchoolData(currentUser()?.email?.toLowerCase() ?? ""),
    [],
  );

  const rows = data.classes.map((klass) => {
    const roster = data.students.filter((student) => student.klass === klass);
    const summary = data.classAvgs.find((row) => row.name === klass);
    const attendance = Math.round(
      roster.reduce((sum, student) => sum + student.attendance, 0) / Math.max(1, roster.length),
    );
    const teacher = data.staff.find(
      (member) => member.klass === klass && member.role === "Form teacher",
    );

    return {
      id: klass,
      search: `${klass} ${teacher?.name ?? ""}`,
      csv: [klass, roster.length, teacher?.name ?? "—", `${summary?.avg ?? 0}%`, `${attendance}%`],
      cells: {
        klass,
        students: roster.length,
        teacher: teacher?.name ?? "Unassigned",
        avg: `${summary?.avg ?? 0}%`,
        attendance: (
          <StatusPill tone={attendance >= 88 ? "green" : attendance >= 80 ? "amber" : "red"}>
            {attendance}%
          </StatusPill>
        ),
      },
    };
  });

  const best = [...data.classAvgs].sort((a, b) => b.avg - a.avg)[0];

  return (
    <ConsoleShell>
      <PageHead
        title="Classes"
        description={`${data.classes.length} classes in ${data.session} — ${data.stats.students.value} students on roll.`}
      />

      <StatGrid>
        <StatTile label="Classes" value={data.classes.length} note="all levels" />
        <StatTile label="Students" value={data.stats.students.value} note="on roll" />
        <StatTile label="Top class" value={best?.name ?? "—"} note={best ? `${best.avg}% average` : undefined} />
        <StatTile label="Staff" value={data.staffCount} note="assigned to classes" />
      </StatGrid>

      <DataTable
        title="Class list"
        columns={[
          { key: "klass", label: "Class" },
          { key: "students", label: "Students", align: "right" },
          { key: "teacher", label: "Form teacher" },
          { key: "avg", label: "Average", align: "right" },
          { key: "attendance", label: "Attendance", align: "right" },
        ]}
        rows={rows}
        exportName="noviin-classes"
      />
    </ConsoleShell>
  );
}
