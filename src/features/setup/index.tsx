import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowCounterClockwise,
  Bell,
  CalendarDots,
  CaretDown,
  CaretLeft,
  CaretRight,
  Check,
  List,
  Plus,
  WarningCircle,
  X,
} from "@phosphor-icons/react";

import {
  AnimatedCheck,
  AuthShell,
  C,
  NoviinMark,
  PrimaryButton,
  SERIF,
  StatusPill,
} from "@/components/kit";
import {
  STEP_LABELS,
  defaultOnboarding,
  loadOnboarding,
  markOnboardingDone,
  resetOnboarding,
  saveOnboarding,
  uid,
  type Onboarding,
} from "@/lib/onboarding-store";
import { clearCurrentUser, ensureSession } from "@/lib/session";
import { supabase, supabaseReady } from "@/lib/supabase";

// Mirror the finished setup to the account's server profile so it is durable
// across devices and available to the API later. Best-effort only.
async function syncSetupToSupabase(data: Onboarding) {
  if (!supabaseReady) return;
  try {
    const { data: auth } = await supabase.auth.getUser();
    const uidFromAuth = auth?.user?.id;
    if (!uidFromAuth) return;
    await supabase.from("profiles").update({ onboarding_done: true }).eq("id", uidFromAuth);
    const schoolName = auth?.user?.user_metadata?.school || null;
    await supabase.from("schools").upsert(
      {
        owner_id: uidFromAuth,
        name: schoolName ?? "My School",
        setup: {
          session: data.session,
          terms: data.terms,
          classes: data.classes,
          subjects: data.subjects,
          testTypes: data.testTypes,
          grading: data.grading,
          fees: data.fees,
        },
        onboarding_done: true,
      },
      { onConflict: "owner_id" },
    );
  } catch {
    /* non-fatal — local state already saved */
  }
}

// ── SCHOOL SETUP CONSOLE ──────────────────────────────────────────────────────
// The school setup app, served at /setup on the main site and at the root of
// setup.noviin.com. Styled like the logged-in admin console: top bar with
// the session/term pill and billing chip, console nav, a setup checklist and
// one editable table per step.
//
// Behaviour borrowed from the reference:
//  • each step shows what's still missing ("You have to create 3 more terms")
//  • "Save and Continue" stays greyed out until the step is valid
//  • Back + "New …" toolbar sits above the table
//  • on phones the checklist collapses into a "School setup menu" dropdown and
//    table rows turn into stacked cards
//
// The console is ALWAYS editable — finishing setup shows a success screen, it
// never locks the page. "Start over" wipes the saved wizard data.

const FONT = "Inter, system-ui, -apple-system, sans-serif";

type RowKind = "terms" | "classes" | "subjects" | "testTypes" | "grading" | "fees";

const STEP_HINTS: Record<number, string> = {
  0: "Name the academic session, set the term dates and mark the term you're currently in.",
  1: "The classes your school runs, with arms (A, B, C) where they exist.",
  2: "Subjects offered across the school, with short codes for report cards.",
  3: "Assessments that make up the student's score — the marks should total 100.",
  4: "Score bands that map to letter grades and remarks on report cards.",
  5: "Fee items you'll bill per term. You can add more later in Settings.",
};

const MIN_TERMS = 3;

// ── VALIDATION ────────────────────────────────────────────────────────────────
// One list of human-readable problems per step. Empty list = step is complete.

function validateSetup(d: Onboarding): string[][] {
  const plural = (n: number, w: string) => `${n} more ${w}${n === 1 ? "" : "s"}`;
  const out: string[][] = STEP_LABELS.map(() => []);

  // 0 — session & terms
  const s = out[0];
  const m = /^(\d{4})\/(\d{4})$/.exec(d.session.trim());
  if (!m) s.push("Enter the session as two years, e.g. 2026/2027.");
  else if (Number(m[2]) !== Number(m[1]) + 1) s.push("The second year should follow the first, e.g. 2026/2027.");
  if (d.terms.length < MIN_TERMS) s.push(`You have to create ${plural(MIN_TERMS - d.terms.length, "term")}.`);
  if (d.terms.some((t) => !t.name.trim() || !t.start || !t.end)) s.push("Every term needs a name, a start date and an end date.");
  if (d.terms.some((t) => t.start && t.end && t.end <= t.start)) s.push("A term's end date must be after its start date.");
  if (d.terms.length > 0 && !d.terms.some((t) => t.current)) s.push("Mark one term as the current term.");

  // 1 — classes
  if (d.classes.length === 0) out[1].push("Add at least one class.");
  else if (d.classes.some((c) => !c.name.trim())) out[1].push("Every class needs a name.");

  // 2 — subjects
  if (d.subjects.length === 0) out[2].push("Add at least one subject.");
  else {
    if (d.subjects.some((x) => !x.name.trim() || !x.code.trim())) out[2].push("Every subject needs a name and a code.");
    const codes = d.subjects.map((x) => x.code.trim()).filter(Boolean);
    if (new Set(codes).size !== codes.length) out[2].push("Subject codes must be unique.");
  }

  // 3 — test types
  const total = d.testTypes.reduce((sum, t) => sum + (Number(t.maxScore) || 0), 0);
  if (d.testTypes.length === 0) out[3].push("Add at least one test type.");
  else {
    if (d.testTypes.some((t) => !t.name.trim())) out[3].push("Every test type needs a name.");
    if (total !== 100) out[3].push(`Marks total ${total} — they must add up to 100.`);
  }

  // 4 — grading (integer bands that tile 0–100 with no gaps or overlaps)
  if (d.grading.length === 0) out[4].push("Add at least one grade band.");
  else {
    if (d.grading.some((g) => !g.grade.trim())) out[4].push("Every band needs a grade letter.");
    if (d.grading.some((g) => g.min > g.max)) out[4].push("A band's minimum can't be higher than its maximum.");
    const sorted = [...d.grading].sort((a, b) => a.min - b.min);
    const tiles =
      sorted[0].min === 0 &&
      sorted[sorted.length - 1].max === 100 &&
      sorted.every((g, i) => i === 0 || g.min === sorted[i - 1].max + 1);
    if (!tiles) out[4].push("Bands should cover 0–100 with no gaps or overlaps (e.g. 70–100, 60–69, …).");
  }

  // 5 — fees
  if (d.fees.length === 0) out[5].push("Add at least one fee item.");
  else {
    if (d.fees.some((f) => !f.title.trim())) out[5].push("Every fee needs a title.");
    if (d.fees.some((f) => !(Number(f.amount) > 0))) out[5].push("Every fee needs an amount greater than zero.");
  }

  return out;
}

const ROW_LABEL: Record<RowKind, string> = {
  terms: "New term",
  classes: "New class",
  subjects: "New subject",
  testTypes: "New test type",
  grading: "New band",
  fees: "New fee",
};

export function SetupFeature() {
  const navigate = useNavigate();
  const user = ensureSession(); // demo identity so the console always shows a logged-in admin
  // The wizard belongs to the LOGGED-IN ACCOUNT — a fresh signup never sees
  // another account's completed setup.
  const accountKey = user.email.toLowerCase();
  const [data, setData] = useState<Onboarding>(() => loadOnboarding(accountKey) ?? defaultOnboarding());
  const [saved, setSaved] = useState(() => loadOnboarding(accountKey)?.done === true);
  const [bannerOpen, setBannerOpen] = useState(() => loadOnboarding(accountKey)?.done === true);
  const [finishing, setFinishing] = useState(false); // brief success screen on Finish
  const [menuOpen, setMenuOpen] = useState(false); // mobile "School setup menu"
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  const step = Math.min(data.step, STEP_LABELS.length - 1);
  const issues = useMemo(() => validateSetup(data), [data]);
  const stepIssues = issues[step];
  const stepValid = stepIssues.length === 0;
  const firstInvalid = issues.findIndex((l) => l.length > 0);

  const persist = (next: Onboarding) => {
    setData(next);
    saveOnboarding(accountKey, next);
  };

  const goTo = (i: number) => {
    persist({ ...data, step: i });
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const patch = (kind: RowKind, id: string, key: string, value: string | number | boolean) => {
    persist({
      ...data,
      [kind]: (data[kind] as Array<Record<string, unknown>>).map((r) =>
        r.id === id ? { ...r, [key]: value } : r,
      ),
    });
  };

  // Exactly one term carries the "current" flag.
  const setCurrentTerm = (id: string) => {
    persist({ ...data, terms: data.terms.map((r) => ({ ...r, current: r.id === id })) });
  };

  const setSession = (session: string) => persist({ ...data, session });

  const addRow = (kind: RowKind) => {
    const id = uid();
    const blank: Record<string, unknown> = { id };
    if (kind === "terms") Object.assign(blank, { name: "", description: "", start: "", end: "", current: false });
    if (kind === "classes") Object.assign(blank, { name: "", level: "", arms: "" });
    if (kind === "subjects") Object.assign(blank, { name: "", code: "" });
    if (kind === "testTypes") Object.assign(blank, { name: "", maxScore: 0 });
    if (kind === "grading") Object.assign(blank, { grade: "", min: 0, max: 0, remark: "" });
    if (kind === "fees") Object.assign(blank, { title: "", amount: 0, appliesTo: "All classes" });
    persist({ ...data, [kind]: [...(data[kind] as Array<Record<string, unknown>>), blank] });
    setLastAdded(id); // the new row's first input grabs focus
  };

  const removeRow = (kind: RowKind, id: string) => {
    const rows = data[kind] as Array<{ id: string; current?: boolean }>;
    const removed = rows.find((r) => r.id === id);
    let remaining = rows.filter((r) => r.id !== id);
    // If the current term is deleted, promote the first remaining term.
    if (kind === "terms" && removed?.current && remaining.length > 0) {
      remaining = remaining.map((r, i) => ({ ...r, current: i === 0 }));
    }
    persist({ ...data, [kind]: remaining });
  };

  const next = () => {
    if (!stepValid) return;
    if (step < STEP_LABELS.length - 1) {
      goTo(step + 1);
      return;
    }
    // Finish: every step must be valid. Otherwise jump to the first one that isn't.
    if (firstInvalid !== -1) {
      goTo(firstInvalid);
      return;
    }
    markOnboardingDone(accountKey, data);
    void syncSetupToSupabase(data);
    setFinishing(true);
    setSaved(true);
    window.setTimeout(() => {
      setFinishing(false);
      setBannerOpen(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1600);
  };

  const back = () => {
    if (step === 0) navigate("/home");
    else goTo(step - 1);
  };

  const startOver = () => {
    if (!window.confirm("Start over? This clears everything you've entered in the setup wizard.")) return;
    resetOnboarding(accountKey);
    setData(defaultOnboarding());
    setSaved(false);
    setBannerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (finishing) {
    return (
      <AuthShell>
        <div style={{ maxWidth: 460, margin: "0 auto", paddingTop: "9vh", textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
            <AnimatedCheck size={82} />
          </div>
          <h1 style={{ fontSize: 27, fontWeight: 700, margin: 0, letterSpacing: "-0.4px" }}>Setup complete.</h1>
          <p style={{ fontSize: 20, fontWeight: 600, color: C.muted, margin: "4px 0 30px" }}>
            Noviin is ready for the {data.session} session
          </p>
          <div
            style={{
              background: C.card,
              border: `1px solid ${C.lineSoft}`,
              borderRadius: "var(--radius-card)",
              padding: "30px 28px",
              boxShadow: "0 20px 50px rgba(30,35,20,0.06)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              alignItems: "center",
            }}
          >
            <StatusPill tone="green">Workspace configured</StatusPill>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, width: "100%" }}>
              <StatBox value={String(data.terms.length)} label="Terms" />
              <StatBox value={String(data.classes.length)} label="Classes" />
              <StatBox value={String(data.subjects.length)} label="Subjects" />
              <StatBox value={String(data.grading.length)} label="Grade bands" />
            </div>
            <PrimaryButton full onClick={() => navigate("/home")}>
              Go to dashboard
            </PrimaryButton>
          </div>
          <p style={{ fontSize: 12.5, color: C.faint, marginTop: 18 }}>
            Setup stays editable — reopen it anytime from the dashboard.
          </p>
        </div>
      </AuthShell>
    );
  }

  const currentTermName = data.terms.find((t) => t.current)?.name || "No current term";
  const totalRows = data.terms.length + data.classes.length + data.subjects.length +
    data.testTypes.length + data.grading.length + data.fees.length;
  const stepsDone = issues.filter((l) => l.length === 0).length;
  const pct = Math.round((stepsDone / STEP_LABELS.length) * 100);
  const kind = (["terms", "classes", "subjects", "testTypes", "grading", "fees"] as RowKind[])[step];
  const isLast = step === STEP_LABELS.length - 1;

  const stepProps: StepProps = { data, patch, removeRow, addRow, lastAdded };

  return (
    <AdminShell user={user} session={data.session} term={currentTermName}>
      {saved && bannerOpen && (
        <div
          role="status"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: C.amberWash,
            borderRadius: "var(--radius-control)",
            padding: "10px 14px",
            fontSize: 13,
            color: C.amber,
            fontWeight: 500,
            marginBottom: 18,
          }}
        >
          <WarningCircle size={15} />
          <span style={{ flex: 1 }}>
            Setup was completed earlier — everything below stays editable. “Start over” resets to the defaults.
          </span>
          <button
            type="button"
            onClick={() => setBannerOpen(false)}
            style={{ border: "none", background: "transparent", color: C.amber, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", fontSize: 12.5 }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Breadcrumb title, reference-style */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", padding: "0 4px 18px" }}>
        <div>
          <span style={{ color: C.muted, fontSize: 15 }}>{data.session || "School setup"}</span>
          <span style={{ color: C.faint, margin: "0 8px" }}>»</span>
          <span
            style={{
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: "1px",
              textTransform: "uppercase",
              borderBottom: `2px solid ${C.green}`,
              paddingBottom: 6,
            }}
          >
            {STEP_LABELS[step]}
          </span>
        </div>
        <StatusPill tone={saved && firstInvalid === -1 ? "green" : "amber"}>
          {saved && firstInvalid === -1 ? "Setup complete" : `Step ${step + 1} of ${STEP_LABELS.length}`}
        </StatusPill>
      </div>

      <div className="admin-console" style={{ display: "flex", gap: 22, alignItems: "flex-start" }}>
        {/* Checklist sidebar (collapses into a dropdown on phones) */}
        <aside
          className="admin-aside"
          style={{
            width: 216,
            flexShrink: 0,
            background: C.card,
            border: `1px solid ${C.lineSoft}`,
            borderRadius: "var(--radius-card)",
            padding: "16px 0 14px",
            boxShadow: "0 12px 30px rgba(30,35,20,0.05)",
            position: "sticky",
            top: 84,
          }}
        >
          <button
            type="button"
            className="aside-toggle"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            style={{
              alignItems: "center",
              gap: 10,
              width: "100%",
              background: "none",
              border: "none",
              padding: "0 14px 12px",
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "1px",
              textTransform: "uppercase",
              color: C.muted,
            }}
          >
            <CaretDown size={14} weight="bold" style={{ transform: menuOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
            School setup menu
          </button>

          <div className={`aside-items${menuOpen ? " open" : ""}`}>
            {STEP_LABELS.map((label, i) => {
              const active = i === step;
              const complete = issues[i].length === 0;
              return (
                <button
                  key={label}
                  type="button"
                  className="nx-check-item"
                  aria-current={active ? "step" : undefined}
                  onClick={() => goTo(i)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    width: "100%",
                    background: "none",
                    border: "none",
                    borderLeft: `3px solid ${active ? C.green : "transparent"}`,
                    padding: "11px 14px",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: 13.5,
                    fontWeight: active ? 700 : 500,
                    color: active ? C.green : complete ? C.ink : C.faint,
                    textAlign: "left",
                    animationDelay: `${i * 45}ms`,
                  }}
                >
                  <CheckDot done={complete} active={active} />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Progress is based on steps that are actually complete */}
          <div style={{ padding: "12px 14px 0" }}>
            <div style={{ fontSize: 11.5, color: C.faint, marginBottom: 6, fontWeight: 600 }}>
              {stepsDone} of {STEP_LABELS.length} steps complete
            </div>
            <div style={{ height: 5, borderRadius: "var(--radius-control)", background: C.lineSoft, overflow: "hidden" }}>
              <div
                className="nx-progress-fill"
                style={{
                  height: "100%",
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${C.green}, ${C.greenDark})`,
                  borderRadius: "var(--radius-control)",
                }}
              />
            </div>
          </div>

          <div style={{ borderTop: `1px solid ${C.lineSoft}`, margin: "12px 14px 10px", paddingTop: 10, paddingLeft: 2 }}>
            <div style={{ fontSize: 12, color: C.faint, fontWeight: 500 }}>Saved automatically</div>
            <button
              type="button"
              onClick={startOver}
              style={{
                marginTop: 8,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "transparent",
                border: `1px solid ${C.line}`,
                borderRadius: "var(--radius-control)",
                padding: "6px 12px",
                fontSize: 12,
                fontWeight: 600,
                color: C.muted,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              <ArrowCounterClockwise size={12} weight="bold" />
              Start over
            </button>
          </div>
        </aside>

        {/* Step content — remounts per step so the settle animation replays */}
        <div
          key={step}
          className="nx-step"
          style={{
            flex: 1,
            minWidth: 0,
            width: "100%",
            background: C.card,
            border: `1px solid ${C.lineSoft}`,
            borderRadius: "var(--radius-card)",
            padding: "22px 24px 20px",
            boxShadow: "0 12px 30px rgba(30,35,20,0.05)",
            minHeight: 380,
          }}
        >
          <p style={{ fontSize: 13, color: C.faint, margin: "0 0 16px", lineHeight: 1.5 }}>{STEP_HINTS[step]}</p>

          {/* Toolbar: Back | New … (as in the reference) */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={back}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: C.red,
                border: "none",
                borderRadius: "var(--radius-control)",
                padding: "9px 14px",
                color: "#fff",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              <CaretLeft size={13} weight="bold" />
              Back
            </button>
            <span aria-hidden style={{ width: 1, height: 30, background: C.line }} />
            <AddRowButton label={ROW_LABEL[kind]} onClick={() => addRow(kind)} />
          </div>

          {/* What's still missing for this step */}
          {stepIssues.length > 0 && (
            <ul
              role="alert"
              style={{ listStyle: "none", margin: "0 0 14px", padding: 0, display: "flex", flexDirection: "column", gap: 5 }}
            >
              {stepIssues.map((msg) => (
                <li key={msg} style={{ display: "flex", alignItems: "flex-start", gap: 7, fontSize: 13, color: C.red, lineHeight: 1.45 }}>
                  <WarningCircle size={15} weight="fill" style={{ marginTop: 2, flexShrink: 0 }} />
                  {msg}
                </li>
              ))}
            </ul>
          )}

          {step === 0 && <StepSession {...stepProps} setCurrentTerm={setCurrentTerm} setSession={setSession} />}
          {step === 1 && <StepClasses {...stepProps} />}
          {step === 2 && <StepSubjects {...stepProps} />}
          {step === 3 && <StepTestTypes {...stepProps} />}
          {step === 4 && <StepGrading {...stepProps} />}
          {step === 5 && <StepFees {...stepProps} />}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 24,
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: 12.5, color: C.faint }}>{totalRows} items configured so far</span>
            {stepValid ? (
              <PrimaryButton onClick={next}>
                {isLast ? "Finish setup" : "Save and Continue"}
                <CaretRight size={14} weight="bold" />
              </PrimaryButton>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled
                title="Fix the items above to continue"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  background: C.lineSoft,
                  border: "none",
                  borderRadius: "var(--radius-control)",
                  padding: "12px 22px",
                  color: C.faint,
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: "not-allowed",
                  fontFamily: "inherit",
                }}
              >
                {isLast ? "Finish setup" : "Save and Continue"}
                <CaretRight size={14} weight="bold" />
              </button>
            )}
          </div>
        </div>
      </div>

      <p style={{ textAlign: "center", fontSize: 12.5, color: C.faint, margin: "18px 0 40px" }}>
        Everything saves as you type — you can leave and resume anytime.
      </p>
    </AdminShell>
  );
}

function StatBox({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ background: C.paper, borderRadius: "var(--radius-control)", padding: "12px 10px" }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: C.green }}>{value}</div>
      <div style={{ fontSize: 12, color: C.muted, fontWeight: 500 }}>{label}</div>
    </div>
  );
}

function CheckDot({ done, active }: { done: boolean; active: boolean }) {
  return (
    <span
      style={{
        width: 17,
        height: 17,
        borderRadius: "50%",
        flexShrink: 0,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: done ? C.greenWash : "transparent",
        border: active ? `1.5px solid ${C.ink}` : `1px solid ${done ? C.greenWash : C.line}`,
      }}
    >
      {done && <Check size={10} weight="bold" color={C.green} />}
    </span>
  );
}

// ── ADMIN CONSOLE SHELL ───────────────────────────────────────────────────────
// School header, session/term pill, billing chip, "Logged In As" block with
// LOG OUT, and the console nav (behind a hamburger on phones).

type ShellUser = { name: string; role: string };

function AdminShell({
  user,
  session,
  term,
  children,
}: {
  user: ShellUser;
  session: string;
  term: string;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  const logout = () => {
    clearCurrentUser();
    navigate("/login");
  };
  const nav = ["Dashboard", "Students", "Staff", "Finance", "Messaging", "Settings"];
  const activeNav = "Settings"; // setup lives under Settings

  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.paper,
        fontFamily: FONT,
        color: C.ink,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        className="admin-topbar"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: C.card,
          borderBottom: `1px solid ${C.lineSoft}`,
          padding: "10px 26px 0",
        }}
      >
        {/* Row 1 — current term pill + billing chip */}
        <div className="admin-hide-sm" style={{ display: "flex", alignItems: "center", gap: 12, padding: "2px 0 8px", flexWrap: "wrap" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: C.paper,
              border: `1px solid ${C.lineSoft}`,
              borderRadius: "var(--radius-control)",
              padding: "6px 14px",
              fontSize: 12.5,
              fontWeight: 600,
              color: C.muted,
            }}
          >
            <CalendarDots size={13} color={C.greenDark} />
            Current: {session || "—"} ({term})
          </span>
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 7 }}>
            <button
              type="button"
              aria-label="Notifications"
              style={{ position: "relative", border: `1px solid ${C.lineSoft}`, background: C.white, width: 30, height: 30, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
            >
              <Bell size={14} color={C.ink} />
              <span style={{ position: "absolute", top: 7, right: 8, width: 6, height: 6, borderRadius: "50%", background: C.red }} />
            </button>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: C.white,
                border: `1px solid ${C.lineSoft}`,
                borderRadius: "var(--radius-control)",
                padding: "6px 14px",
                fontSize: 12.5,
              }}
            >
              <span style={{ color: C.muted }}>Billing Plan:</span>
              <b style={{ color: C.amber, fontWeight: 700 }}>Trial</b>
            </span>
          </span>
        </div>

        {/* Row 2 — school header + logged-in-as + log out (hamburger on phones) */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "2px 0 6px", flexWrap: "wrap" }}>
          <a href="/home" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 10 }}>
            <NoviinMark size={30} />
            <span style={{ fontFamily: SERIF, fontSize: 21, fontWeight: 600, letterSpacing: "-0.4px", color: C.ink }}>
              {user.name.replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.)\s*/i, "")}
            </span>
          </a>

          <div className="admin-hide-sm" style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ textAlign: "right", lineHeight: 1.35 }}>
              <div style={{ fontSize: 13, color: C.muted }}>
                Hi, <span style={{ color: C.greenDark, fontWeight: 600 }}>{user.name}</span>
              </div>
              <div style={{ fontSize: 12.5, color: C.muted }}>
                Logged In As: <span style={{ color: C.greenDark, fontWeight: 600 }}>{user.role}</span>
              </div>
            </div>
            <LogoutButton onClick={logout} />
          </div>

          <button
            type="button"
            className="admin-burger"
            aria-label="Menu"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((o) => !o)}
            style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", padding: 6, color: C.ink }}
          >
            {navOpen ? <X size={24} /> : <List size={24} />}
          </button>
        </div>

        {/* Row 3 — console nav */}
        <nav className={`admin-nav${navOpen ? " open" : ""}`} style={{ display: "flex", gap: 26 }}>
          {nav.map((item) => {
            const active = item === activeNav;
            return (
              <span
                key={item}
                style={{
                  fontSize: 13,
                  fontWeight: active ? 700 : 600,
                  color: active ? C.greenDark : C.muted,
                  borderBottom: active ? `3px solid ${C.green}` : "3px solid transparent",
                  paddingBottom: 10,
                  whiteSpace: "nowrap",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  cursor: "default",
                }}
              >
                {item}
                {item === "Settings" && <CaretDown size={13} weight="bold" />}
              </span>
            );
          })}
          <span className="admin-burger-only" style={{ paddingBottom: 12 }}>
            <LogoutButton onClick={logout} />
          </span>
        </nav>
      </header>

      <div style={{ flex: 1, minWidth: 0, width: "100%", maxWidth: 1060, margin: "0 auto", padding: "22px 26px 0", boxSizing: "border-box" }}>
        {children}
      </div>

      <style>{`
        .admin-burger, .admin-burger-only, .aside-toggle { display: none; }
        .admin-nav { overflow-x: auto; }

        @media (max-width: 760px) {
          .admin-topbar { padding: 8px 16px 0 !important; }
          .admin-hide-sm { display: none !important; }
          .admin-burger { display: inline-flex; }
          .admin-burger-only { display: inline-block; }
          .admin-nav { display: none !important; flex-direction: column; gap: 14px !important; padding: 8px 0 12px; }
          .admin-nav.open { display: flex !important; }

          .admin-console { flex-direction: column !important; }
          .admin-aside { width: 100% !important; position: static !important; box-sizing: border-box; }
          .aside-toggle { display: flex; }
          .aside-items { display: none; }
          .aside-items.open { display: block; }

          /* tables → stacked cards */
          .rt-wrap { overflow: visible !important; }
          .rt { min-width: 0 !important; }
          .rt thead { display: none; }
          .rt, .rt tbody, .rt tr, .rt td { display: block; width: 100%; box-sizing: border-box; }
          .rt tr { border: 1px solid ${C.lineSoft}; border-radius: 12px; padding: 6px 8px; margin-bottom: 10px; }
          .rt td { padding: 5px 0 !important; }
          .rt td[data-label]::before {
            content: attr(data-label);
            display: block;
            font-size: 11px; font-weight: 700; letter-spacing: 1px;
            text-transform: uppercase; color: ${C.faint}; margin-bottom: 4px;
          }
          .rt input { width: 100% !important; box-sizing: border-box; }
          .rt .row-actions { justify-content: flex-start !important; }
        }
      `}</style>
    </div>
  );
}

function LogoutButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        background: C.white,
        border: `1px solid ${C.line}`,
        borderRadius: "var(--radius-control)",
        padding: "8px 14px",
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: "0.6px",
        color: C.ink,
        cursor: "pointer",
        fontFamily: "inherit",
      }}
    >
      LOG OUT
    </button>
  );
}

// ── STEP BODIES ───────────────────────────────────────────────────────────────
// Each step is an editable table: inline inputs with add/remove row controls.

function RowTable({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="rt-wrap" style={{ overflowX: "auto" }}>
      <table className="rt" style={{ width: "100%", borderCollapse: "collapse", minWidth: 420 }}>
        <thead>
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                style={{
                  textAlign: "left",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  color: C.faint,
                  padding: "6px 8px",
                  borderBottom: `1px solid ${C.lineSoft}`,
                }}
              >
                {h}
              </th>
            ))}
            <th style={{ width: 52 }} />
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function EmptyRow({ cols, text }: { cols: number; text: string }) {
  return (
    <tr>
      <td colSpan={cols + 1} style={{ padding: "18px 8px", fontSize: 13.5, color: C.faint }}>
        {text}
      </td>
    </tr>
  );
}

function Cell({
  value,
  onChange,
  placeholder,
  type = "text",
  width,
  label,
  autoFocus,
  invalid,
}: {
  value: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  width?: number;
  label: string;
  autoFocus?: boolean;
  invalid?: boolean;
}) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      aria-label={label}
      aria-invalid={invalid || undefined}
      autoFocus={autoFocus}
      inputMode={type === "number" ? "numeric" : undefined}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: width ?? "100%",
        boxSizing: "border-box",
        border: `1px solid ${invalid ? C.red : C.line}`,
        borderRadius: "var(--radius-control)",
        background: C.white,
        padding: "9px 10px",
        fontSize: 13.5,
        fontWeight: 500,
        color: C.ink,
        fontFamily: "inherit",
        outline: "none",
      }}
    />
  );
}

function RowActions({ onRemove }: { onRemove: () => void }) {
  return (
    <td style={{ padding: "7px 8px" }}>
      <div className="row-actions" style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
        <button
          type="button"
          aria-label="Remove row"
          onClick={onRemove}
          style={{
            width: 30,
            height: 30,
            borderRadius: "var(--radius-control)",
            border: `1px solid ${C.line}`,
            background: C.white,
            color: C.red,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <X size={13} weight="bold" />
        </button>
      </div>
    </td>
  );
}

function Td({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <td data-label={label} style={{ padding: "7px 8px" }}>
      {children}
    </td>
  );
}

type StepProps = {
  data: Onboarding;
  patch: (kind: RowKind, id: string, key: string, value: string | number | boolean) => void;
  removeRow: (kind: RowKind, id: string) => void;
  addRow: (kind: RowKind) => void;
  lastAdded: string | null;
};

function StepSession({
  data,
  patch,
  removeRow,
  lastAdded,
  setCurrentTerm,
  setSession,
}: StepProps & {
  setCurrentTerm: (id: string) => void;
  setSession: (session: string) => void;
}) {
  const sessionOk = /^(\d{4})\/(\d{4})$/.test(data.session.trim());
  return (
    <>
      <div style={{ maxWidth: 260, marginBottom: 16 }}>
        <label style={{ display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: C.faint, marginBottom: 6 }}>
          Academic session
        </label>
        <input
          value={data.session}
          placeholder="2026/2027"
          aria-label="Academic session"
          aria-invalid={!sessionOk || undefined}
          onChange={(e) => setSession(e.target.value)}
          style={{
            width: "100%",
            boxSizing: "border-box",
            border: `1px solid ${sessionOk ? C.line : C.red}`,
            borderRadius: "var(--radius-control)",
            background: C.white,
            padding: "10px 12px",
            fontSize: 14,
            fontWeight: 600,
            color: C.ink,
            fontFamily: "inherit",
            outline: "none",
          }}
        />
      </div>
      <RowTable headers={["Name", "Description", "Start date", "End date", "Current term"]}>
        {data.terms.length === 0 && <EmptyRow cols={5} text="No terms created!" />}
        {data.terms.map((t) => {
          const badDates = !!t.start && !!t.end && t.end <= t.start;
          return (
            <tr key={t.id}>
              <Td label="Name">
                <Cell label="Term name" value={t.name} placeholder="First term" autoFocus={t.id === lastAdded} onChange={(v) => patch("terms", t.id, "name", v)} />
              </Td>
              <Td label="Description">
                <Cell label="Term description" value={t.description} placeholder="Optional" onChange={(v) => patch("terms", t.id, "description", v)} />
              </Td>
              <Td label="Start date">
                <Cell label="Start date" type="date" value={t.start} onChange={(v) => patch("terms", t.id, "start", v)} />
              </Td>
              <Td label="End date">
                <Cell label="End date" invalid={badDates} value={t.end} onChange={(v) => patch("terms", t.id, "end", v)} />
              </Td>
              <Td label="Current term">
                <button
                  type="button"
                  onClick={() => setCurrentTerm(t.id)}
                  aria-pressed={t.current}
                  style={{
                    background: t.current ? C.greenWash : "transparent",
                    border: `1px solid ${t.current ? C.greenWash : C.line}`,
                    borderRadius: "var(--radius-control)",
                    padding: "5px 12px",
                    fontSize: 12,
                    fontWeight: 600,
                    color: t.current ? C.green : C.faint,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t.current ? "Current" : "Set current"}
                </button>
              </Td>
              <RowActions onRemove={() => removeRow("terms", t.id)} />
            </tr>
          );
        })}
      </RowTable>
    </>
  );
}

function StepClasses({ data, patch, removeRow, lastAdded }: StepProps) {
  return (
    <RowTable headers={["Class", "Level", "Arms"]}>
      {data.classes.length === 0 && <EmptyRow cols={3} text="No classes created!" />}
      {data.classes.map((c) => (
        <tr key={c.id}>
          <Td label="Class">
            <Cell label="Class name" value={c.name} placeholder="JSS 1" autoFocus={c.id === lastAdded} onChange={(v) => patch("classes", c.id, "name", v)} />
          </Td>
          <Td label="Level">
            <Cell label="Level" value={c.level} placeholder="Junior secondary" onChange={(v) => patch("classes", c.id, "level", v)} />
          </Td>
          <Td label="Arms">
            <Cell label="Arms" value={c.arms} placeholder="A, B" onChange={(v) => patch("classes", c.id, "arms", v)} />
          </Td>
          <RowActions onRemove={() => removeRow("classes", c.id)} />
        </tr>
      ))}
    </RowTable>
  );
}

function StepSubjects({ data, patch, removeRow, lastAdded }: StepProps) {
  const codes = data.subjects.map((s) => s.code.trim());
  return (
    <RowTable headers={["Subject", "Code"]}>
      {data.subjects.length === 0 && <EmptyRow cols={2} text="No subjects created!" />}
      {data.subjects.map((s) => {
        const dup = !!s.code.trim() && codes.filter((c) => c === s.code.trim()).length > 1;
        return (
          <tr key={s.id}>
            <Td label="Subject">
              <Cell label="Subject name" value={s.name} placeholder="Mathematics" autoFocus={s.id === lastAdded} onChange={(v) => patch("subjects", s.id, "name", v)} />
            </Td>
            <Td label="Code">
              <Cell label="Subject code" value={s.code} placeholder="MTH" width={110} invalid={dup} onChange={(v) => patch("subjects", s.id, "code", v.toUpperCase())} />
            </Td>
            <RowActions onRemove={() => removeRow("subjects", s.id)} />
          </tr>
        );
      })}
    </RowTable>
  );
}

function StepTestTypes({ data, patch, removeRow, lastAdded }: StepProps) {
  const total = data.testTypes.reduce((sum, t) => sum + (Number(t.maxScore) || 0), 0);
  return (
    <RowTable headers={["Type", "Max score"]}>
      {data.testTypes.length === 0 && <EmptyRow cols={2} text="No test types created!" />}
      {data.testTypes.map((t) => (
        <tr key={t.id}>
          <Td label="Type">
            <Cell label="Test type name" value={t.name} placeholder="1st CA" autoFocus={t.id === lastAdded} onChange={(v) => patch("testTypes", t.id, "name", v)} />
          </Td>
          <Td label="Max score">
            <Cell label="Max score" type="number" value={t.maxScore} width={110} onChange={(v) => patch("testTypes", t.id, "maxScore", Number(v) || 0)} />
          </Td>
          <RowActions onRemove={() => removeRow("testTypes", t.id)} />
        </tr>
      ))}
      <tr>
        <td style={{ padding: "9px 8px", fontSize: 13, fontWeight: 700, color: C.muted }}>Total</td>
        <td style={{ padding: "9px 8px", fontSize: 13, fontWeight: 700, color: total === 100 ? C.green : C.amber }}>
          {total} {total === 100 ? "✓" : "(should be 100)"}
        </td>
        <td />
      </tr>
    </RowTable>
  );
}

function StepGrading({ data, patch, removeRow, lastAdded }: StepProps) {
  return (
    <RowTable headers={["Grade", "Min %", "Max %", "Remark"]}>
      {data.grading.length === 0 && <EmptyRow cols={4} text="No grade bands created!" />}
      {data.grading.map((g) => (
        <tr key={g.id}>
          <Td label="Grade">
            <Cell label="Grade" value={g.grade} placeholder="A" width={80} autoFocus={g.id === lastAdded} onChange={(v) => patch("grading", g.id, "grade", v.toUpperCase())} />
          </Td>
          <Td label="Min %">
            <Cell label="Minimum percent" type="number" invalid={g.min > g.max} value={g.min} width={100} onChange={(v) => patch("grading", g.id, "min", Number(v) || 0)} />
          </Td>
          <Td label="Max %">
            <Cell label="Maximum percent" type="number" invalid={g.min > g.max} value={g.max} width={100} onChange={(v) => patch("grading", g.id, "max", Number(v) || 0)} />
          </Td>
          <Td label="Remark">
            <Cell label="Remark" value={g.remark} placeholder="Excellent" onChange={(v) => patch("grading", g.id, "remark", v)} />
          </Td>
          <RowActions onRemove={() => removeRow("grading", g.id)} />
        </tr>
      ))}
    </RowTable>
  );
}

function StepFees({ data, patch, removeRow, lastAdded }: StepProps) {
  return (
    <RowTable headers={["Title", "Amount (₦)", "Applies to"]}>
      {data.fees.length === 0 && <EmptyRow cols={3} text="No fees created!" />}
      {data.fees.map((f) => (
        <tr key={f.id}>
          <Td label="Title">
            <Cell label="Fee title" value={f.title} placeholder="Tuition" autoFocus={f.id === lastAdded} onChange={(v) => patch("fees", f.id, "title", v)} />
          </Td>
          <Td label="Amount (₦)">
            <Cell label="Amount in naira" type="number" value={f.amount} width={130} onChange={(v) => patch("fees", f.id, "amount", Number(v) || 0)} />
          </Td>
          <Td label="Applies to">
            <Cell label="Applies to" value={f.appliesTo} placeholder="All classes" onChange={(v) => patch("fees", f.id, "appliesTo", v)} />
          </Td>
          <RowActions onRemove={() => removeRow("fees", f.id)} />
        </tr>
      ))}
    </RowTable>
  );
}

function AddRowButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="ui-btn ui-btn--primary ui-btn--sm"
    >
      <Plus size={13} weight="bold" />
      {label}
    </button>
  );
}
