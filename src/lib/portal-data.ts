// ── PORTAL DATA ───────────────────────────────────────────────────────────────
// Teacher and student portals need a different cut of the school dataset than
// the admin console: named teachers with assignments, a student roster with
// guardian details, scheduled exams as individual records, and per-subject
// score breakdowns. Everything here derives from buildSchoolData(), so these
// screens always reflect the school that completed setup.
//
// Replace the generated rows with Supabase queries once the tables in
// supabase/migrations/0005_portal_academics.sql are populated — the shapes
// mirror the columns there.

import type { GradeBand } from "@/lib/onboarding-store";
import { buildSchoolData } from "@/lib/school-data";

export type PortalStudent = {
  id: string;
  regNo: string;
  name: string;
  klass: string;
  gender: "Male" | "Female";
  email: string;
  guardian: string;
  guardianPhone: string;
  avg: number;
  attendance: number;
  status: "active" | "idle" | "new";
};

export type PortalTeacher = {
  id: string;
  staffNo: string;
  name: string;
  role: string;
  klass: string;
  email: string;
  phone: string;
  subjects: string[];
  classes: string[];
  status: "present" | "late" | "absent";
};

export type PortalExam = {
  id: string;
  title: string;
  subject: string;
  klass: string;
  type: string;
  day: string;
  time: string;
  duration: string;
  students: number;
  /** scheduled = not started · active = open now · completed = closed */
  status: "scheduled" | "active" | "completed";
  body: "objective" | "theory" | "mixed";
};

export type ScoreBreakdown = {
  ca: number;
  objective: number;
  theory: number;
};

export type SubjectScore = ScoreBreakdown & {
  subject: string;
  total: number;
  grade: string;
  remark: string;
};

export const SCORE_MAX: ScoreBreakdown = { ca: 20, objective: 20, theory: 60 };

const clamp = (value: number, max: number) =>
  Math.max(0, Math.min(max, Math.round(Number.isFinite(value) ? value : 0)));

export function totalOf(breakdown: ScoreBreakdown) {
  return (
    clamp(breakdown.ca, SCORE_MAX.ca) +
    clamp(breakdown.objective, SCORE_MAX.objective) +
    clamp(breakdown.theory, SCORE_MAX.theory)
  );
}

// Highest grading band whose floor the score clears (bands arrive sorted by
// min descending from the school's setup).
export function gradeFor(score: number, grading: GradeBand[]) {
  const bands = [...grading].sort((a, b) => b.min - a.min);
  return bands.find((band) => score >= band.min) ?? bands[bands.length - 1];
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFrom(text: string) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const slug = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");

const firstLast = (name: string) => {
  const parts = name.split(/\s+/);
  return { first: parts[0] ?? "Student", last: parts[parts.length - 1] ?? "Noviin" };
};

export function buildPortalData(accountKey?: string) {
  const data = buildSchoolData(accountKey);
  const rnd = mulberry32(seedFrom(`${accountKey ?? "demo"}:portal`));

  const takenEmails = new Set<string>();

  const students: PortalStudent[] = data.students.map((student, index) => {
    const { first, last } = firstLast(student.name);
    const base = `${slug(first)}.${slug(last)}`;
    let local = base;
    let bump = 1;
    while (takenEmails.has(local)) {
      bump += 1;
      local = `${base}${bump}`;
    }
    takenEmails.add(local);
    return {
      id: student.id,
      regNo: `NV/2026/${String(1001 + index)}`,
      name: student.name,
      klass: student.klass,
      gender: index % 2 === 0 ? "Female" : "Male",
      email: `${local}@student.noviin.app`,
      guardian: `Mr. ${last}`,
      guardianPhone: `080${Math.floor(10000000 + rnd() * 89999999)}`,
      avg: student.avg,
      attendance: student.attendance,
      status: student.status,
    };
  });

  // One teacher per staff member; subjects are picked from the school's own
  // subject list so the assignment always looks real.
  const teachers: PortalTeacher[] = data.staff.map((member, index) => {
    const { first, last } = firstLast(member.name.replace(/^(Mrs?|Ms|Dr)\.\s*/, ""));
    const subjectCount = 1 + Math.round(rnd());
    const subjects = Array.from(
      { length: subjectCount },
      (_, offset) => data.subjects[(index + offset) % data.subjects.length],
    );
    return {
      id: member.id,
      staffNo: `NVT/${String(101 + index)}`,
      name: member.name,
      role: member.role,
      klass: member.klass,
      email: `${slug(first)}.${slug(last)}@noviin.app`,
      phone: `081${Math.floor(10000000 + rnd() * 89999999)}`,
      subjects: [...new Set(subjects)],
      classes: [...new Set([member.klass, data.classes[index % data.classes.length]])],
      status: member.status,
    };
  });

  const exams: PortalExam[] = data.upcoming.map((exam, index) => {
    const [subject, type] = exam.title.split(" · ");
    return {
      id: `EXM-${String(2001 + index)}`,
      title: exam.title,
      subject: subject ?? data.subjects[index % data.subjects.length],
      klass: exam.klass,
      type: type ?? "Exam",
      day: `${exam.day}, ${exam.mon}`,
      time: exam.time,
      duration: exam.duration,
      students: exam.students,
      status: index === 0 ? "active" : index < 3 ? "scheduled" : "completed",
      body: index % 3 === 0 ? "mixed" : index % 3 === 1 ? "objective" : "theory",
    };
  });

  return {
    session: data.session,
    currentTerm: data.currentTerm,
    classes: data.classes,
    subjects: data.subjects,
    grading: data.grading,
    students,
    teachers,
    exams,
    school: data,
  };
}

export type PortalData = ReturnType<typeof buildPortalData>;

// Resolve the logged-in teacher/student against the roster. Accounts that are
// not in the demo roster (a fresh email from the login screen) fall back to the
// first record so the portal still renders something useful.
export function teacherFor(email: string | undefined, teachers: PortalTeacher[]) {
  const needle = email?.trim().toLowerCase();
  return (
    teachers.find((teacher) => teacher.email.toLowerCase() === needle) ??
    teachers[0] ??
    null
  );
}

export function studentFor(email: string | undefined, students: PortalStudent[]) {
  const needle = email?.trim().toLowerCase();
  return (
    students.find((student) => student.email.toLowerCase() === needle) ??
    students[0] ??
    null
  );
}

// Per-student subject scores. Seeded by the student id so a student sees the
// same marks on every load and two students never share a sheet.
export function scoresForStudent(
  student: PortalStudent,
  subjects: string[],
  grading: GradeBand[],
): SubjectScore[] {
  return subjects.map((subject) => {
    const rnd = mulberry32(seedFrom(`${student.id}:${subject}`));
    const breakdown: ScoreBreakdown = {
      ca: Math.round(8 + rnd() * (SCORE_MAX.ca - 8)),
      objective: Math.round(6 + rnd() * (SCORE_MAX.objective - 6)),
      theory: Math.round(18 + rnd() * (SCORE_MAX.theory - 18)),
    };
    const total = totalOf(breakdown);
    const band = gradeFor(total, grading);
    return {
      subject,
      ...breakdown,
      total,
      grade: band?.grade ?? "F",
      remark: band?.remark ?? "Fail",
    };
  });
}

export function averageOfScores(scores: SubjectScore[]) {
  if (!scores.length) return 0;
  return Math.round(scores.reduce((sum, score) => sum + score.total, 0) / scores.length);
}

// ── Session performance per term ─────────────────────────────────────────────
// Three terms per session, drawn as columns on the portal dashboards. The
// current term holds the figure actually worked out from the marks; the other
// terms are seeded off the same average so the columns stay stable on reload
// and every account sees its own shape.
export function termPerformance(average: number, seed: string, currentTerm?: string) {
  const standard = ["First term", "Second term", "Third term"];
  const needle = (currentTerm ?? "").trim().toLowerCase();
  const match = standard.findIndex((term) => term.toLowerCase() === needle);
  const labels = match === -1 && needle ? [...standard.slice(0, 2), currentTerm!.trim()] : standard;
  const current = match === -1 ? labels.length - 1 : match;

  return labels.map((label, index) => {
    if (index === current) return { label, value: average };
    const rnd = mulberry32(seedFrom(`${seed}:${label}`));
    const drift = Math.round((rnd() - 0.35) * 14);
    return { label, value: Math.max(0, Math.min(100, average + drift)) };
  });
}

// Rank inside a class, 1 = highest term average.
export function classRank(student: PortalStudent, peers: PortalStudent[]) {
  const ordered = [...peers].sort((a, b) => b.avg - a.avg);
  return Math.max(1, ordered.findIndex((peer) => peer.id === student.id) + 1);
}
