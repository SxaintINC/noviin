// ── STAFF ─────────────────────────────────────────────────────────────────────
// The teaching staff register. "Invite teacher" creates the login server-side
// (create_teacher_account) and asks Supabase to email a "set your password"
// link; if mail is not configured the temporary password is shown instead so
// the admin can pass it on.

import { useMemo, useState } from "react";
import { Plus } from "@phosphor-icons/react";

import { C, StatusPill, TextField } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { KeyBadge } from "@/components/console/KeyBadge";
import { PageHead } from "@/components/console/PageHead";
import { LOAD_KEYS, keyForValue } from "@/lib/table-keys";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { CredentialsCard } from "@/components/academics/CredentialsCard";
import { FieldRow, FormModal } from "@/components/academics/FormModal";
import {
  academicsReady,
  createTeacher,
  loadWorkspace,
  seedStructure,
  seedStructureFromSetup,
  suggestPassword,
  type Credentials,
  type Workspace,
} from "@/lib/academics";
import { loadOnboarding } from "@/lib/onboarding-store";
import { buildSchoolData } from "@/lib/school-data";
import { currentUser } from "@/lib/session";
import { useAsyncData } from "@/lib/use-academics";

type Draft = {
  fullName: string;
  email: string;
  role: string;
  subjects: string[];
  classes: string[];
  password: string;
  photoFile: File | null;
  photoUrl: string | null;
};

const ROLES = ["Subject teacher", "Form teacher", "Head of department", "Vice principal"];

function chips(
  options: string[],
  selected: string[],
  onToggle: (value: string) => void,
): React.ReactNode {
  if (!options.length) {
    return <span style={{ fontSize: 12, color: C.faint }}>None in school setup yet.</span>;
  }
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => onToggle(option)}
            aria-pressed={active}
            style={{
              border: `1px solid ${active ? C.green : C.line}`,
              background: active ? C.greenWash : C.white,
              color: active ? C.greenDark : C.muted,
              borderRadius: 999,
              padding: "6px 12px",
              fontSize: 12,
              fontWeight: active ? 650 : 500,
              fontFamily: "inherit",
              cursor: "pointer",
            }}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

export function StaffFeature() {
  const accountKey = currentUser()?.email?.toLowerCase() ?? "";
  const workspace = useAsyncData<Workspace | null>(async () => {
    let data = await loadWorkspace();
    if (data && !data.classes.length) {
      await seedStructureFromSetup().catch(() => {});
      data = await loadWorkspace();
    }
    if (data && !data.classes.length && !data.subjects.length) {
      const setup = loadOnboarding(accountKey);
      const classes = (setup?.classes ?? []).flatMap((row) => {
        const arms = row.arms.split(",").map((arm) => arm.trim()).filter(Boolean);
        return arms.length ? arms.map((arm) => `${row.name} ${arm}`) : [row.name];
      });
      const subjects = (setup?.subjects ?? []).map((subject) => subject.name);
      if (classes.length || subjects.length) {
        await seedStructure(classes, subjects).catch(() => {});
        data = await loadWorkspace();
      }
    }
    return data;
  }, "staff");

  const data = workspace.data;
  const classes = (data?.classes ?? []).map((klass) => `${klass.name}${klass.arm ? ` ${klass.arm}` : ""}`);
  const subjects = (data?.subjects ?? []).map((subject) => subject.name);

  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<Credentials | null>(null);

  const demo = useMemo(() => buildSchoolData(accountKey), [accountKey]);
  const usingDemo = !data;

  const openInvite = () => {
    setError(null);
    setDraft({
      fullName: "",
      email: "",
      role: ROLES[0],
      subjects: subjects.slice(0, 1),
      classes: classes.slice(0, 1),
      password: suggestPassword(data?.schoolName ?? "Noviin"),
      photoFile: null,
      photoUrl: null,
    });
  };

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!draft) return;
    const file = event.target.files?.[0] ?? null;
    setDraft({ ...draft, photoFile: file });
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setDraft({ ...draft, photoUrl: reader.result as string | null });
      reader.readAsDataURL(file);
    } else {
      setDraft({ ...draft, photoUrl: null });
    }
  };

  const submit = async () => {
    if (!draft) return;
    if (!draft.fullName.trim()) {
      setError("Enter the teacher's full name.");
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(draft.email.trim())) {
      setError("Enter a valid email address — the invitation is sent there.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const created = await createTeacher({
        fullName: draft.fullName,
        email: draft.email,
        role: draft.role,
        subjects: draft.subjects,
        classes: draft.classes,
        password: draft.password,
        photoUrl: draft.photoUrl,
      });
      setCredentials(created);
      setDraft(null);
      workspace.reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };

  const teachers = data?.teachers ?? [];
  const invited = teachers.filter((teacher) => teacher.status === "invited").length;

  // Teaching load = classes + subjects carried. The palette keys above the
  // table filter on it, so "who is overloaded" is one click.
  const rows = teachers.map((teacher) => {
    const load = teacher.classes.length + teacher.subjects.length;
    const key = keyForValue(load, LOAD_KEYS);
    return {
      id: teacher.id,
      href: `/staff/${teacher.id}`,
      search: `${teacher.fullName} ${teacher.staffNo} ${teacher.role} ${teacher.subjects.join(" ")}`,
      csv: [
        teacher.fullName,
        teacher.staffNo,
        teacher.role,
        teacher.email,
        teacher.subjects.join(", "),
        teacher.classes.join(", "),
        `${load} (${key?.label ?? "—"})`,
        teacher.status,
      ],
      sort: {
        name: teacher.fullName,
        staffNo: teacher.staffNo,
        role: teacher.role,
        load,
        status: teacher.status,
      },
      filter: { role: teacher.role, status: teacher.status },
      group: key?.key,
      cells: {
        name: (
          <div>
            <div style={{ fontWeight: 600 }}>{teacher.fullName}</div>
            <div style={{ fontSize: 11.5, color: C.faint }}>{teacher.email}</div>
          </div>
        ),
        staffNo: teacher.staffNo || "—",
        role: teacher.role,
        subjects: teacher.subjects.join(", ") || "—",
        classes: teacher.classes.join(", ") || "—",
        load: key ? <KeyBadge item={key} value={`${key.label} · ${load}`} /> : null,
        status: (
          <StatusPill tone={teacher.status === "active" ? "green" : teacher.status === "invited" ? "violet" : "amber"}>
            {teacher.status}
          </StatusPill>
        ),
      },
    };
  });

  const demoRows = demo.staff.map((member) => {
    const load = 1 + (member.id.charCodeAt(member.id.length - 1) % 6);
    const key = keyForValue(load, LOAD_KEYS);
    return {
      id: member.id,
      href: `/staff/${member.id}`,
      search: `${member.name} ${member.role} ${member.klass}`,
      csv: [member.name, member.id, member.role, member.klass, `${load} (${key?.label ?? "—"})`],
      sort: { name: member.name, staffNo: member.id, role: member.role, load, status: member.status },
      filter: { role: member.role, status: member.status },
      group: key?.key,
      cells: {
        name: (
          <div>
            <div style={{ fontWeight: 600 }}>{member.name}</div>
            <div style={{ fontSize: 11.5, color: C.faint }}>demo row — not saved</div>
          </div>
        ),
        staffNo: member.id,
        role: member.role,
        subjects: "—",
        classes: member.klass,
        load: key ? <KeyBadge item={key} value={`${key.label} · ${load}`} /> : null,
        status: <StatusPill tone="amber">{member.status}</StatusPill>,
      },
    };
  });

  const list = usingDemo ? demoRows : rows;

  return (
    <ConsoleShell>
      <PageHead
        title="Staff"
        trail={[{ label: "Home", to: "/home" }, { label: "Staff" }]}
        description={
          data
            ? `${teachers.length} staff records — ${data.schoolName || "this school"}.`
            : academicsReady
              ? "Sign in as the school owner to load staff and send invitations."
              : "Connect Supabase to invite teachers with real logins."
        }
        actions={
          <button
            type="button"
            onClick={openInvite}
            disabled={!academicsReady || !data}
            title={academicsReady ? undefined : "Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY first"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              border: "none",
              background: C.ink,
              color: C.paper,
              borderRadius: 999,
              padding: "10px 18px",
              fontSize: 13,
              fontWeight: 600,
              fontFamily: "inherit",
              cursor: academicsReady && data ? "pointer" : "not-allowed",
              opacity: academicsReady && data ? 1 : 0.5,
            }}
          >
            <Plus size={14} />
            Invite teacher
          </button>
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
          Showing demo rows: no Supabase credentials in this build.
        </div>
      ) : null}

      {credentials ? (
        <div style={{ marginBottom: 16 }}>
          <CredentialsCard
            title={credentials.email}
            credentials={credentials}
            note={
              credentials.inviteSent
                ? "An email invite has been sent. The teacher sets their own password; the temporary one below works until then."
                : `The invite email could not be sent (${credentials.inviteError ?? "mail not configured"}). Give the teacher these details instead, or configure SMTP in Supabase.`
            }
          />
        </div>
      ) : null}

      <StatGrid>
        <StatTile label="Staff" value={usingDemo ? demo.staff.length : teachers.length} note="all records" />
        <StatTile
          label="Teaching"
          value={usingDemo ? demo.staff.length : teachers.filter((teacher) => teacher.status !== "suspended").length}
          note="with portal access"
        />
        <StatTile label="Invites pending" value={usingDemo ? 0 : invited} note="not signed in yet" />
        <StatTile
          label="Student : staff"
          value={`${Math.round((usingDemo ? demo.students.length : (data?.students.length ?? 0)) / Math.max(1, usingDemo ? demo.staff.length : teachers.length))} : 1`}
          note="school-wide"
        />
      </StatGrid>

      <DataTable
        title="Staff list"
        subtitle={usingDemo ? "demo data" : "live from Supabase"}
        columns={[
          { key: "name", label: "Staff" },
          { key: "staffNo", label: "Staff no" },
          { key: "role", label: "Role" },
          { key: "subjects", label: "Subjects" },
          { key: "classes", label: "Classes" },
          { key: "load", label: "Load" },
          { key: "status", label: "Status" },
        ]}
        rows={list}
        sortOptions={[
          { key: "name", label: "Name" },
          { key: "load", label: "Teaching load" },
          { key: "role", label: "Role" },
          { key: "staffNo", label: "Staff no" },
        ]}
        filters={[
          { key: "role", label: "Roles", values: [...new Set(list.map((row) => row.filter.role))] },
          { key: "status", label: "Statuses", values: [...new Set(list.map((row) => row.filter.status))] },
        ]}
        keys={{ label: "Load", items: LOAD_KEYS }}
        exportName="noviin-staff"
        empty="No staff yet — invite the first teacher."
      />

      {draft ? (
        <FormModal
          title="Invite teacher"
          description="Creates their account and emails a link to set a password. They land on the teacher portal."
          onClose={() => setDraft(null)}
          onSubmit={submit}
          submitLabel="Send invite"
          busy={busy}
          error={error}
        >
          <FieldRow>
            <TextField
              label="Full name"
              name="fullName"
              value={draft.fullName}
              onChange={(value) => setDraft({ ...draft, fullName: value })}
              placeholder="Mrs. Ada Nwosu"
            />
            <TextField
              label="Email"
              name="email"
              type="email"
              value={draft.email}
              onChange={(value) => setDraft({ ...draft, email: value })}
              placeholder="ada@school.edu.ng"
            />
          </FieldRow>
          <label style={{ display: "block" }}>
            <div style={{ fontSize: 12.5, fontWeight: 500, color: C.muted, marginBottom: 7 }}>Role</div>
            <select
              value={draft.role}
              onChange={(event) => setDraft({ ...draft, role: event.target.value })}
              style={{
                width: "100%",
                border: `1px solid ${C.line}`,
                borderRadius: 14,
                background: C.white,
                padding: "13px 14px",
                fontSize: 14,
                fontFamily: "inherit",
                color: C.ink,
              }}
            >
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <div>
            <div style={{ fontSize: 12.5, fontWeight: 500, color: C.muted, marginBottom: 7 }}>Subjects</div>
            {chips(subjects, draft.subjects, (value) =>
              setDraft({
                ...draft,
                subjects: draft.subjects.includes(value)
                  ? draft.subjects.filter((entry) => entry !== value)
                  : [...draft.subjects, value],
              }),
            )}
          </div>

          <div>
            <div style={{ fontSize: 12.5, fontWeight: 500, color: C.muted, marginBottom: 7 }}>Classes</div>
            {chips(classes, draft.classes, (value) =>
              setDraft({
                ...draft,
                classes: draft.classes.includes(value)
                  ? draft.classes.filter((entry) => entry !== value)
                  : [...draft.classes, value],
              }),
            )}
          </div>

          <TextField
            label="Temporary password"
            name="password"
            value={draft.password}
            onChange={(value) => setDraft({ ...draft, password: value })}
            hint="Used until they set their own from the invite email."
          />

          <div>
            <div style={{ fontSize: 12.5, fontWeight: 500, color: C.muted, marginBottom: 7 }}>
              Profile photo
            </div>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                border: `1px solid ${C.line}`,
                background: C.white,
                borderRadius: 14,
                padding: "10px 14px",
                cursor: "pointer",
              }}
            >
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
              />
              {draft.photoUrl ? (
                <img
                  src={draft.photoUrl}
                  alt="Preview"
                  style={{ width: 34, height: 34, borderRadius: 9, objectFit: "cover" }}
                />
              ) : (
                <span style={{ color: C.muted }}>Choose photo (optional)</span>
              )}
            </label>
            {draft.photoFile && (
              <button
                type="button"
                onClick={() =>
                  setDraft({ ...draft, photoFile: null, photoUrl: null })
                }
                style={{
                  border: "none",
                  background: "transparent",
                  color: C.red,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  marginLeft: 6,
                }}
              >
                Remove
              </button>
            )}
          </div>
        </FormModal>
      ) : null}
    </ConsoleShell>
  );
}
