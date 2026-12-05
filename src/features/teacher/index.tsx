// ── TEACHER PORTAL ────────────────────────────────────────────────────────────
// The teacher's own workspace, split into real routes: a dashboard with class
// analytics, score entry, the exams they are sitting, and the quiz builder.
// Scores are drafts kept per account (lib/portal-store); quizzes are real rows
// in Supabase and answers are graded by the database.

import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChalkboardTeacher, FloppyDisk, Plus, Upload } from "@phosphor-icons/react";

import { QuizComposer } from "@/components/academics/QuizComposer";
import { C, SelectField, SERIF, StatusPill } from "@/components/kit";
import { BarChart } from "@/components/portal/BarChart";
import { ColumnChart } from "@/components/portal/ColumnChart";
import { Panel } from "@/components/portal/Panel";
import { PortalShell } from "@/components/portal/PortalShell";
import { PortalTable } from "@/components/portal/PortalTable";
import {
  SCORE_MAX,
  averageOfScores,
  buildPortalData,
  gradeFor,
  scoresForStudent,
  teacherFor,
  termPerformance,
  totalOf,
  type PortalStudent,
  type ScoreBreakdown,
} from "@/lib/portal-data";
import { loadScoreDraft, saveScoreDraft, type ScoreDraft } from "@/lib/portal-store";
import { currentUser } from "@/lib/session";
import {
  academicsReady,
  loadTeacherWorkspace,
  setQuizStatus,
  type QuizRecord,
  type TeacherWorkspace,
} from "@/lib/academics";
import { useAsyncData } from "@/lib/use-academics";

export type TeacherSection = "dashboard" | "results" | "exams" | "quizzes";

const TEACHER_NAV = [
  { label: "Dashboard", to: "/teacher" },
  { label: "Quizzes", to: "/teacher/quizzes" },
  { label: "Score entry", to: "/teacher/results" },
  { label: "My exams", to: "/teacher/exams" },
];

const scoreInputStyle: React.CSSProperties = {
  width: 58,
  border: `1px solid ${C.line}`,
  borderRadius: 9,
  background: C.white,
  padding: "7px 8px",
  fontSize: 13,
  fontFamily: "inherit",
  color: C.ink,
  textAlign: "right",
  outline: "none",
};

export function TeacherFeature({ section = "dashboard" }: { section?: TeacherSection }) {
  const navigate = useNavigate();
  const accountKey = currentUser()?.email?.toLowerCase() ?? "";
  const data = useMemo(() => buildPortalData(accountKey), [accountKey]);
  const teacher = teacherFor(accountKey, data.teachers);

  const classes = teacher?.classes.length ? teacher.classes : data.classes;
  const subjects = teacher?.subjects.length ? teacher.subjects : data.subjects;

  const [klass, setKlass] = useState(classes[0] ?? "");
  const [subject, setSubject] = useState(subjects[0] ?? "");
  const [draft, setDraft] = useState<ScoreDraft>(() => loadScoreDraft(accountKey));
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [bulkParsed, setBulkParsed] = useState<{
    regNo: string;
    ca: number;
    objective: number;
    theory: number;
  }[]>([]);

  // Real quizzes built against Supabase. Kept alongside the demo score sheet so
  // the portal works before the school's tables are populated.
  const teaching = useAsyncData<TeacherWorkspace | null>(() => loadTeacherWorkspace(), "teacher-quizzes");
  const [composing, setComposing] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<QuizRecord | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizBusy, setQuizBusy] = useState<string | null>(null);

  const classLabelOf = (name: string, arm: string | null) => `${name}${arm ? ` ${arm}` : ""}`;
  const myClassIds = (teaching.data?.classes ?? [])
    .filter((entry) => classes.includes(classLabelOf(entry.name, entry.arm)))
    .map((entry) => entry.id);
  const quizList = (teaching.data?.quizzes ?? []).filter(
    (quiz) => !quiz.classId || !myClassIds.length || myClassIds.includes(quiz.classId),
  );

  const toggleQuiz = async (id: string, status: "active" | "closed") => {
    setQuizBusy(id);
    setQuizError(null);
    try {
      await setQuizStatus(id, status);
      teaching.reload();
    } catch (cause) {
      setQuizError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setQuizBusy(null);
    }
  };

  const roster = useMemo(
    () => data.students.filter((student) => student.klass === klass),
    [data.students, klass],
  );

  const myStudents = useMemo(
    () => data.students.filter((student) => classes.includes(student.klass)),
    [data.students, classes],
  );

  const myExams = useMemo(() => {
    const mine = data.exams.filter(
      (exam) =>
        (teacher ? classes.includes(exam.klass) : true) ||
        (teacher ? subjects.includes(exam.subject) : true),
    );
    return mine.length ? mine : data.exams;
  }, [data.exams, classes, subjects, teacher]);

  const seedOf = (student: PortalStudent): ScoreBreakdown => {
    const seeded = scoresForStudent(student, [subject], data.grading)[0];
    return { ca: seeded.ca, objective: seeded.objective, theory: seeded.theory };
  };

  const draftKey = (studentId: string) => `${klass}:${subject}:${studentId}`;

  const breakdownOf = (student: PortalStudent): ScoreBreakdown =>
    draft[draftKey(student.id)] ?? seedOf(student);

  const updateScore = (student: PortalStudent, field: keyof ScoreBreakdown, value: string) => {
    const max = SCORE_MAX[field];
    const parsed = Math.max(0, Math.min(max, Math.round(Number(value) || 0)));
    setDraft((previous) => ({
      ...previous,
      [draftKey(student.id)]: { ...breakdownOf(student), [field]: parsed },
    }));
    setSavedAt(null);
  };

  const saveDraft = () => {
    saveScoreDraft(accountKey, draft);
    setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  };

  const parseCsv = useCallback((text: string) => {
    const lines = text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    // Drop a header row if it looks like one.
    const start = lines[0]?.toLowerCase().includes("regno") || lines[0]?.toLowerCase().includes("student")
      ? 1
      : 0;
    const rows: {
      regNo: string;
      ca: number;
      objective: number;
      theory: number;
    }[] = [];
    const errors: string[] = [];
    lines.slice(start).forEach((line, i) => {
      const cols = line.split(",").map((c) => c.trim());
      if (cols.length < 4) {
        errors.push(`Line ${i + start + 1}: expected regNo, CA, Objective, Theory`);
        return;
      }
      const regNo = cols[0];
      const ca = Math.max(0, Math.min(SCORE_MAX.ca, Math.round(Number(cols[1]) || 0)));
      const objective = Math.max(0, Math.min(SCORE_MAX.objective, Math.round(Number(cols[2]) || 0)));
      const theory = Math.max(0, Math.min(SCORE_MAX.theory, Math.round(Number(cols[3]) || 0)));
      if (!regNo) {
        errors.push(`Line ${i + start + 1}: missing regNo`);
        return;
      }
      rows.push({ regNo, ca, objective, theory });
    });
    return { rows, errors };
  }, []);

  const applyBulk = () => {
    if (!bulkParsed.length) return;
    setDraft((previous) => {
      let next = { ...previous };
      bulkParsed.forEach((entry) => {
        const student = roster.find((s) => s.regNo === entry.regNo);
        if (!student) return;
        const key = draftKey(student.id);
        next = {
          ...next,
          [key]: {
            ca: entry.ca,
            objective: entry.objective,
            theory: entry.theory,
          },
        };
      });
      setSavedAt(null);
      return next;
    });
    setBulkOpen(false);
    setCsvText("");
    setBulkParsed([]);
  };

  const classAverage = (name: string) => {
    const rows = data.students.filter((student) => student.klass === name);
    if (!rows.length) return 0;
    return Math.round(rows.reduce((sum, student) => sum + student.avg, 0) / rows.length);
  };

  const sheet = roster.map((student) => {
    const breakdown = breakdownOf(student);
    const total = totalOf(breakdown);
    const band = gradeFor(total, data.grading);
    return { student, breakdown, total, grade: band?.grade ?? "F", remark: band?.remark ?? "Fail" };
  });

  const sheetAverage = Math.round(
    sheet.reduce((sum, row) => sum + row.total, 0) / Math.max(1, sheet.length),
  );

  // ── Dashboard analytics ────────────────────────────────────────────────────
  const classBars = classes.map((name) => ({ label: name, value: classAverage(name) }));

  const gradeSpread = [...data.grading]
    .sort((a, b) => b.min - a.min)
    .map((band) => ({
      label: band.grade,
      note: band.remark,
      value: myStudents.filter(
        (student) =>
          gradeFor(averageOfScores(scoresForStudent(student, subjects, data.grading)), data.grading)
            ?.grade === band.grade,
      ).length,
    }));

  const studentName = new Map(
    (teaching.data?.students ?? []).map((student) => [student.id, student.fullName]),
  );
  const quizSubmissions = quizList.flatMap((quiz) =>
    quiz.scores.map((entry) => ({
      id: `${quiz.id}-${entry.studentId}`,
      student: studentName.get(entry.studentId) ?? "Student",
      quiz: quiz.title,
      score: entry.score,
      maxScore: entry.maxScore,
    })),
  );
  const submissionBars = quizList.map((quiz) => ({
    label: quiz.title,
    value: quiz.attempts,
  }));

  const subtitle = `${data.currentTerm} · ${data.session}`;

  // The class the teacher is homeroom to — the three summary cards and the
  // performance chart speak about it, like the school's own portal.
  const homeroom = classes[0] ?? "";
  const homeroomRows = data.students.filter((student) => student.klass === homeroom);
  const homeroomAverage = classAverage(homeroom);
  const homeroomAttendance = homeroomRows.length
    ? Math.round(homeroomRows.reduce((sum, student) => sum + student.attendance, 0) / homeroomRows.length)
    : 0;
  const summaryCards = [
    { kind: "Academic average", value: `${homeroomAverage}%` },
    { kind: "Student attendance", value: `${homeroomAttendance}%` },
    { kind: "Student population", value: homeroomRows.length },
  ];

  return (
    <PortalShell role="Teacher" subtitle={subtitle} nav={TEACHER_NAV}>
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ margin: 0, fontFamily: SERIF, fontSize: "clamp(24px, 3vw, 31px)", fontWeight: 500, letterSpacing: "-0.6px" }}>
          {teacher ? teacher.name : "Teacher workspace"}
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: 13.5, color: C.muted }}>
          {teacher ? `${teacher.role} · ${classes.join(", ")}` : "Assign a class to get started"}
        </p>
      </div>

      {section === "dashboard" && (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 14,
              marginBottom: 14,
            }}
          >
            {summaryCards.map((card) => (
              <section
                key={card.kind}
                style={{
                  background: C.card,
                  border: `1px solid ${C.lineSoft}`,
                  borderRadius: 18,
                  boxShadow: "0 12px 30px rgba(30,35,20,0.04)",
                  padding: "18px 20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                  minWidth: 0,
                }}
              >
                <div style={{ fontSize: 13.5, color: C.muted, lineHeight: 1.5 }}>
                  <b style={{ color: C.ink, fontWeight: 600 }}>{homeroom}</b> {card.kind} for current
                  term
                </div>
                <div
                  style={{
                    marginTop: "auto",
                    textAlign: "right",
                    fontSize: 24,
                    fontWeight: 600,
                    color: C.muted,
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: "-0.4px",
                  }}
                >
                  {card.value}
                </div>
              </section>
            ))}
          </div>

          <div style={{ marginBottom: 14 }}>
            <Panel title="Academic performance" note={`${homeroom} · ${data.session} session`}>
              <ColumnChart
                items={termPerformance(homeroomAverage, `${homeroom}:class`, data.currentTerm)}
                height={220}
              />
            </Panel>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 14,
              marginBottom: 14,
            }}
          >
            <Panel title="Class averages" note="this term">
              <BarChart items={classBars} max={100} suffix="%" />
            </Panel>

            <Panel title="Grade spread" note={`${myStudents.length} students`}>
              <BarChart items={gradeSpread} suffix="" color={C.greenBright} />
            </Panel>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 14,
            }}
          >
            <Panel title="My classes" note={`${myStudents.length} students`}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {classes.map((name) => {
                  const count = data.students.filter((student) => student.klass === name).length;
                  return (
                    <div
                      key={name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "10px 2px",
                        borderBottom: `1px solid ${C.lineSoft}`,
                      }}
                    >
                      <span
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 10,
                          background: C.greenWash,
                          color: C.greenDark,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <ChalkboardTeacher size={15} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 600 }}>{name}</div>
                        <div style={{ fontSize: 12, color: C.faint }}>
                          {count} students · {classAverage(name)}% average
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setKlass(name);
                          navigate("/teacher/results");
                        }}
                        style={{
                          marginLeft: "auto",
                          border: "none",
                          background: "transparent",
                          color: C.greenDark,
                          fontSize: 12.5,
                          fontWeight: 600,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          whiteSpace: "nowrap",
                        }}
                      >
                        Enter scores ›
                      </button>
                    </div>
                  );
                })}
                {!classes.length && (
                  <div style={{ fontSize: 13, color: C.faint, padding: "10px 0" }}>
                    No classes assigned yet — an admin can assign them in School setup.
                  </div>
                )}
              </div>
            </Panel>

            <Panel title="Upcoming exams" note={data.currentTerm} pad={false}>
              <PortalTable
                columns={[
                  { key: "exam", label: "Exam" },
                  { key: "klass", label: "Class" },
                  { key: "when", label: "When" },
                  { key: "status", label: "Status" },
                ]}
                rows={myExams.slice(0, 5).map((exam) => ({
                  id: exam.id,
                  cells: {
                    exam: (
                      <div>
                        <div style={{ fontWeight: 600 }}>{exam.subject}</div>
                        <div style={{ fontSize: 12, color: C.faint }}>{exam.type}</div>
                      </div>
                    ),
                    klass: exam.klass,
                    when: `${exam.day} · ${exam.time}`,
                    status: (
                      <StatusPill
                        tone={exam.status === "active" ? "green" : exam.status === "scheduled" ? "violet" : "amber"}
                      >
                        {exam.status}
                      </StatusPill>
                    ),
                  },
                }))}
                empty="Nothing scheduled for your classes yet."
              />
            </Panel>
          </div>

          <div style={{ marginTop: 14 }}>
            <Panel title="Quiz activity" note="submissions per quiz" pad={false}>
              {quizSubmissions.length ? (
                <>
                  <div style={{ padding: "16px 22px 4px" }}>
                    <BarChart items={submissionBars} suffix="" />
                  </div>
                  <PortalTable
                    columns={[
                      { key: "student", label: "Student" },
                      { key: "quiz", label: "Quiz" },
                      { key: "score", label: "Score", align: "right" },
                    ]}
                    rows={quizSubmissions.slice(0, 6).map((entry) => ({
                      id: entry.id,
                      cells: {
                        student: <span style={{ fontWeight: 600 }}>{entry.student}</span>,
                        quiz: entry.quiz,
                        score: `${entry.score}/${entry.maxScore}`,
                      },
                    }))}
                  />
                </>
              ) : (
                <div style={{ padding: "16px 22px", fontSize: 13, color: C.faint }}>
                  No quiz submissions yet. Publish a quiz and student scores appear here.
                </div>
              )}
            </Panel>
          </div>
        </>
      )}

      {section === "results" && (
        <Panel
          title="Score entry"
          note={`${klass} · ${subject} · ${roster.length} students`}
          action={
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  border: "none",
                  background: C.ink,
                  color: C.paper,
                  borderRadius: 999,
                  padding: "9px 15px",
                  fontSize: 12.5,
                  fontWeight: 600,
                  fontFamily: "inherit",
                  cursor: "pointer",
                }}
                onClick={saveDraft}
              >
                <FloppyDisk size={14} />
                Save draft
              </button>
              <button
                type="button"
                onClick={() => setBulkOpen(true)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  border: `1px solid ${C.line}`,
                  background: C.white,
                  color: C.ink,
                  borderRadius: 999,
                  padding: "9px 15px",
                  fontSize: 12.5,
                  fontWeight: 600,
                  fontFamily: "inherit",
                  cursor: "pointer",
                }}
              >
                <Upload size={14} />
                Bulk upload
              </button>
            </div>
          }
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 12,
              marginBottom: 18,
              maxWidth: 520,
            }}
          >
            <SelectField
              label="Class"
              name="klass"
              value={klass}
              onChange={setKlass}
              options={classes}
              placeholder="Choose a class"
            />
            <SelectField
              label="Subject"
              name="subject"
              value={subject}
              onChange={setSubject}
              options={data.subjects}
              placeholder="Choose a subject"
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
            <StatusPill tone="violet">
              CA / {SCORE_MAX.ca} · Objective / {SCORE_MAX.objective} · Theory / {SCORE_MAX.theory}
            </StatusPill>
            <span style={{ fontSize: 12.5, color: C.muted }}>
              Class average so far: <b>{sheetAverage}%</b>
            </span>
            {savedAt ? (
              <span style={{ fontSize: 12.5, color: C.greenDark, fontWeight: 600 }}>
                Draft saved at {savedAt}
              </span>
            ) : null}
          </div>

          <PortalTable
            columns={[
              { key: "student", label: "Student" },
              { key: "ca", label: `CA /${SCORE_MAX.ca}` },
              { key: "objective", label: `Obj /${SCORE_MAX.objective}` },
              { key: "theory", label: `Theory /${SCORE_MAX.theory}` },
              { key: "total", label: "Total", align: "right" },
              { key: "grade", label: "Grade", align: "right" },
              { key: "remark", label: "Remark" },
            ]}
            rows={sheet.map(({ student, breakdown, total, grade, remark }) => ({
              id: student.id,
              cells: {
                student: (
                  <div>
                    <div style={{ fontWeight: 600 }}>{student.name}</div>
                    <div style={{ fontSize: 11.5, color: C.faint }}>{student.regNo}</div>
                  </div>
                ),
                ca: (
                  <input
                    type="number"
                    aria-label={`CA score for ${student.name}`}
                    min={0}
                    max={SCORE_MAX.ca}
                    value={breakdown.ca}
                    onChange={(event) => updateScore(student, "ca", event.target.value)}
                    style={scoreInputStyle}
                  />
                ),
                objective: (
                  <input
                    type="number"
                    aria-label={`Objective score for ${student.name}`}
                    min={0}
                    max={SCORE_MAX.objective}
                    value={breakdown.objective}
                    onChange={(event) => updateScore(student, "objective", event.target.value)}
                    style={scoreInputStyle}
                  />
                ),
                theory: (
                  <input
                    type="number"
                    aria-label={`Theory score for ${student.name}`}
                    min={0}
                    max={SCORE_MAX.theory}
                    value={breakdown.theory}
                    onChange={(event) => updateScore(student, "theory", event.target.value)}
                    style={scoreInputStyle}
                  />
                ),
                total: <b>{total}</b>,
                grade: (
                  <StatusPill tone={grade === "F" ? "red" : grade === "A" ? "green" : "violet"}>
                    {grade}
                  </StatusPill>
                ),
                remark,
              },
            }))}
            empty="No students in this class yet."
          />
        </Panel>
      )}

      {section === "results" && bulkOpen && (
        <Panel
          title="Bulk upload CA scores"
          note={`CSV: regNo, CA /${SCORE_MAX.ca}, Objective /${SCORE_MAX.objective}, Theory /${SCORE_MAX.theory}`}
          pad={false}
          action={
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={() => {
                  const { rows, errors } = parseCsv(csvText);
                  if (errors.length) {
                    setBulkParsed([]);
                    // surface first few errors inline below
                  }
                  setBulkParsed(rows);
                }}
                style={{
                  border: `1px solid ${C.line}`,
                  background: C.white,
                  color: C.ink,
                  borderRadius: 999,
                  padding: "9px 16px",
                  fontSize: 12.5,
                  fontWeight: 600,
                  fontFamily: "inherit",
                  cursor: "pointer",
                }}
              >
                Parse CSV
              </button>
              <PrimaryButton onClick={applyBulk} disabled={!bulkParsed.length}>
                Apply to class
              </PrimaryButton>
            </div>
          }
        >
          <div style={{ display: "grid", gap: 10, maxWidth: 700 }}>
            <div style={{ border: `1px solid ${C.lineSoft}`, borderRadius: 12, padding: 12, background: C.card }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: C.muted, marginBottom: 6 }}>
                Paste CSV rows (one per line). No header required.
              </div>
              <textarea
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                rows={6}
                style={{
                  width: "100%",
                  border: `1px solid ${C.line}`,
                  borderRadius: 10,
                  background: C.white,
                  padding: "10px 12px",
                  fontSize: 13,
                  fontFamily: "monospace",
                  color: C.ink,
                  outline: "none",
                }}
                placeholder="NXS-1001, 20, 18, 25\nNXS-1002, 22, 19, 27"
              />
            </div>
            {bulkParsed.length ? (
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: C.muted, marginBottom: 6 }}>
                  Parsed {bulkParsed.length} row{bulkParsed.length === 1 ? "" : "s"} — preview:
                </div>
                <PortalTable
                  columns={[
                    { key: "regNo", label: "Reg no" },
                    { key: "ca", label: `CA`, align: "right" },
                    { key: "objective", label: "Obj", align: "right" },
                    { key: "theory", label: "Theory", align: "right" },
                  ]}
                  rows={bulkParsed.map((row) => ({
                    id: row.regNo,
                    cells: {
                      regNo: row.regNo,
                      ca: row.ca,
                      objective: row.objective,
                      theory: row.theory,
                    },
                  }))}
                />
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => setBulkOpen(false)}
              style={{
                border: `1px solid ${C.line}`,
                background: C.white,
                color: C.muted,
                borderRadius: 999,
                padding: "8px 14px",
                fontSize: 12.5,
                fontWeight: 600,
                fontFamily: "inherit",
                cursor: "pointer",
                alignSelf: "flex-start",
              }}
            >
              Cancel
            </button>
          </div>
        </Panel>
      )}

      {section === "exams" && (
        <Panel title="My exams" note={`${myExams.length} this term`} pad={false}>
          <PortalTable
            columns={[
              { key: "exam", label: "Exam" },
              { key: "klass", label: "Class" },
              { key: "when", label: "Date & time" },
              { key: "duration", label: "Duration" },
              { key: "body", label: "Body" },
              { key: "students", label: "Students", align: "right" },
              { key: "status", label: "Status" },
            ]}
            rows={myExams.map((exam) => ({
              id: exam.id,
              cells: {
                exam: (
                  <div>
                    <div style={{ fontWeight: 600 }}>{exam.subject}</div>
                    <div style={{ fontSize: 11.5, color: C.faint }}>
                      {exam.type} · {exam.id}
                    </div>
                  </div>
                ),
                klass: exam.klass,
                when: `${exam.day} · ${exam.time}`,
                duration: exam.duration,
                body: exam.body,
                students: exam.students,
                status: (
                  <StatusPill
                    tone={exam.status === "active" ? "green" : exam.status === "scheduled" ? "violet" : "amber"}
                  >
                    {exam.status}
                  </StatusPill>
                ),
              },
            }))}
            empty="No exams assigned to you yet."
          />
        </Panel>
      )}

      {section === "quizzes" && (
        <div style={{ display: "grid", gap: 14 }}>
          <Panel
            title="Quizzes"
            note={teaching.data ? `${quizList.length} for your classes` : "connect Supabase to build quizzes"}
            pad={false}
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingQuiz(null);
                  setComposing(true);
                }}
                disabled={!academicsReady || !teaching.data}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  border: "none",
                  background: C.ink,
                  color: C.paper,
                  borderRadius: 999,
                  padding: "8px 14px",
                  fontSize: 12.5,
                  fontWeight: 600,
                  fontFamily: "inherit",
                  cursor: academicsReady && teaching.data ? "pointer" : "not-allowed",
                  opacity: academicsReady && teaching.data ? 1 : 0.5,
                }}
              >
                <Plus size={13} />
                New quiz
              </button>
            }
          >
            {teaching.error || quizError ? (
              <div style={{ padding: "12px 22px", fontSize: 12.5, color: C.red }}>
                {teaching.error ?? quizError}
              </div>
            ) : null}
            <PortalTable
              columns={[
                { key: "quiz", label: "Quiz" },
                { key: "klass", label: "Class" },
                { key: "questions", label: "Questions" },
                { key: "attempts", label: "Submitted", align: "right" },
                { key: "status", label: "Status" },
                { key: "action", label: "" },
              ]}
              rows={quizList.map((quiz) => ({
                id: quiz.id,
                cells: {
                  quiz: (
                    <div>
                      <div style={{ fontWeight: 600 }}>{quiz.title}</div>
                      <div style={{ fontSize: 11.5, color: C.faint }}>
                        {quiz.subjectName} · {quiz.durationMinutes ? `${quiz.durationMinutes} min` : "no timer"}
                      </div>
                    </div>
                  ),
                  klass: quiz.className,
                  questions: quiz.questions.length,
                  attempts: quiz.attempts,
                  status: (
                    <StatusPill
                      tone={quiz.status === "active" ? "green" : quiz.status === "upcoming" ? "violet" : "amber"}
                    >
                      {quiz.status === "upcoming" ? "draft" : quiz.status}
                    </StatusPill>
                  ),
                  action: (
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      {quiz.status !== "active" ? (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingQuiz(quiz);
                            setComposing(true);
                          }}
                          style={{
                            border: `1px dashed ${C.line}`,
                            background: "transparent",
                            color: C.greenDark,
                            borderRadius: 999,
                            padding: "6px 12px",
                            fontSize: 11.5,
                            fontWeight: 600,
                            fontFamily: "inherit",
                            cursor: "pointer",
                          }}
                        >
                          Review
                        </button>
                      ) : null}
                      <button
                        type="button"
                        disabled={quizBusy === quiz.id}
                        onClick={() => toggleQuiz(quiz.id, quiz.status === "active" ? "closed" : "active")}
                        style={{
                          border: `1px solid ${C.line}`,
                          background: C.card,
                          color: C.ink,
                          borderRadius: 999,
                          padding: "6px 12px",
                          fontSize: 11.5,
                          fontWeight: 600,
                          fontFamily: "inherit",
                          cursor: quizBusy === quiz.id ? "wait" : "pointer",
                        }}
                      >
                        {quiz.status === "active" ? "Close" : "Publish"}
                      </button>
                    </div>
                  ),
                },
              }))}
              empty="No quizzes yet — build one with New quiz."
            />
          </Panel>
        </div>
      )}

      {composing && teaching.data ? (
        <QuizComposer
          classes={teaching.data.classes}
          subjects={teaching.data.subjects}
          defaultClassId={myClassIds[0]}
          editing={editingQuiz ?? undefined}
          onClose={() => {
            setComposing(false);
            setEditingQuiz(null);
          }}
          onCreated={() => {
            setComposing(false);
            setEditingQuiz(null);
            teaching.reload();
          }}
        />
      ) : null}
    </PortalShell>
  );
}
