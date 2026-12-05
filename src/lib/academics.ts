// ── ACADEMICS DATA LAYER ──────────────────────────────────────────────────────
// The Supabase side of the portals: real classes, subjects, students, teachers,
// quizzes and attempts, plus the RPCs that create student/teacher accounts.
// Every privileged write goes through supabase/migrations/0006_portal_accounts.sql
// so no service-role key is ever needed in the browser.

import { supabase, supabaseReady } from "@/lib/supabase";

export const academicsReady = supabaseReady;

// ── TYPES ────────────────────────────────────────────────────────────────────

export type SchoolClass = { id: string; name: string; arm: string | null };
export type SchoolSubject = { id: string; name: string; code: string | null };

export type StudentAccount = {
  id: string;
  userId: string | null;
  regNo: string;
  fullName: string;
  classId: string | null;
  className: string;
  gender: string;
  dateOfBirth: string | null;
  email: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  status: string;
  createdAt: string;
};

export type TeacherAccount = {
  id: string;
  userId: string | null;
  staffNo: string;
  fullName: string;
  role: string;
  email: string;
  phone: string;
  subjects: string[];
  classes: string[];
  status: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: string;
  marks: number;
  position: number;
  imageUrl: string | null;
};

export type QuizRecord = {
  id: string;
  title: string;
  classId: string | null;
  className: string;
  subjectId: string | null;
  subjectName: string;
  durationMinutes: number | null;
  status: "upcoming" | "active" | "closed";
  createdAt: string;
  questions: QuizQuestion[];
  attempts: number;
  /** Per-student score roll-up, filled for admins and teachers. */
  scores: { studentId: string; score: number; maxScore: number }[];
};

export type AttemptRecord = {
  id: string;
  quizId: string;
  score: number;
  maxScore: number;
  submittedAt: string | null;
};

export type Workspace = {
  schoolId: string;
  schoolName: string;
  classes: SchoolClass[];
  subjects: SchoolSubject[];
  students: StudentAccount[];
  teachers: TeacherAccount[];
  quizzes: QuizRecord[];
};

export type Credentials = {
  login: string;
  email: string;
  password: string;
  studentId?: string;
  teacherId?: string;
  userId: string;
  inviteSent?: boolean;
  inviteError?: string;
};

// ── HELPERS ──────────────────────────────────────────────────────────────────

const str = (value: unknown) => (typeof value === "string" ? value : "");

const unique = <T,>(values: T[]) => [...new Set(values)];

function fail(error: { message?: string } | null | undefined): never {
  throw new Error(error?.message || "Something went wrong.");
}

/** Turn the RPC's machine codes into a sentence an admin can act on. */
export function provisionMessage(message: string): string {
  if (message.includes("reg_no_taken")) return "That registration number is already on the register.";
  if (message.includes("email_taken")) return "An account already exists for that email address.";
  if (message.includes("email_invalid")) return "Enter a valid email address for the teacher.";
  if (message.includes("weak_password")) return "Use a password of at least 8 characters.";
  if (message.includes("name_required")) return "Enter a full name.";
  if (message.includes("reg_no_required")) return "Enter a registration number.";
  if (message.includes("not_school_admin")) return "Only a school admin can do this — log in as the school owner.";
  if (message.includes("not_in_school")) return "That account does not belong to your school.";
  if (message.includes("permission denied")) return "Your account is not allowed to do this.";
  if (message.includes("does not exist") && message.includes("function")) {
    return "The database is missing its portal functions — run supabase/migrations/0006_portal_accounts.sql.";
  }
  return message;
}

/** School the signed-in admin owns, or the school a portal user belongs to. */
export async function mySchoolId(): Promise<string | null> {
  if (!supabaseReady) return null;

  const { data: owned } = await supabase
    .from("schools")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (owned?.id) return owned.id as string;

  const { data } = await supabase.rpc("my_school");
  return typeof data === "string" ? data : null;
}

async function fetchClasses(schoolId: string): Promise<SchoolClass[]> {
  const { data, error } = await supabase
    .from("classes")
    .select("id, name, arm")
    .eq("school_id", schoolId)
    .order("name", { ascending: true });
  if (error) fail(error);
  return (data ?? []).map((row) => ({
    id: row.id as string,
    name: str(row.name),
    arm: (row.arm as string | null) ?? null,
  }));
}

async function fetchSubjects(schoolId: string): Promise<SchoolSubject[]> {
  const { data, error } = await supabase
    .from("subjects")
    .select("id, name, code")
    .eq("school_id", schoolId)
    .order("name", { ascending: true });
  if (error) fail(error);
  return (data ?? []).map((row) => ({
    id: row.id as string,
    name: str(row.name),
    code: (row.code as string | null) ?? null,
  }));
}

async function fetchStudents(schoolId: string): Promise<StudentAccount[]> {
  const [students, classes] = await Promise.all([
    supabase
      .from("students")
      .select(
        "id, user_id, reg_no, full_name, class_id, gender, date_of_birth, email, phone, guardian_name, guardian_phone, status, created_at",
      )
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false }),
    fetchClasses(schoolId),
  ]);
  if (students.error) fail(students.error);
  const classById = new Map(classes.map((row) => [row.id, row]));

  return (students.data ?? []).map((row) => {
    const klass = classById.get(str(row.class_id));
    return {
      id: row.id as string,
      userId: (row.user_id as string | null) ?? null,
      regNo: str(row.reg_no),
      fullName: str(row.full_name),
      classId: (row.class_id as string | null) ?? null,
      className: klass ? `${klass.name}${klass.arm ? ` ${klass.arm}` : ""}` : "Unassigned",
      gender: str(row.gender),
      dateOfBirth: (row.date_of_birth as string | null) ?? null,
      email: str(row.email),
      phone: str(row.phone),
      guardianName: str(row.guardian_name),
      guardianPhone: str(row.guardian_phone),
      status: str(row.status) || "active",
      createdAt: str(row.created_at),
    };
  });
}

async function fetchTeachers(schoolId: string): Promise<TeacherAccount[]> {
  const { data, error } = await supabase
    .from("teachers")
    .select("id, user_id, staff_no, full_name, role, email, phone, subjects, classes, status")
    .eq("school_id", schoolId)
    .order("full_name", { ascending: true });
  if (error) fail(error);
  return (data ?? []).map((row) => ({
    id: row.id as string,
    userId: (row.user_id as string | null) ?? null,
    staffNo: str(row.staff_no),
    fullName: str(row.full_name),
    role: str(row.role) || "Subject teacher",
    email: str(row.email),
    phone: str(row.phone),
    subjects: Array.isArray(row.subjects) ? (row.subjects as string[]) : [],
    classes: Array.isArray(row.classes) ? (row.classes as string[]) : [],
    status: str(row.status) || "active",
  }));
}

async function fetchQuizzes(
  schoolId: string,
  classes: SchoolClass[],
  subjects: SchoolSubject[],
): Promise<QuizRecord[]> {
  const { data, error } = await supabase
    .from("quizzes")
    .select("id, title, class_id, subject_id, duration_minutes, status, created_at")
    .eq("school_id", schoolId)
    .order("created_at", { ascending: false });
  if (error) fail(error);

  const quizIds = (data ?? []).map((row) => row.id as string);
  if (!quizIds.length) return [];

  const [questions, attempts] = await Promise.all([
    supabase
      .from("quiz_questions")
      .select("id, quiz_id, question, options, answer, marks, position, image_url")
      .in("quiz_id", quizIds)
      .order("position", { ascending: true }),
    supabase
      .from("quiz_attempts")
      .select("quiz_id, student_id, score, max_score")
      .in("quiz_id", quizIds),
  ]);
  if (questions.error) fail(questions.error);

  const classById = new Map(classes.map((row) => [row.id, row]));
  const subjectById = new Map(subjects.map((row) => [row.id, row]));

  return (data ?? []).map((row) => {
    const id = row.id as string;
    const klass = classById.get(str(row.class_id));
    const subject = subjectById.get(str(row.subject_id));
    return {
      id,
      title: str(row.title),
      classId: (row.class_id as string | null) ?? null,
      className: klass ? `${klass.name}${klass.arm ? ` ${klass.arm}` : ""}` : "All classes",
      subjectId: (row.subject_id as string | null) ?? null,
      subjectName: subject?.name ?? "General",
      durationMinutes: (row.duration_minutes as number | null) ?? null,
      status: (str(row.status) || "upcoming") as QuizRecord["status"],
      createdAt: str(row.created_at),
      questions: (questions.data ?? [])
        .filter((question) => question.quiz_id === id)
        .map((question) => ({
          id: question.id as string,
          question: str(question.question),
          options: Array.isArray(question.options) ? (question.options as string[]) : [],
          answer: str(question.answer),
          marks: Number(question.marks) || 1,
          position: Number(question.position) || 0,
          imageUrl: (question.image_url as string | null) ?? null,
        })),
      attempts: (attempts.data ?? []).filter((attempt) => attempt.quiz_id === id).length,
      scores: (attempts.data ?? [])
        .filter((attempt) => attempt.quiz_id === id)
        .map((attempt) => ({
          studentId: str(attempt.student_id),
          score: Number(attempt.score) || 0,
          maxScore: Number(attempt.max_score) || 0,
        })),
    };
  });
}

// ── WORKSPACE (admin + teacher) ──────────────────────────────────────────────

export async function loadWorkspace(): Promise<Workspace | null> {
  if (!supabaseReady) return null;
  const schoolId = await mySchoolId();
  if (!schoolId) return null;

  const { data: school } = await supabase
    .from("schools")
    .select("id, name")
    .eq("id", schoolId)
    .maybeSingle();

  const classes = await fetchClasses(schoolId);
  const subjects = await fetchSubjects(schoolId);
  const [students, teachers, quizzes] = await Promise.all([
    fetchStudents(schoolId),
    fetchTeachers(schoolId),
    fetchQuizzes(schoolId, classes, subjects),
  ]);

  return {
    schoolId,
    schoolName: str(school?.name),
    classes,
    subjects,
    students,
    teachers,
    quizzes,
  };
}

/** Build classes/subjects from the school's saved setup JSON (server-side). */
export async function seedStructureFromSetup(): Promise<void> {
  if (!supabaseReady) return;
  const { error } = await supabase.rpc("seed_structure_from_setup");
  if (error) throw new Error(provisionMessage(error.message));
}

/** Copy the setup wizard's class/subject names into real rows. */
export async function seedStructure(classes: string[], subjects: string[]): Promise<void> {
  if (!supabaseReady) throw new Error("Supabase is not configured.");
  const { error } = await supabase.rpc("seed_school_structure", {
    p_classes: unique(classes.filter(Boolean)),
    p_subjects: unique(subjects.filter(Boolean)),
  });
  if (error) throw new Error(provisionMessage(error.message));
}

// ── ACCOUNT PROVISIONING ─────────────────────────────────────────────────────

export function suggestPassword(schoolName: string): string {
  const base = (schoolName || "Noviin").replace(/[^a-zA-Z0-9]/g, "").slice(0, 8) || "Noviin";
  return `${base.charAt(0).toUpperCase()}${base.slice(1)}@${new Date().getFullYear()}`;
}

export function suggestRegNo(existing: string[], schoolName: string): string {
  const prefix = (schoolName || "NV")
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 3) || "NV";
  const year = new Date().getFullYear();
  let next = existing.length + 1;
  let candidate = `${prefix}/${year}/${String(next).padStart(4, "0")}`;
  const taken = new Set(existing.map((value) => value.toLowerCase()));
  while (taken.has(candidate.toLowerCase())) {
    next += 1;
    candidate = `${prefix}/${year}/${String(next).padStart(4, "0")}`;
  }
  return candidate;
}

export type NewStudent = {
  fullName: string;
  regNo: string;
  classId: string;
  gender: string;
  dateOfBirth: string;
  guardianName: string;
  guardianPhone: string;
  email: string;
  password: string;
};

export async function createStudent(input: NewStudent): Promise<Credentials> {
  if (!supabaseReady) throw new Error("Supabase is not configured — add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  const { data, error } = await supabase.rpc("create_student_account", {
    p_full_name: input.fullName.trim(),
    p_reg_no: input.regNo.trim(),
    p_class_id: input.classId || null,
    p_gender: input.gender || null,
    p_dob: input.dateOfBirth || null,
    p_guardian_name: input.guardianName.trim(),
    p_guardian_phone: input.guardianPhone.trim(),
    p_email: input.email.trim(),
    p_password: input.password,
  });
  if (error) throw new Error(provisionMessage(error.message));

  const result = (data ?? {}) as Record<string, unknown>;
  return {
    login: str(result.login) || input.regNo.trim(),
    email: str(result.email),
    password: str(result.password) || input.password,
    studentId: str(result.student_id),
    userId: str(result.user_id),
  };
}

export type NewTeacher = {
  fullName: string;
  email: string;
  role: string;
  subjects: string[];
  classes: string[];
  password: string;
  /** Optional profile photo as a data URL; stored once Supabase Storage is wired up. */
  photoUrl?: string;
};

export async function createTeacher(input: NewTeacher): Promise<Credentials> {
  if (!supabaseReady) throw new Error("Supabase is not configured — add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  const { data, error } = await supabase.rpc("create_teacher_account", {
    p_full_name: input.fullName.trim(),
    p_email: input.email.trim(),
    p_role: input.role,
    p_subjects: input.subjects,
    p_classes: input.classes,
    p_password: input.password,
  });
  if (error) throw new Error(provisionMessage(error.message));

  const result = (data ?? {}) as Record<string, unknown>;
  const email = str(result.email) || input.email.trim();

  // Ask Supabase to send the "choose your password" email. A missing SMTP setup
  // is reported back rather than swallowed, so the admin can hand over the
  // temporary password instead.
  let inviteSent = false;
  let inviteError: string | undefined;
  const invite = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/forgot-password`,
  });
  if (invite.error) inviteError = invite.error.message;
  else inviteSent = true;

  return {
    login: email,
    email,
    password: str(result.password) || input.password,
    teacherId: str(result.teacher_id),
    userId: str(result.user_id),
    inviteSent,
    inviteError,
  };
}

export async function resetPassword(userId: string, password: string): Promise<void> {
  if (!supabaseReady) throw new Error("Supabase is not configured.");
  const { error } = await supabase.rpc("reset_portal_password", {
    p_user_id: userId,
    p_password: password,
  });
  if (error) throw new Error(provisionMessage(error.message));
}

/** Map a registration number (or email) to the address the login form submits. */
export async function loginEmailFor(identifier: string): Promise<string | null> {
  if (!supabaseReady) return null;
  const { data, error } = await supabase.rpc("portal_login_email", {
    p_identifier: identifier.trim(),
  });
  if (error) return null;
  return typeof data === "string" && data ? data : null;
}

// ── QUIZZES ──────────────────────────────────────────────────────────────────

export type NewQuiz = {
  title: string;
  classId: string;
  subjectId: string;
  durationMinutes: number;
  status: "upcoming" | "active" | "closed";
  questions: {
    question: string;
    options: string[];
    answer: string;
    marks: number;
    imageUrl?: string | null;
  }[];
};

export async function createQuiz(input: NewQuiz): Promise<string> {
  if (!supabaseReady) throw new Error("Supabase is not configured.");
  const schoolId = await mySchoolId();
  if (!schoolId) throw new Error("No school found for this account.");

  const { data, error } = await supabase
    .from("quizzes")
    .insert({
      school_id: schoolId,
      class_id: input.classId || null,
      subject_id: input.subjectId || null,
      title: input.title.trim(),
      duration_minutes: input.durationMinutes || null,
      status: input.status,
      created_by: (await supabase.auth.getUser()).data.user?.id ?? null,
    })
    .select("id")
    .single();
  if (error) fail(error);

  const quizId = (data as { id: string }).id;

  if (input.questions.length) {
    const { error: questionError } = await supabase.from("quiz_questions").insert(
      input.questions.map((question, index) => ({
        quiz_id: quizId,
        question: question.question.trim(),
        options: question.options.map((option) => option.trim()),
        answer: question.answer,
        marks: question.marks || 1,
        position: index,
        image_url: question.imageUrl ?? null,
      })),
    );
    if (questionError) fail(questionError);
  }

  return quizId;
}

/** Rewrite an existing quiz and its questions (used to edit and publish a draft). */
export async function updateQuiz(id: string, input: NewQuiz): Promise<string> {
  if (!supabaseReady) throw new Error("Supabase is not configured.");

  const { error } = await supabase
    .from("quizzes")
    .update({
      class_id: input.classId || null,
      subject_id: input.subjectId || null,
      title: input.title.trim(),
      duration_minutes: input.durationMinutes || null,
      status: input.status,
    })
    .eq("id", id);
  if (error) fail(error);

  const { error: clearError } = await supabase.from("quiz_questions").delete().eq("quiz_id", id);
  if (clearError) fail(clearError);

  if (input.questions.length) {
    const { error: questionError } = await supabase.from("quiz_questions").insert(
      input.questions.map((question, index) => ({
        quiz_id: id,
        question: question.question.trim(),
        options: question.options.map((option) => option.trim()),
        answer: question.answer,
        marks: question.marks || 1,
        position: index,
        image_url: question.imageUrl ?? null,
      })),
    );
    if (questionError) fail(questionError);
  }

  return id;
}

export async function setQuizStatus(id: string, status: QuizRecord["status"]): Promise<void> {
  if (!supabaseReady) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("quizzes").update({ status }).eq("id", id);
  if (error) fail(error);
}

// ── STUDENT PORTAL ───────────────────────────────────────────────────────────

export type StudentWorkspace = {
  student: StudentAccount;
  quizzes: QuizRecord[];
  attempts: AttemptRecord[];
};

export async function loadStudentWorkspace(): Promise<StudentWorkspace | null> {
  if (!supabaseReady) return null;
  const { data: session } = await supabase.auth.getUser();
  if (!session.user) return null;

  const { data: row } = await supabase
    .from("students")
    .select(
      "id, user_id, school_id, reg_no, full_name, class_id, gender, date_of_birth, email, phone, guardian_name, guardian_phone, status, created_at",
    )
    .eq("user_id", session.user.id)
    .maybeSingle();
  if (!row) return null;

  const schoolId = str(row.school_id);
  const classes = await fetchClasses(schoolId);
  const subjects = await fetchSubjects(schoolId);
  const allQuizzes = await fetchQuizzes(schoolId, classes, subjects);
  const klass = classes.find((entry) => entry.id === str(row.class_id));
  const className = klass ? `${klass.name}${klass.arm ? ` ${klass.arm}` : ""}` : "Unassigned";

  const quizzes = allQuizzes.filter(
    (quiz) => quiz.status === "active" && (!quiz.classId || quiz.classId === str(row.class_id)),
  );

  const { data: attempts } = await supabase
    .from("quiz_attempts")
    .select("id, quiz_id, score, max_score, submitted_at")
    .eq("student_id", row.id as string);

  return {
    student: {
      id: row.id as string,
      userId: (row.user_id as string | null) ?? null,
      regNo: str(row.reg_no),
      fullName: str(row.full_name),
      classId: (row.class_id as string | null) ?? null,
      className,
      gender: str(row.gender),
      dateOfBirth: (row.date_of_birth as string | null) ?? null,
      email: str(row.email),
      phone: str(row.phone),
      guardianName: str(row.guardian_name),
      guardianPhone: str(row.guardian_phone),
      status: str(row.status) || "active",
      createdAt: str(row.created_at),
    },
    quizzes,
    attempts: (attempts ?? []).map((attempt) => ({
      id: attempt.id as string,
      quizId: str(attempt.quiz_id),
      score: Number(attempt.score) || 0,
      maxScore: Number(attempt.max_score) || 0,
      submittedAt: (attempt.submitted_at as string | null) ?? null,
    })),
  };
}

export type StudentQuiz = {
  id: string;
  title: string;
  subjectName?: string | null;
  durationMinutes: number | null;
  questions: {
    id: string;
    question: string;
    options: string[];
    marks: number;
    imageUrl: string | null;
    /** Only present when a quiz is opened for review; students never receive it. */
    answer?: string;
  }[];
};

/** Questions without the answer key — served by quiz_for_student(). */
export async function fetchStudentQuiz(quizId: string): Promise<StudentQuiz> {
  if (!supabaseReady) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase.rpc("quiz_for_student", { p_quiz_id: quizId });
  if (error) fail(error);
  const result = (data ?? {}) as Record<string, unknown>;
  if (!result.ok) throw new Error(str(result.error) || "Could not open that quiz.");

  const quiz = (result.quiz ?? {}) as Record<string, unknown>;
  const questions = Array.isArray(result.questions) ? result.questions : [];
  return {
    id: str(quiz.id),
    title: str(quiz.title),
    durationMinutes: (quiz.duration_minutes as number | null) ?? null,
    questions: questions.map((entry) => {
      const question = entry as Record<string, unknown>;
      return {
        id: str(question.id),
        question: str(question.question),
        options: Array.isArray(question.options) ? (question.options as string[]) : [],
        marks: Number(question.marks) || 1,
        imageUrl: (question.image_url as string | null) ?? null,
      };
    }),
  };
}

export async function submitQuizAttempt(
  quizId: string,
  answers: Record<string, string>,
): Promise<{ score: number; maxScore: number }> {
  if (!supabaseReady) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase.rpc("submit_quiz_attempt", {
    p_quiz_id: quizId,
    p_answers: answers,
  });
  if (error) fail(error);
  const result = (data ?? {}) as Record<string, unknown>;
  if (!result.ok) throw new Error(str(result.error) || "Could not submit your answers.");
  return { score: Number(result.score) || 0, maxScore: Number(result.max_score) || 0 };
}

// ── TEACHER PORTAL ───────────────────────────────────────────────────────────

export type TeacherWorkspace = {
  teacher: TeacherAccount;
  classes: SchoolClass[];
  subjects: SchoolSubject[];
  students: StudentAccount[];
  quizzes: QuizRecord[];
};

export async function loadTeacherWorkspace(): Promise<TeacherWorkspace | null> {
  if (!supabaseReady) return null;
  const { data: session } = await supabase.auth.getUser();
  if (!session.user) return null;

  const { data: row } = await supabase
    .from("teachers")
    .select("id, user_id, school_id, staff_no, full_name, role, email, phone, subjects, classes, status")
    .eq("user_id", session.user.id)
    .maybeSingle();
  if (!row) return null;

  const schoolId = str(row.school_id);
  const classes = await fetchClasses(schoolId);
  const subjects = await fetchSubjects(schoolId);
  const [students, quizzes] = await Promise.all([
    fetchStudents(schoolId),
    fetchQuizzes(schoolId, classes, subjects),
  ]);

  return {
    teacher: {
      id: row.id as string,
      userId: (row.user_id as string | null) ?? null,
      staffNo: str(row.staff_no),
      fullName: str(row.full_name),
      role: str(row.role) || "Subject teacher",
      email: str(row.email),
      phone: str(row.phone),
      subjects: Array.isArray(row.subjects) ? (row.subjects as string[]) : [],
      classes: Array.isArray(row.classes) ? (row.classes as string[]) : [],
      status: str(row.status) || "active",
    },
    classes,
    subjects,
    students,
    quizzes,
  };
}
