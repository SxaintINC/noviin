// ── RESULTS ───────────────────────────────────────────────────────────────────
// Term results per class: every student's subject count, total, average, grade
// and remark, with a publish switch per row. Same generator the student portal
// reads (lib/portal-data), so a mark published here is the mark they see.
// Publication state is local until the exam_scores table is connected.

import { useMemo, useState } from "react";

import { StatusPill, SelectField } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { PageHead } from "@/components/console/PageHead";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import {
  averageOfScores,
  buildPortalData,
  gradeFor,
  scoresForStudent,
} from "@/lib/portal-data";
import { loadPublished, savePublished } from "@/lib/portal-store";
import { currentUser } from "@/lib/session";

export function ResultsFeature() {
  const accountKey = currentUser()?.email?.toLowerCase() ?? "";
  const data = useMemo(() => buildPortalData(accountKey), [accountKey]);
  const [klass, setKlass] = useState(data.classes[0] ?? "");
  const [published, setPublished] = useState<Record<string, boolean>>(() =>
    loadPublished(accountKey),
  );

  const subjects = data.subjects;
  const roster = data.students.filter((student) => student.klass === klass);

  const sheets = roster.map((student) => {
    const scores = scoresForStudent(student, subjects, data.grading);
    const average = averageOfScores(scores);
    const band = gradeFor(average, data.grading);
    return {
      student,
      scores,
      total: scores.reduce((sum, score) => sum + score.total, 0),
      average,
      grade: band?.grade ?? "F",
      remark: band?.remark ?? "Fail",
    };
  });

  const classAverage = Math.round(
    sheets.reduce((sum, sheet) => sum + sheet.average, 0) / Math.max(1, sheets.length),
  );
  const publishedCount = sheets.filter((sheet) => published[sheet.student.id]).length;

  const setAll = (value: boolean) => {
    const next = { ...published };
    for (const sheet of sheets) next[sheet.student.id] = value;
    setPublished(next);
    savePublished(accountKey, next);
  };

  const toggle = (studentId: string) => {
    const next = { ...published, [studentId]: !published[studentId] };
    setPublished(next);
    savePublished(accountKey, next);
  };

  const rows = sheets.map((sheet) => ({
    id: sheet.student.id,
    search: `${sheet.student.name} ${sheet.student.regNo} ${sheet.grade} ${sheet.remark}`,
    csv: [
      sheet.student.name,
      sheet.student.regNo,
      sheet.student.klass,
      sheet.scores.length,
      sheet.total,
      `${sheet.average}%`,
      sheet.grade,
      sheet.remark,
      published[sheet.student.id] ? "Published" : "Draft",
    ],
    cells: {
      student: (
        <div>
          <div style={{ fontWeight: 600 }}>{sheet.student.name}</div>
          <div style={{ fontSize: 11.5, color: "rgba(0,0,0,0.36)" }}>{sheet.student.regNo}</div>
        </div>
      ),
      subjects: sheet.scores.length,
      total: sheet.total,
      average: `${sheet.average}%`,
      grade: (
        <StatusPill tone={sheet.grade === "F" ? "red" : sheet.grade === "A" ? "green" : "violet"}>
          {sheet.grade}
        </StatusPill>
      ),
      remark: sheet.remark,
      status: (
        <StatusPill tone={published[sheet.student.id] ? "green" : "amber"}>
          {published[sheet.student.id] ? "Published" : "Draft"}
        </StatusPill>
      ),
      action: (
        <button
          type="button"
          className="nx-btn"
          onClick={() => toggle(sheet.student.id)}
          style={{ padding: "6px 12px", fontSize: 12 }}
        >
          {published[sheet.student.id] ? "Unpublish" : "Publish"}
        </button>
      ),
    },
  }));

  return (
    <ConsoleShell>
      <PageHead
        title="Results"
        description={`${data.currentTerm} · ${data.session}. Enter marks in the teacher portal, publish them here.`}
        actions={
          <>
            <button type="button" className="nx-btn" onClick={() => setAll(true)}>
              Publish all
            </button>
            <button type="button" className="nx-btn is-primary" onClick={() => setAll(false)}>
              Move all to draft
            </button>
          </>
        }
      />

      <StatGrid>
        <StatTile label="Students" value={sheets.length} note={klass} />
        <StatTile label="Subjects" value={subjects.length} note="on this sheet" />
        <StatTile label="Class average" value={`${classAverage}%`} note="across all subjects" />
        <StatTile label="Published" value={`${publishedCount}/${sheets.length}`} note="visible to students" />
      </StatGrid>

      <div style={{ maxWidth: 260, marginBottom: 14 }}>
        <SelectField
          label="Class"
          name="klass"
          value={klass}
          onChange={setKlass}
          options={data.classes}
          placeholder="Choose a class"
        />
      </div>

      <DataTable
        title="Term result sheet"
        subtitle={`${klass} · ${data.currentTerm}`}
        columns={[
          { key: "student", label: "Student" },
          { key: "subjects", label: "Subjects", align: "right" },
          { key: "total", label: "Total", align: "right" },
          { key: "average", label: "Average", align: "right" },
          { key: "grade", label: "Grade" },
          { key: "remark", label: "Remark" },
          { key: "status", label: "Status" },
          { key: "action", label: "" },
        ]}
        rows={rows}
        exportName={`noviin-results-${klass.replace(/\s+/g, "-").toLowerCase()}`}
        empty="No students in this class yet."
      />
    </ConsoleShell>
  );
}
