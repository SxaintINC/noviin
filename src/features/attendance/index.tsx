// ── ATTENDANCE ────────────────────────────────────────────────────────────────
// Week-by-week attendance for the whole school plus a per-class roll-up, both
// derived from the same seeded roster the dashboard uses.

import { useMemo } from "react";

import { StatusPill } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { PageHead } from "@/components/console/PageHead";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { buildSchoolData } from "@/lib/school-data";
import { currentUser } from "@/lib/session";

export function AttendanceFeature() {
  const data = useMemo(
    () => buildSchoolData(currentUser()?.email?.toLowerCase() ?? ""),
    [],
  );

  const present = data.attendanceWeek.reduce((sum, day) => sum + day.present, 0);
  const late = data.attendanceWeek.reduce((sum, day) => sum + day.late, 0);
  const absent = data.attendanceWeek.reduce((sum, day) => sum + day.absent, 0);

  const weekRows = data.attendanceWeek.map((day) => {
    const total = day.present + day.late + day.absent;
    const rate = Math.round(((day.present + day.late * 0.5) / Math.max(1, total)) * 100);
    return {
      id: day.day,
      search: day.day,
      csv: [day.day, day.present, day.late, day.absent, `${rate}%`],
      cells: {
        day: day.day,
        present: day.present,
        late: day.late,
        absent: day.absent,
        rate: (
          <StatusPill tone={rate >= 90 ? "green" : rate >= 80 ? "amber" : "red"}>{rate}%</StatusPill>
        ),
      },
    };
  });

  const classRows = data.classes.map((klass) => {
    const roster = data.students.filter((student) => student.klass === klass);
    const rate = Math.round(
      roster.reduce((sum, student) => sum + student.attendance, 0) / Math.max(1, roster.length),
    );
    return {
      id: klass,
      search: klass,
      csv: [klass, roster.length, `${rate}%`],
      cells: {
        klass,
        students: roster.length,
        rate: (
          <StatusPill tone={rate >= 88 ? "green" : rate >= 80 ? "amber" : "red"}>{rate}%</StatusPill>
        ),
      },
    };
  });

  return (
    <ConsoleShell>
      <PageHead
        title="Attendance"
        description={`This week's register for ${data.session} — ${data.stats.students.value} students on roll.`}
      />

      <StatGrid>
        <StatTile label="Attendance rate" value={`${data.attendanceRate}%`} note="week average" />
        <StatTile label="Present" value={present} note="check-ins this week" />
        <StatTile label="Late" value={late} note="arrived after roll call" />
        <StatTile label="Absent" value={absent} note="no explanation recorded" />
      </StatGrid>

      <DataTable
        title="Daily breakdown"
        subtitle="Monday to Friday"
        columns={[
          { key: "day", label: "Day" },
          { key: "present", label: "Present", align: "right" },
          { key: "late", label: "Late", align: "right" },
          { key: "absent", label: "Absent", align: "right" },
          { key: "rate", label: "Rate", align: "right" },
        ]}
        rows={weekRows}
      />

      <DataTable
        title="By class"
        columns={[
          { key: "klass", label: "Class" },
          { key: "students", label: "Students", align: "right" },
          { key: "rate", label: "Attendance", align: "right" },
        ]}
        rows={classRows}
        exportName={`noviin-attendance-${data.session.replace("/", "-")}`}
      />
    </ConsoleShell>
  );
}
