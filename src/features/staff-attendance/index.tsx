// ── STAFF ATTENDANCE ──────────────────────────────────────────────────────────
// Today's staff register: who is in, who is late, and who is out.

import { useMemo } from "react";

import { StatusPill } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { PageHead } from "@/components/console/PageHead";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { buildSchoolData } from "@/lib/school-data";
import { currentUser } from "@/lib/session";

const TONE = { present: "green", late: "amber", absent: "red" } as const;

export function StaffAttendanceFeature() {
  const data = useMemo(
    () => buildSchoolData(currentUser()?.email?.toLowerCase() ?? ""),
    [],
  );

  const present = data.staff.filter((member) => member.status === "present").length;
  const late = data.staff.filter((member) => member.status === "late").length;
  const absent = data.staff.filter((member) => member.status === "absent").length;

  const rows = data.staff.map((member) => ({
    id: member.id,
    search: `${member.name} ${member.role} ${member.klass} ${member.status}`,
    csv: [member.name, member.role, member.klass, member.status],
    cells: {
      name: member.name,
      role: member.role,
      klass: member.klass,
      status: <StatusPill tone={TONE[member.status]}>{member.status}</StatusPill>,
    },
  }));

  return (
    <ConsoleShell>
      <PageHead
        title="Staff attendance"
        description={`Today's register for ${data.staff.length} staff across ${data.classes.length} classes.`}
      />

      <StatGrid>
        <StatTile label="Present" value={present} note="checked in" />
        <StatTile label="Late" value={late} note="after roll call" />
        <StatTile label="Absent" value={absent} note="no cover arranged" />
        <StatTile
          label="On duty"
          value={`${Math.round(((present + late) / Math.max(1, data.staff.length)) * 100)}%`}
          note="of all staff"
        />
      </StatGrid>

      <DataTable
        title="Staff register"
        columns={[
          { key: "name", label: "Staff" },
          { key: "role", label: "Role" },
          { key: "klass", label: "Class" },
          { key: "status", label: "Today" },
        ]}
        rows={rows}
        exportName="noviin-staff-attendance"
      />
    </ConsoleShell>
  );
}
