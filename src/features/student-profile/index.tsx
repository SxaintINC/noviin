// ── STUDENT PROFILE ───────────────────────────────────────────────────────────
// What an admin sees after clicking a row in the student register: identity,
// guardian contact, performance keys, subject/quiz performance and a password
// reset. Real rows come from Supabase; demo rows fall back to the seeded roster
// so the page still reads before the school's scores are synced.

import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { C, SERIF, StatusPill } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { KeyBadge } from "@/components/console/KeyBadge";
import { ProfileHeader } from "@/components/console/ProfileHeader";
import { ProfileMeter } from "@/components/console/ProfileMeter";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { CredentialsCard } from "@/components/academics/CredentialsCard";
import {
  loadWorkspace,
  resetPassword,
  suggestPassword,
  type Workspace,
} from "@/lib/academics";
import {
  averageOfScores,
  buildPortalData,
  scoresForStudent,
  SCORE_MAX,
} from "@/lib/portal-data";
import { currentUser } from "@/lib/session";
import { PERFORMANCE_KEYS, attemptAverage, keyForValue } from "@/lib/table-keys";
import { useAsyncData } from "@/lib/use-academics";

export function StudentProfileFeature() {
  const { id = "" } = useParams<{ id: string }>();
  const accountKey = currentUser()?.email?.toLowerCase() ?? "";
  const workspace = useAsyncData<Workspace | null>(() => loadWorkspace(), "student-profile");
  const demo = useMemo(() => buildPortalData(accountKey), [accountKey]);

  const student = workspace.data?.students.find((row) => row.id === id) ?? null;
  const demoStudent = demo.students.find((row) => row.id === id) ?? null;
  const record = student ?? demoStudent;

  const [password, setPassword] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = async () => {
    if (!student?.userId) return;
    const next = suggestPassword(workspace.data?.schoolName ?? "Noviin");
    setBusy(true);
    setError(null);
    try {
      await resetPassword(student.userId, next);
      setPassword(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };

  if (workspace.loading && !record) {
    return (
      <ConsoleShell>
        <div className="nx-card" style={{ fontSize: 13, color: C.muted }}>
          Loading student…
        </div>
      </ConsoleShell>
    );
  }

  if (!record) {
    return (
      <ConsoleShell>
        <section className="nx-card">
          <h1 style={{ margin: 0, fontFamily: SERIF, fontSize: 24, fontWeight: 500 }}>
            Student not found
          </h1>
          <p style={{ margin: "8px 0 0", fontSize: 13, color: C.muted }}>
            This record is not in the register any more. Open{" "}
            <a href="/students" style={{ color: C.greenDark, fontWeight: 600 }}>
              Students
            </a>{" "}
            to pick someone else.
          </p>
        </section>
      </ConsoleShell>
    );
  }

  const name = student?.fullName ?? demoStudent?.name ?? "Student";
  const regNo = student?.regNo ?? demoStudent?.regNo ?? "";
  const className = student?.className ?? demoStudent?.klass ?? "Unassigned";
  const email = student?.email ?? demoStudent?.email ?? "";
  const guardianName = student?.guardianName ?? demoStudent?.guardian ?? "";
  const guardianPhone = student?.guardianPhone ?? demoStudent?.guardianPhone ?? "";
  const status = student?.status ?? demoStudent?.status ?? "active";
  const gender = student?.gender ?? demoStudent?.gender ?? "";
  const dob = student?.dateOfBirth ?? "";
  const phone = student?.phone ?? "";

  const subjects = workspace.data?.subjects.map((subject) => subject.name) ?? demo.subjects;
  const scores = demoStudent ? scoresForStudent(demoStudent, subjects, demo.grading) : [];

  // Real quiz history: every attempt this student has on record.
  const quizzes = workspace.data?.quizzes ?? [];
  const attempts = student
    ? quizzes.flatMap((quiz) =>
        quiz.scores
          .filter((entry) => entry.studentId === student.id)
          .map((entry) => ({
            quiz: quiz.title,
            subject: quiz.subjectName,
            score: entry.score,
            maxScore: entry.maxScore,
          })),
      )
    : [];

  const average = demoStudent ? averageOfScores(scores) : attemptAverage(attempts);
  const performanceKey = keyForValue(average, PERFORMANCE_KEYS);
  const peers = workspace.data
    ? workspace.data.students.filter((row) => row.classId && row.classId === student?.classId).length
    : demo.students.filter((row) => row.klass === className).length;
  const attendance = demoStudent?.attendance ?? null;

  const initials = name
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const scoreRows = scores.map((score) => ({
    id: score.subject,
    search: `${score.subject} ${score.grade} ${score.remark}`,
    cells: {
      subject: <span style={{ fontWeight: 600 }}>{score.subject}</span>,
      ca: score.ca,
      objective: score.objective,
      theory: score.theory,
      total: <b>{score.total}</b>,
      grade: (
        <StatusPill tone={score.grade === "F" ? "red" : score.grade === "A" ? "green" : "violet"}>
          {score.grade}
        </StatusPill>
      ),
      remark: score.remark,
    },
  }));

  const attemptRows = attempts.map((attempt, index) => ({
    id: `${attempt.quiz}-${index}`,
    search: `${attempt.quiz} ${attempt.subject} ${attempt.score}`,
    cells: {
      quiz: <span style={{ fontWeight: 600 }}>{attempt.quiz}</span>,
      subject: attempt.subject,
      score: (
        <b>
          {attempt.score}/{attempt.maxScore}
        </b>
      ),
      percent: `${Math.round((attempt.score / Math.max(1, attempt.maxScore)) * 100)}%`,
    },
  }));

  return (
    <ConsoleShell>
      <ProfileHeader
        trail={[
          { label: "Home", to: "/home" },
          { label: "Students", to: "/students" },
          { label: name },
        ]}
        initials={initials || "ST"}
        name={name}
        subtitle={`${regNo} · ${className}`}
        status={
          <StatusPill tone={status === "active" ? "green" : status === "new" ? "violet" : "amber"}>
            {status}
          </StatusPill>
        }
        facts={[
          { label: "Registration no", value: regNo },
          { label: "Class", value: className },
          { label: "Gender", value: gender },
          { label: "Date of birth", value: dob },
          { label: "Email", value: email },
          { label: "Phone", value: phone },
          { label: "Guardian", value: guardianName },
          { label: "Guardian phone", value: guardianPhone },
        ]}
        actions={
          student?.userId ? (
            <button type="button" className="nx-btn" onClick={reset} disabled={busy}>
              {busy ? "Resetting…" : "New password"}
            </button>
          ) : null
        }
      />

      {error ? (
        <div
          role="alert"
          style={{
            background: "rgba(197, 48, 48, 0.08)",
            color: C.red,
            borderRadius: 14,
            padding: "12px 16px",
            fontSize: 13,
            marginBottom: 16,
          }}
        >
          {error}
        </div>
      ) : null}

      {password && student ? (
        <div style={{ marginBottom: 16 }}>
          <CredentialsCard
            title={student.regNo}
            credentials={{
              login: student.regNo,
              email: student.email,
              password,
              userId: student.userId ?? "",
              studentId: student.id,
            }}
            note="Hand this to the student. Their registration number is the login ID at /login."
          />
        </div>
      ) : null}

      <StatGrid>
        <StatTile
          label="Performance"
          value={average === null ? "—" : `${Math.round(average)}%`}
          note={performanceKey?.label ?? "No scores yet"}
        />
        <StatTile
          label="Attendance"
          value={attendance === null ? "—" : `${attendance}%`}
          note="this term"
        />
        <StatTile label="Class size" value={peers} note={className} />
        <StatTile
          label="Quizzes"
          value={student ? attempts.length : scores.length}
          note={student ? "attempts submitted" : "subjects scored"}
        />
      </StatGrid>

      <div className="nx-grid2" style={{ marginBottom: 16 }}>
        <section className="nx-card" style={{ marginBottom: 0 }}>
          <div className="nx-card-head">
            <h2 className="nx-card-title">Performance key</h2>
            <span className="nx-card-sub">
              {performanceKey ? performanceKey.label : "not scored"}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            {performanceKey ? (
              <KeyBadge
                item={performanceKey}
                value={average === null ? performanceKey.label : `${performanceKey.label} · ${Math.round(average)}%`}
              />
            ) : (
              <span style={{ fontSize: 12.5, color: C.faint }}>
                No quiz attempts or subject scores for this student yet.
              </span>
            )}
          </div>

          {scores.length ? (
            <ProfileMeter
              label="Subjects"
              value={average ?? 0}
              note={`${scores.length} subjects`}
              color={performanceKey?.color ?? C.green}
            />
          ) : attempts.length ? (
            <ProfileMeter
              label="Quizzes"
              value={average ?? 0}
              note={`${attempts.length} attempts`}
              color={performanceKey?.color ?? C.green}
            />
          ) : null}

          <div style={{ marginTop: 16, display: "grid", gap: 8 }}>
            {scores.slice(0, 5).map((score) => (
              <ProfileMeter
                key={score.subject}
                label={score.subject}
                value={score.total}
                note={score.grade}
                color={keyForValue(score.total, PERFORMANCE_KEYS)?.color ?? C.green}
              />
            ))}
          </div>
        </section>

        <section className="nx-card" style={{ marginBottom: 0 }}>
          <div className="nx-card-head">
            <h2 className="nx-card-title">Guardian & contact</h2>
          </div>
          <div className="nx-rows">
            {[
              { label: "Guardian", value: guardianName },
              { label: "Guardian phone", value: guardianPhone },
              { label: "Student email", value: email },
              { label: "Student phone", value: phone },
              { label: "Class", value: className },
              { label: "Date of birth", value: dob },
            ].map((row) => (
              <div key={row.label} className="nx-row">
                <div className="nx-row-main">
                  <div className="nx-row-title">{row.label}</div>
                </div>
                <span style={{ fontSize: 13, color: row.value ? C.ink : C.faint }}>
                  {row.value || "Not on file"}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {student ? (
        <DataTable
          title="Quiz history"
          subtitle="submitted attempts"
          columns={[
            { key: "quiz", label: "Quiz" },
            { key: "subject", label: "Subject" },
            { key: "score", label: "Score", align: "right" },
            { key: "percent", label: "Percent", align: "right" },
          ]}
          rows={attemptRows}
          empty="No quiz attempts yet."
        />
      ) : (
        <DataTable
          title="Subject scores"
          subtitle="sample sheet — score entry is not synced yet"
          columns={[
            { key: "subject", label: "Subject" },
            { key: "ca", label: `CA /${SCORE_MAX.ca}`, align: "right" },
            { key: "objective", label: `Obj /${SCORE_MAX.objective}`, align: "right" },
            { key: "theory", label: `Theory /${SCORE_MAX.theory}`, align: "right" },
            { key: "total", label: "Total", align: "right" },
            { key: "grade", label: "Grade", align: "right" },
            { key: "remark", label: "Remark" },
          ]}
          rows={scoreRows}
          exportName="noviin-student-scores"
          empty="No scores for this student yet."
        />
      )}
    </ConsoleShell>
  );
}
