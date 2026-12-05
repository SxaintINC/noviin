// ── TEACHER PROFILE ───────────────────────────────────────────────────────────
// Opened from a row in the staff register. Shows the teacher's identity and
// contact details, the classes and subjects they carry, the roster sizes behind
// those classes, the quizzes set for them, and a password reset.

import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { C, SERIF, StatusPill } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { KeyBadge } from "@/components/console/KeyBadge";
import { ProfileHeader } from "@/components/console/ProfileHeader";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { CredentialsCard } from "@/components/academics/CredentialsCard";
import {
  loadWorkspace,
  resetPassword,
  suggestPassword,
  type Workspace,
} from "@/lib/academics";
import { buildPortalData } from "@/lib/portal-data";
import { currentUser } from "@/lib/session";
import { LOAD_KEYS, keyForValue } from "@/lib/table-keys";
import { useAsyncData } from "@/lib/use-academics";

export function StaffProfileFeature() {
  const { id = "" } = useParams<{ id: string }>();
  const accountKey = currentUser()?.email?.toLowerCase() ?? "";
  const workspace = useAsyncData<Workspace | null>(() => loadWorkspace(), "staff-profile");
  const demo = useMemo(() => buildPortalData(accountKey), [accountKey]);

  const teacher = workspace.data?.teachers.find((row) => row.id === id) ?? null;
  const demoTeacher = demo.teachers.find((row) => row.id === id) ?? null;
  const record = teacher ?? demoTeacher;

  const [password, setPassword] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = async () => {
    if (!teacher?.userId) return;
    const next = suggestPassword(workspace.data?.schoolName ?? "Noviin");
    setBusy(true);
    setError(null);
    try {
      await resetPassword(teacher.userId, next);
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
          Loading staff record…
        </div>
      </ConsoleShell>
    );
  }

  if (!record) {
    return (
      <ConsoleShell>
        <section className="nx-card">
          <h1 style={{ margin: 0, fontFamily: SERIF, fontSize: 24, fontWeight: 500 }}>
            Staff record not found
          </h1>
          <p style={{ margin: "8px 0 0", fontSize: 13, color: C.muted }}>
            This teacher is no longer in the register.{" "}
            <a href="/staff" style={{ color: C.greenDark, fontWeight: 600 }}>
              Back to Staff
            </a>
            .
          </p>
        </section>
      </ConsoleShell>
    );
  }

  const name = teacher?.fullName ?? demoTeacher?.name ?? "Teacher";
  const staffNo = teacher?.staffNo ?? demoTeacher?.staffNo ?? "";
  const role = teacher?.role ?? demoTeacher?.role ?? "Teacher";
  const email = teacher?.email ?? demoTeacher?.email ?? "";
  const phone = teacher?.phone ?? demoTeacher?.phone ?? "";
  const status = teacher?.status ?? demoTeacher?.status ?? "active";
  const subjects = teacher?.subjects ?? demoTeacher?.subjects ?? [];
  const classes = teacher?.classes ?? demoTeacher?.classes ?? [];

  const roster = workspace.data?.students ?? [];
  const demoRoster = demo.students;
  const classCounts = classes.map((className) => ({
    className,
    students: teacher
      ? roster.filter((row) => row.className === className).length
      : demoRoster.filter((row) => row.klass === className).length,
  }));
  const totalStudents = classCounts.reduce((sum, entry) => sum + entry.students, 0);

  const quizzes = (workspace.data?.quizzes ?? []).filter(
    (quiz) => !quiz.classId || !classes.length || classes.includes(quiz.className),
  );

  const load = classes.length + subjects.length;
  const loadKey = keyForValue(load, LOAD_KEYS);

  const initials = name
    .replace(/^(Mrs?|Ms|Dr|Prof)\.\s*/i, "")
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const quizRows = quizzes.map((quiz) => ({
    id: quiz.id,
    search: `${quiz.title} ${quiz.subjectName} ${quiz.className} ${quiz.status}`,
    cells: {
      quiz: (
        <div>
          <div style={{ fontWeight: 600 }}>{quiz.title}</div>
          <div style={{ fontSize: 11.5, color: C.faint }}>{quiz.subjectName}</div>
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
    },
  }));

  return (
    <ConsoleShell>
      <ProfileHeader
        trail={[
          { label: "Home", to: "/home" },
          { label: "Staff", to: "/staff" },
          { label: name },
        ]}
        initials={initials || "TR"}
        name={name}
        subtitle={`${role}${staffNo ? ` · ${staffNo}` : ""}`}
        status={
          <StatusPill tone={status === "active" ? "green" : status === "invited" ? "violet" : "amber"}>
            {status}
          </StatusPill>
        }
        facts={[
          { label: "Staff no", value: staffNo },
          { label: "Role", value: role },
          { label: "Email", value: email },
          { label: "Phone", value: phone },
          { label: "Subjects", value: subjects.join(", ") },
          { label: "Classes", value: classes.join(", ") },
        ]}
        actions={
          teacher?.userId ? (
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

      {password && teacher ? (
        <div style={{ marginBottom: 16 }}>
          <CredentialsCard
            title={teacher.email}
            credentials={{
              login: teacher.email,
              email: teacher.email,
              password,
              userId: teacher.userId ?? "",
              teacherId: teacher.id,
            }}
            note="Hand this to the teacher. They sign in at /login with the Teacher tab."
          />
        </div>
      ) : null}

      <StatGrid>
        <StatTile
          label="Teaching load"
          value={loadKey ? loadKey.label : "—"}
          note={`${classes.length} classes · ${subjects.length} subjects`}
        />
        <StatTile label="Classes" value={classes.length} note={classes[0] ?? "none assigned"} />
        <StatTile label="Students" value={totalStudents} note="across their classes" />
        <StatTile label="Quizzes" value={quizzes.length} note="for their classes" />
      </StatGrid>

      <div className="nx-grid2" style={{ marginBottom: 16 }}>
        <section className="nx-card" style={{ marginBottom: 0 }}>
          <div className="nx-card-head">
            <h2 className="nx-card-title">Classes carried</h2>
            {loadKey ? <KeyBadge item={loadKey} value={loadKey.label} /> : null}
          </div>

          <div className="nx-rows">
            {classCounts.map((entry) => (
              <div key={entry.className} className="nx-row">
                <div className="nx-row-main">
                  <div className="nx-row-title">{entry.className}</div>
                  <div className="nx-row-sub">
                    {entry.students} student{entry.students === 1 ? "" : "s"}
                  </div>
                </div>
                <span className="nx-card-sub">
                  {Math.round((entry.students / Math.max(1, totalStudents)) * 100)}% of roster
                </span>
              </div>
            ))}
            {!classCounts.length ? (
              <div className="nx-row" style={{ color: C.faint, fontSize: 13 }}>
                No classes assigned yet.
              </div>
            ) : null}
          </div>

          <div style={{ marginTop: 16 }}>
            <div className="nx-tool-label" style={{ marginBottom: 8 }}>
              Subjects
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {subjects.length ? (
                subjects.map((subject) => (
                  <span
                    key={subject}
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: C.greenDark,
                      background: C.greenWash,
                      borderRadius: "var(--radius-control)",
                      padding: "5px 11px",
                    }}
                  >
                    {subject}
                  </span>
                ))
              ) : (
                <span style={{ fontSize: 12.5, color: C.faint }}>None assigned.</span>
              )}
            </div>
          </div>
        </section>

        <section className="nx-card" style={{ marginBottom: 0 }}>
          <div className="nx-card-head">
            <h2 className="nx-card-title">Contact</h2>
          </div>
          <div className="nx-rows">
            {[
              { label: "Email", value: email },
              { label: "Phone", value: phone },
              { label: "Role", value: role },
              { label: "Staff number", value: staffNo },
              { label: "Portal access", value: teacher?.userId ? "Active login" : demoTeacher ? "Sample record" : "No login yet" },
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

      <DataTable
        title="Quizzes set"
        subtitle={`${quizzes.length} for this teacher's classes`}
        columns={[
          { key: "quiz", label: "Quiz" },
          { key: "klass", label: "Class" },
          { key: "questions", label: "Questions", align: "right" },
          { key: "attempts", label: "Submitted", align: "right" },
          { key: "status", label: "Status" },
        ]}
        rows={quizRows}
        empty="No quizzes for this teacher's classes yet."
      />
    </ConsoleShell>
  );
}
