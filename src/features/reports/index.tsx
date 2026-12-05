// ── REPORTS ───────────────────────────────────────────────────────────────────
// Downloadable term reports. Every button writes a real CSV of the current
// school's data — no dead actions.

import { useMemo } from "react";
import { DownloadSimple } from "@phosphor-icons/react";

import { ConsoleShell } from "@/components/console/ConsoleShell";
import { ConsoleCard } from "@/components/console/ConsoleCard";
import { PageHead } from "@/components/console/PageHead";
import { buildSchoolData } from "@/lib/school-data";
import { downloadCsv } from "@/lib/csv";
import { currentUser } from "@/lib/session";

export function ReportsFeature() {
  const data = useMemo(
    () => buildSchoolData(currentUser()?.email?.toLowerCase() ?? ""),
    [],
  );

  const suffix = data.session.replace("/", "-");

  const reports = [
    {
      id: "students",
      title: "Student register",
      detail: `${data.students.length} students with class, average and attendance`,
      run: () =>
        downloadCsv(
          `noviin-students-${suffix}`,
          ["Student", "ID", "Class", "Average", "Attendance", "Status"],
          data.students.map((student) => [
            student.name,
            student.id,
            student.klass,
            `${student.avg}%`,
            `${student.attendance}%`,
            student.status,
          ]),
        ),
    },
    {
      id: "subjects",
      title: "Subject performance",
      detail: `${data.subjectAvg.length} subjects ranked by term average`,
      run: () =>
        downloadCsv(
          `noviin-subjects-${suffix}`,
          ["Subject", "Average", "Change vs last term"],
          data.subjectAvg.map((subject) => [subject.name, `${subject.avg}%`, subject.trend]),
        ),
    },
    {
      id: "classes",
      title: "Class averages",
      detail: `${data.classAvgs.length} classes with their term average`,
      run: () =>
        downloadCsv(
          `noviin-classes-${suffix}`,
          ["Class", "Average"],
          data.classAvgs.map((klass) => [klass.name, `${klass.avg}%`]),
        ),
    },
    {
      id: "grades",
      title: "Grade distribution",
      detail: "Students per grade band from your grading scheme",
      run: () =>
        downloadCsv(
          `noviin-grades-${suffix}`,
          ["Grade", "Remark", "Students"],
          data.gradeDist.map((band) => [band.grade, band.remark, band.count]),
        ),
    },
    {
      id: "staff",
      title: "Staff list",
      detail: `${data.staff.length} staff with class assignments`,
      run: () =>
        downloadCsv(
          "noviin-staff",
          ["Staff", "ID", "Role", "Class"],
          data.staff.map((member) => [member.name, member.id, member.role, member.klass]),
        ),
    },
    {
      id: "fees",
      title: "Fee collection",
      detail: `${data.currentTerm} collections against the term target`,
      run: () =>
        downloadCsv(
          `noviin-fees-${suffix}`,
          ["Metric", "Amount"],
          [
            ["Expected", data.expected],
            ["Collected", data.collected],
            ["Outstanding", data.expected - data.collected],
          ],
        ),
    },
  ];

  return (
    <ConsoleShell>
      <PageHead
        title="Reports"
        description={`Term reports for ${data.session}. Each file downloads as CSV.`}
      />

      <ConsoleCard title="Available reports" subtitle={data.currentTerm}>
        <div className="nx-rows">
          {reports.map((report) => (
            <div key={report.id} className="nx-row">
              <div className="nx-row-main">
                <div className="nx-row-title">{report.title}</div>
                <div className="nx-row-sub">{report.detail}</div>
              </div>
              <button type="button" className="nx-btn" onClick={report.run}>
                <DownloadSimple size={13} />
                Export CSV
              </button>
            </div>
          ))}
        </div>
      </ConsoleCard>
    </ConsoleShell>
  );
}
