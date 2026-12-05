// ── STUDENTS ──────────────────────────────────────────────────────────────────
// The real student register: rows come from Supabase (public.students) and
// "Add student" creates a working login through create_student_account(), which
// also returns the credentials the office hands over.

import { useMemo, useState } from "react";
import { CheckCircle, ChalkboardTeacher, Key, Plus, UserPlus, Users } from "@phosphor-icons/react";

import { C, SelectField, StatusPill, TextField } from "@/components/kit";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { KeyBadge } from "@/components/console/KeyBadge";
import { PageHead } from "@/components/console/PageHead";
import { PERFORMANCE_KEYS, attemptAverage, keyForValue } from "@/lib/table-keys";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { CredentialsCard } from "@/components/academics/CredentialsCard";
import { FieldRow, FormModal } from "@/components/academics/FormModal";
import {
  academicsReady,
  createStudent,
  loadWorkspace,
  resetPassword,
  seedStructure,
  seedStructureFromSetup,
  suggestPassword,
  suggestRegNo,
  type Credentials,
  type Workspace,
} from "@/lib/academics";
import { loadOnboarding } from "@/lib/onboarding-store";
import { buildPortalData } from "@/lib/portal-data";
import { currentUser } from "@/lib/session";
import { useAsyncData } from "@/lib/use-academics";

function initialsFor(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

type Draft = {
  fullName: string;
  regNo: string;
  className: string;
  gender: string;
  dateOfBirth: string;
  guardianName: string;
  guardianPhone: string;
  email: string;
  password: string;
};

// The setup wizard stores "JSS 1" with arms "A, B"; classes are real rows per
// arm, so expand them the same way the wizard presents them.
function structureFromSetup(accountKey: string) {
  const setup = loadOnboarding(accountKey);
  const classes = (setup?.classes ?? []).flatMap((row) => {
    const arms = row.arms
      .split(",")
      .map((arm) => arm.trim())
      .filter(Boolean);
    return arms.length ? arms.map((arm) => `${row.name} ${arm}`) : [row.name];
  });
  const subjects = (setup?.subjects ?? []).map((subject) => subject.name);
  return { classes, subjects };
}

export function StudentsFeature() {
  const accountKey = currentUser()?.email?.toLowerCase() ?? "";
  const workspace = useAsyncData<Workspace | null>(async () => {
    let data = await loadWorkspace();
    if (data && !data.classes.length) {
      await seedStructureFromSetup().catch(() => {});
      data = await loadWorkspace();
    }
    if (data && !data.classes.length && !data.subjects.length) {
      const setup = structureFromSetup(accountKey);
      if (setup.classes.length || setup.subjects.length) {
        await seedStructure(setup.classes, setup.subjects).catch(() => {});
        data = await loadWorkspace();
      }
    }
    return data;
  }, "students");

  const data = workspace.data;
  const classes = data?.classes ?? [];
  const classLabels = classes.map((klass) => `${klass.name}${klass.arm ? ` ${klass.arm}` : ""}`);
  const classByName = new Map(
    classes.map((klass) => [`${klass.name}${klass.arm ? ` ${klass.arm}` : ""}`, klass.id]),
  );

  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const toast = useToast();

  // Demo rows keep the screen readable before Supabase is connected, but the
  // Add button is disabled with an explanation so nobody thinks it saved.
  // The demo roster is the same one the profile pages read, so a demo row and
  // its profile show the same registration number and class.
  const demo = useMemo(() => buildPortalData(accountKey), [accountKey]);

  const openAdd = () => {
    setError(null);
    setDraft({
      fullName: "",
      regNo: suggestRegNo(data?.students.map((student) => student.regNo) ?? [], data?.schoolName ?? "Noviin"),
      className: classLabels[0] ?? "",
      gender: "Female",
      dateOfBirth: "",
      guardianName: "",
      guardianPhone: "",
      email: "",
      password: suggestPassword(data?.schoolName ?? "Noviin"),
    });
  };

  const submit = async () => {
    if (!draft) return;
    if (!draft.fullName.trim()) {
      setError("Enter the student's full name.");
      return;
    }
    if (!draft.regNo.trim()) {
      setError("Enter a registration number — it is also their login.");
      return;
    }
    if (!draft.className) {
      setError("Choose the class to place them in.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const created = await createStudent({
        fullName: draft.fullName,
        regNo: draft.regNo,
        classId: classByName.get(draft.className) ?? "",
        gender: draft.gender,
        dateOfBirth: draft.dateOfBirth,
        guardianName: draft.guardianName,
        guardianPhone: draft.guardianPhone,
        email: draft.email,
        password: draft.password,
      });
      setCredentials(created);
      setDraft(null);
      workspace.reload();
      toast.push({
        title: `${created.login} added`,
        message: "Their login details are shown above — share them with the student.",
      });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      setError(message);
      toast.push({ tone: "error", title: "Could not add the student", message });
    } finally {
      setBusy(false);
    }
  };

  const reset = async (userId: string | null, name: string) => {
    if (!userId) return;
    const password = suggestPassword(data?.schoolName ?? "Noviin");
    try {
      await resetPassword(userId, password);
      setCredentials({ login: name, email: "", password, userId });
      toast.push({ title: "New password issued", message: `${name} can sign in with the new password above.` });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      setError(message);
      toast.push({ tone: "error", title: "Could not reset the password", message });
    }
  };

  const students = data?.students ?? [];
  const active = students.filter((student) => student.status === "active").length;

  // Performance key per student: their average across every quiz attempt.
  // Students without a submitted quiz show "No scores" rather than a made-up
  // band, so the colour keys can be trusted.
  const performance = new Map<string, number>();
  {
    const totals = new Map<string, { score: number; max: number }>();
    for (const quiz of data?.quizzes ?? []) {
      for (const entry of quiz.scores) {
        const running = totals.get(entry.studentId) ?? { score: 0, max: 0 };
        totals.set(entry.studentId, {
          score: running.score + entry.score,
          max: running.max + entry.maxScore,
        });
      }
    }
    for (const [studentId, value] of totals) {
      const average = attemptAverage([{ score: value.score, maxScore: value.max }]);
      if (average !== null) performance.set(studentId, average);
    }
  }

  const rows = students.map((student) => {
    const pct = performance.get(student.id);
    const key = keyForValue(pct, PERFORMANCE_KEYS);
    return {
      id: student.id,
      href: `/students/${student.id}`,
      search: `${student.fullName} ${student.regNo} ${student.className} ${student.guardianName}`,
      csv: [
        student.fullName,
        student.regNo,
        student.className,
        pct === undefined ? "No scores" : `${Math.round(pct)}%`,
        student.gender,
        student.guardianName,
        student.guardianPhone,
        student.email,
        student.status,
      ],
      sort: {
        name: student.fullName,
        regNo: student.regNo,
        klass: student.className,
        performance: pct ?? -1,
        status: student.status,
      },
      filter: { class: student.className, status: student.status },
      group: key?.key,
      avatar: initialsFor(student.fullName),
      cells: {
        name: (
          <div>
            <div style={{ fontWeight: 500, color: "var(--text)" }}>{student.fullName}</div>
            <div className="ui-table__secondary">{student.email || "No email on file"}</div>
          </div>
        ),
        regNo: <span className="nx-mono" style={{ color: "var(--text)" }}>{student.regNo}</span>,
        klass: student.className,
        performance:
          key && pct !== undefined ? (
            <KeyBadge item={key} value={`${key.label} · ${Math.round(pct)}%`} />
          ) : (
            <span style={{ fontSize: 12, color: C.faint }}>No scores</span>
          ),
        guardian: (
          <div>
            <div style={{ fontSize: 12.5 }}>{student.guardianName || "—"}</div>
            <div style={{ fontSize: 11.5, color: C.faint }}>{student.guardianPhone || ""}</div>
          </div>
        ),
        status: (
          <StatusPill tone={student.status === "active" ? "green" : student.status === "new" ? "violet" : "amber"}>
            {student.status}
          </StatusPill>
        ),
      },
    };
  });

  const demoRows = demo.students.map((student) => {
    const key = keyForValue(student.avg, PERFORMANCE_KEYS);
    return {
      id: student.id,
      href: `/students/${student.id}`,
      search: `${student.name} ${student.regNo} ${student.klass} ${student.status}`,
      csv: [student.name, student.regNo, student.klass, `${student.avg}%`, `${student.attendance}%`, student.status],
      sort: { name: student.name, regNo: student.regNo, klass: student.klass, performance: student.avg, status: student.status },
      filter: { class: student.klass, status: student.status },
      group: key?.key,
      avatar: initialsFor(student.name),
      cells: {
        name: (
          <div>
            <div style={{ fontWeight: 500, color: "var(--text)" }}>{student.name}</div>
            <div className="ui-table__secondary">Demo row — not saved</div>
          </div>
        ),
        regNo: <span className="nx-mono" style={{ color: "var(--text)" }}>{student.regNo}</span>,
        klass: student.klass,
        performance: key ? <KeyBadge item={key} value={`${key.label} · ${student.avg}%`} /> : null,
        guardian: <span style={{ color: C.faint }}>—</span>,
        status: <StatusPill tone="amber">{student.status}</StatusPill>,
      },
    };
  });

  const usingDemo = !data;
  const list = usingDemo ? demoRows : rows;

  return (
    <ConsoleShell>
      <PageHead
        title="Students"
        trail={[{ label: "Home", to: "/home" }, { label: "Students" }]}
        description={
          data
            ? `${students.length} students across ${classes.length} classes — ${data.schoolName || "this school"}.`
            : academicsReady
              ? "Sign in as the school owner to load the register and create logins."
              : "Connect Supabase to register real students with working logins."
        }
        actions={
          <Button
            variant="primary"
            icon={<Plus size={16} weight="bold" />}
            onClick={openAdd}
            disabled={!academicsReady || !data}
            title={academicsReady ? undefined : "Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY first"}
          >
            Add student
          </Button>
        }
      />

      {workspace.error ? (
        <div
          role="alert"
          style={{
            background: "rgba(197, 48, 48, 0.08)",
            color: C.red,
            borderRadius: 14,
            padding: "12px 16px",
            fontSize: 13,
            marginBottom: 16,
            lineHeight: 1.55,
          }}
        >
          {workspace.error}
        </div>
      ) : null}

      {!academicsReady ? (
        <div
          style={{
            background: C.amberWash,
            borderRadius: 14,
            padding: "12px 16px",
            fontSize: 12.5,
            color: C.ink,
            marginBottom: 16,
            lineHeight: 1.6,
          }}
        >
          Showing demo rows: this build has no Supabase credentials. Add <b>VITE_SUPABASE_URL</b> and{" "}
          <b>VITE_SUPABASE_ANON_KEY</b> to <b>.env.local</b>, run the migrations, then reload.
        </div>
      ) : null}

      {credentials ? (
        <div style={{ marginBottom: 16 }}>
          <CredentialsCard
            title={credentials.login}
            credentials={credentials}
            note="Share these with the student. They sign in at /login with the Student tab using the login ID above."
          />
        </div>
      ) : null}

      <StatGrid>
        <StatTile
          label="Enrolled"
          value={usingDemo ? demo.students.length : students.length}
          note="all classes"
          icon={<Users size={18} />}
        />
        <StatTile
          label="Active"
          value={usingDemo ? demo.students.filter((s) => s.status === "active").length : active}
          note="attending this week"
          icon={<CheckCircle size={18} />}
        />
        <StatTile
          label="Classes"
          value={usingDemo ? demo.classes.length : classes.length}
          note="in the timetable"
          icon={<ChalkboardTeacher size={18} />}
        />
        <StatTile
          label="With login"
          value={usingDemo ? 0 : students.filter((student) => student.userId).length}
          note={usingDemo ? "connect Supabase" : "accounts created"}
          icon={<Key size={18} />}
        />
      </StatGrid>

      <DataTable
        title="Student register"
        subtitle={usingDemo ? "demo data" : "live from Supabase"}
        columns={[
          { key: "name", label: "Student" },
          { key: "regNo", label: "Reg no / login" },
          { key: "klass", label: "Class" },
          { key: "performance", label: "Performance" },
          { key: "guardian", label: "Guardian" },
          { key: "status", label: "Status" },
        ]}
        rows={list}
        sortOptions={[
          { key: "name", label: "Name" },
          { key: "performance", label: "Performance" },
          { key: "klass", label: "Class" },
          { key: "regNo", label: "Reg no" },
        ]}
        filters={[
          {
            key: "class",
            label: "Classes",
            values: usingDemo ? demo.classes : classLabels,
          },
          {
            key: "status",
            label: "Statuses",
            values: [...new Set(list.map((row) => row.filter.status))],
          },
        ]}
        keys={{ label: "Performance", items: PERFORMANCE_KEYS }}
        exportName="noviin-students"
        empty="Register your first student — the office can also import a CSV export from another system."
        emptyTitle="No students yet"
        emptyAction={
          <Button variant="primary" icon={<Plus size={16} weight="bold" />} onClick={openAdd} disabled={!academicsReady || !data}>
            Add student
          </Button>
        }
        action={
          credentials ? (
            <button
              type="button"
              onClick={() => reset(credentials.userId, credentials.login)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                border: `1px solid ${C.line}`,
                background: C.card,
                color: C.ink,
                borderRadius: "var(--radius-control)",
                padding: "7px 13px",
                fontSize: 12,
                fontWeight: 600,
                fontFamily: "inherit",
                cursor: "pointer",
              }}
            >
              <UserPlus size={12} />
              New password
            </button>
          ) : undefined
        }
      />

      {list.length <= 1 ? (
        <Card title="Getting started" subtitle="A short path to a complete register">
          <div className="ui-checklist" style={{ padding: "4px 20px 20px" }}>
            {[
              {
                done: list.length > 0,
                label: "Add your first student",
                hint: "Every student gets a registration number that doubles as their login.",
              },
              {
                done: students.some((student) => student.guardianName.trim() !== ""),
                label: "Add guardians and phone numbers",
                hint: "Guardian contacts power result notifications and fee reminders.",
              },
              {
                done: students.some((student) => student.userId),
                label: "Generate scratch cards for results",
                hint: "Students need a PIN and PUK to open their result sheet.",
              },
            ].map((item) => (
              <div className="ui-checklist__item" key={item.label}>
                <span className={`ui-check${item.done ? " ui-check--done" : ""}`} aria-hidden>
                  {item.done ? <CheckCircle size={13} weight="fill" /> : null}
                </span>
                <div>
                  <div className="ui-checklist__label">{item.label}</div>
                  <div className="ui-checklist__hint">{item.hint}</div>
                </div>
              </div>
            ))}
            <div style={{ paddingTop: 16 }}>
              <ButtonLink variant="secondary" size="sm" to="/scratch-cards">
                Open scratch cards
              </ButtonLink>
            </div>
          </div>
        </Card>
      ) : null}

      {draft ? (
        <FormModal
          title="Add student"
          description="Creates a real account. Their registration number is the login ID."
          onClose={() => setDraft(null)}
          onSubmit={submit}
          submitLabel="Create student"
          busy={busy}
          error={error}
        >
          <TextField
            label="Full name"
            name="fullName"
            value={draft.fullName}
            onChange={(value) => setDraft({ ...draft, fullName: value })}
            placeholder="Chidera Okonkwo"
          />
          <FieldRow>
            <TextField
              label="Registration number (login)"
              name="regNo"
              value={draft.regNo}
              onChange={(value) => setDraft({ ...draft, regNo: value })}
            />
            <SelectField
              label="Class"
              name="class"
              value={draft.className}
              onChange={(value) => setDraft({ ...draft, className: value })}
              options={classLabels}
              placeholder="Choose a class"
            />
          </FieldRow>
          <FieldRow>
            <SelectField
              label="Gender"
              name="gender"
              value={draft.gender}
              onChange={(value) => setDraft({ ...draft, gender: value })}
              options={["Female", "Male"]}
            />
            <TextField
              label="Date of birth"
              name="dob"
              type="date"
              value={draft.dateOfBirth}
              onChange={(value) => setDraft({ ...draft, dateOfBirth: value })}
            />
          </FieldRow>
          <FieldRow>
            <TextField
              label="Guardian name"
              name="guardianName"
              value={draft.guardianName}
              onChange={(value) => setDraft({ ...draft, guardianName: value })}
              placeholder="Mr. Okonkwo"
            />
            <TextField
              label="Guardian phone"
              name="guardianPhone"
              value={draft.guardianPhone}
              onChange={(value) => setDraft({ ...draft, guardianPhone: value })}
              placeholder="0801 234 5678"
            />
          </FieldRow>
          <TextField
            label="Email (optional)"
            name="email"
            type="email"
            value={draft.email}
            onChange={(value) => setDraft({ ...draft, email: value })}
            placeholder="Leave blank to generate a login address"
          />
          <TextField
            label="Temporary password"
            name="password"
            value={draft.password}
            onChange={(value) => setDraft({ ...draft, password: value })}
            hint="At least 8 characters. Shown once after saving."
          />
        </FormModal>
      ) : null}
    </ConsoleShell>
  );
}
