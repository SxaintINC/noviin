// ── STUDENT PORTAL ────────────────────────────────────────────────────────────
// Everything a student sees on their own account, split into real routes: a
// dashboard with their performance analytics, the scratch-card protected result
// sheet, the quizzes they can sit (timed, paginated, flaggable), and the exam
// timetable. A new Activity tab logs quiz attempts and anti-cheat violations.

import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  DownloadSimple,
  Eye,
  Flag,
  LockKey,
  Play,
  Ticket,
  WarningCircle,
} from "@phosphor-icons/react";

import { C, PrimaryButton, SERIF, StatusPill, TextField } from "@/components/kit";
import { Panel } from "@/components/portal/Panel";
import { PortalShell } from "@/components/portal/PortalShell";
import { PortalTable } from "@/components/portal/PortalTable";
import { Stats } from "@/components/portal/Stats";
import { ColumnChart } from "@/components/portal/ColumnChart";
import { TrendChart } from "@/components/portal/TrendChart";
import {
  academicsReady,
  fetchStudentQuiz,
  loadStudentWorkspace,
  submitQuizAttempt,
  type StudentQuiz,
  type StudentWorkspace,
} from "@/lib/academics";
import { downloadCsv } from "@/lib/csv";
import { useAsyncData } from "@/lib/use-academics";
import {
  SCORE_MAX,
  averageOfScores,
  buildPortalData,
  classRank,
  scoresForStudent,
  studentFor,
  termPerformance,
} from "@/lib/portal-data";
import { verifyScratchCard } from "@/lib/portal-store";
import { currentUser } from "@/lib/session";

export type StudentSection =
  | "dashboard"
  | "results"
  | "quizzes"
  | "exams"
  | "activity";

const STUDENT_NAV = [
  { label: "Dashboard", to: "/student" },
  { label: "My results", to: "/student/results" },
  { label: "Quizzes", to: "/student/quizzes" },
  { label: "Timetable", to: "/student/exams" },
  { label: "Activity", to: "/student/activity" },
];

type Violation = {
  id: string;
  when: string;
  type: string;
  detail: string;
};

export function StudentFeature({ section = "dashboard" }: { section?: StudentSection }) {
  const navigate = useNavigate();
  const accountKey = currentUser()?.email?.toLowerCase() ?? "";
  const data = useMemo(() => buildPortalData(accountKey), [accountKey]);
  const student = studentFor(accountKey, data.students);

  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [puk, setPuk] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [cardNote, setCardNote] = useState<string | null>(null);

  // Real quizzes from Supabase (published ones for this student's class).
  const learning = useAsyncData<StudentWorkspace | null>(() => loadStudentWorkspace(), "student-quizzes");
  const [activeQuiz, setActiveQuiz] = useState<StudentQuiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [quizBusy, setQuizBusy] = useState<string | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizResult, setQuizResult] = useState<{
    score: number;
    maxScore: number;
    details: {
      question: string;
      userAnswer: string;
      correctAnswer: string | null;
      isCorrect: boolean | null;
    }[];
  } | null>(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Anti-cheat / activity monitoring ────────────────────────────────────────
  const [violations, setViolations] = useState<Violation[]>([]);
  const [tabActive, setTabActive] = useState(true);

  const onlineQuizzes = learning.data?.quizzes ?? [];
  const attemptFor = (quizId: string) =>
    learning.data?.attempts.find((attempt) => attempt.quizId === quizId);

  const startQuiz = async (quizId: string) => {
    setQuizError(null);
    setQuizResult(null);
    setAnswers({});
    setFlagged(new Set());
    setCurrentQuestion(0);
    setViolations([]);
    setTabActive(true);
    setQuizStarted(true);
    try {
      const quiz = await fetchStudentQuiz(quizId);
      setActiveQuiz(quiz);
      setTimeRemaining(quiz.durationMinutes ?? 0);
      startTimer();
    } catch (cause) {
      setQuizError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!activeQuiz?.durationMinutes) return;
    timerRef.current = setInterval(() => {
      setTimeRemaining((t) => {
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          timerRef.current = null;
          autoSubmit();
          return 0;
        }
        return t - 1;
      });
    }, 60000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const autoSubmit = async () => {
    if (!activeQuiz) return;
    setQuizBusy(activeQuiz.id);
    try {
      const result = await submitQuizAttempt(activeQuiz.id, answers);
      const details = buildReviewDetails(activeQuiz, answers);
      setQuizResult({
        score: result.score,
        maxScore: result.maxScore,
        details,
      });
      setActiveQuiz(null);
      setQuizStarted(false);
      stopTimer();
      learning.reload();
    } catch (cause) {
      setQuizError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setQuizBusy(null);
    }
  };

  const buildReviewDetails = (
    quiz: StudentQuiz,
    answers: Record<string, string>,
  ): {
    question: string;
    userAnswer: string;
    correctAnswer: string | null;
    isCorrect: boolean | null;
  }[] => {
    return quiz.questions.map((question) => {
      const userAnswer = answers[question.id] ?? "—";
      // The answer key is never sent to the browser, so the per-question review
      // can confirm the submitted answer but not grade it here.
      const key = question.answer ?? null;
      return {
        question: question.question,
        userAnswer,
        correctAnswer: key,
        isCorrect: key === null ? null : userAnswer === key,
      };
    });
  };

  const submitQuiz = async () => {
    if (!activeQuiz) return;
    setQuizBusy(activeQuiz.id);
    stopTimer();
    try {
      const result = await submitQuizAttempt(activeQuiz.id, answers);
      const details = buildReviewDetails(activeQuiz, answers);
      setQuizResult({
        score: result.score,
        maxScore: result.maxScore,
        details,
      });
      setActiveQuiz(null);
      setQuizStarted(false);
      learning.reload();
    } catch (cause) {
      setQuizError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setQuizBusy(null);
    }
  };

  const leaveQuiz = () => {
    stopTimer();
    setActiveQuiz(null);
    setQuizStarted(false);
    setAnswers({});
    setFlagged(new Set());
    setCurrentQuestion(0);
    setTimeRemaining(0);
    setViolations([]);
    setTabActive(true);
  };

  const toggleFlag = (questionId: string) => {
    setFlagged((previous) => {
      const next = new Set(previous);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  };

  const selectAnswer = (questionId: string, option: string) => {
    setAnswers((previous) => ({ ...previous, [questionId]: option }));
  };

  const nextQuestion = () => {
    if (!activeQuiz) return;
    setCurrentQuestion((i) => (i + 1 < activeQuiz.questions.length ? i + 1 : i));
  };
  const prevQuestion = () => {
    setCurrentQuestion((i) => (i > 0 ? i - 1 : 0));
  };

  const formatTime = (minutes: number) => {
    const m = Math.floor(minutes);
    const s = Math.round((minutes - m) * 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const submitCard = () => {
    if (!pin.trim() || !puk.trim()) {
      setError("Enter both the PIN and the PUK printed on your scratch card.");
      return;
    }
    const result = verifyScratchCard(accountKey, pin, puk);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(undefined);
    setUnlocked(true);
    setCardNote(
      `Card ${result.card.serial} validated — ${result.card.maxUses - result.card.used} use${
        result.card.maxUses - result.card.used === 1 ? "" : "s"
      } left.`,
    );
  };

  if (!student) {
    return (
      <PortalShell role="Student" nav={STUDENT_NAV}>
        <Panel title="No student record">
          <p style={{ margin: 0, fontSize: 13.5, color: C.muted }}>
            This account is not linked to a student yet. Ask the school office to add you to the register.
          </p>
        </Panel>
      </PortalShell>
    );
  }

  const subjectNames = data.subjects;
  const scores = student ? scoresForStudent(student, subjectNames, data.grading) : [];
  const average = averageOfScores(scores);
  const peers = student
    ? data.students.filter((peer) => peer.klass === student.klass)
    : [];
  const rank = student ? classRank(student, peers) : 1;

  const myExams = student
    ? data.exams.filter((exam) => exam.klass === student.klass)
    : data.exams;

  // Quiz history as a trend: oldest attempt first, one point per submission.
  const attemptPoints = [...(learning.data?.attempts ?? [])]
    .sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? ""))
    .map((attempt, index) => ({
      label: attempt.submittedAt
        ? new Date(attempt.submittedAt).toLocaleDateString([], { day: "numeric", month: "short" })
        : `Attempt ${index + 1}`,
      value: Math.round((attempt.score / Math.max(1, attempt.maxScore)) * 100),
    }));

  const exportResults = () =>
    downloadCsv(
      `noviin-results-${student.regNo.replace(/\//g, "-")}`,
      ["Subject", `CA /${SCORE_MAX.ca}`, `Objective /${SCORE_MAX.objective}`, `Theory /${SCORE_MAX.theory}`, "Total", "Grade", "Remark"],
      scores.map((score) => [score.subject, score.ca, score.objective, score.theory, score.total, score.grade, score.remark]),
    );

  const bestSubject = [...scores].sort((a, b) => b.total - a.total)[0];

  const quizAttempts = (learning.data?.attempts ?? []).map((attempt) => {
    const quiz = onlineQuizzes.find((q) => q.id === attempt.quizId);
    return {
      id: attempt.id,
      quiz: quiz?.title ?? "Quiz",
      subject: quiz?.subjectName ?? "—",
      score: attempt.score,
      maxScore: attempt.maxScore,
      percent: Math.round((attempt.score / Math.max(1, attempt.maxScore)) * 100),
      when: attempt.submittedAt ?? "—",
    };
  });

  // ── Activity monitor content ───────────────────────────────────────────────
  const activityStats = {
    quizzes: quizAttempts.length,
    violations: violations.length,
    average: quizAttempts.length
      ? Math.round(
          quizAttempts.reduce((sum, a) => sum + a.percent, 0) / quizAttempts.length,
        )
      : 0,
    status: tabActive ? "active" : "away",
  };

  return (
    <PortalShell
      role="Student"
      subtitle={`${student.klass} · ${data.currentTerm} · ${data.session}`}
      nav={STUDENT_NAV}
    >
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ margin: 0, fontFamily: SERIF, fontSize: "clamp(24px, 3vw, 31px)", fontWeight: 500, letterSpacing: "-0.6px" }}>
          Hi, {student.name.split(" ")[0]}.
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: 13.5, color: C.muted }}>
          {student.regNo} · {student.klass} · {student.email}
        </p>
      </div>

      {section === "dashboard" && (
        <>
          <Stats
            items={[
              { label: "Term average", value: `${average}%`, note: `${subjectNames.length} subjects` },
              { label: "Class position", value: `${rank} of ${peers.length}`, note: student.klass },
              { label: "Attendance", value: `${student.attendance}%`, note: "this term" },
              { label: "Quizzes", value: onlineQuizzes.length, note: "published for your class" },
            ]}
          />

          <div style={{ marginBottom: 14 }}>
            <Panel title="Academic performance" note={`${data.session} session`}>
              <ColumnChart
                items={termPerformance(average, student.id, data.currentTerm)}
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
            <Panel title="Subject performance" note={data.currentTerm}>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {scores.map((score) => (
                  <div key={score.subject}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, flex: 1 }}>{score.subject}</span>
                      <span style={{ fontSize: 12, color: C.faint }}>{score.grade}</span>
                      <b style={{ fontSize: 13, minWidth: 34, textAlign: "right" }}>{score.total}%</b>
                    </div>
                    <div style={{ height: 7, borderRadius: "var(--radius-control)", background: C.blob, overflow: "hidden" }}>
                      <div
                        style={{
                          width: `${score.total}%`,
                          height: "100%",
                          borderRadius: "var(--radius-control)",
                          background: `linear-gradient(90deg, ${C.green}, ${C.greenBright})`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Quiz score trend" note="oldest to newest">
              <TrendChart points={attemptPoints} />
              {attemptPoints.length < 2 ? (
                <p style={{ margin: "12px 0 0", fontSize: 12.5, color: C.faint, lineHeight: 1.6 }}>
                  Sit a quiz and submit it — each attempt adds a point to this line.
                </p>
              ) : null}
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
            <Panel
              title="Results"
              note="scratch card required"
              action={
                <button
                  type="button"
                  onClick={() => navigate("/student/results")}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: C.greenDark,
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  View sheet ›
                </button>
              }
            >
              <div
                style={{
                  borderRadius: 14,
                  background: unlocked ? C.greenWash : C.amberWash,
                  padding: "16px",
                  display: "flex",
                  gap: 12,
                  alignItems: "flex-start",
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "var(--radius-control)",
                    background: C.card,
                    color: unlocked ? C.greenDark : C.amber,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {unlocked ? <Ticket size={17} /> : <LockKey size={17} />}
                </span>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 3 }}>
                    {unlocked ? "Result sheet unlocked" : "Your result sheet is locked"}
                  </div>
                  <div style={{ fontSize: 12.5, color: C.muted, lineHeight: 1.6 }}>
                    {unlocked
                      ? cardNote ?? "You can view and download every subject score for this term."
                      : "Buy a scratch card from the school office, then enter its PIN and PUK to see your scores."}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 16, display: "grid", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
                  <span style={{ color: C.muted }}>Subjects sat</span>
                  <b>{scores.length}</b>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
                  <span style={{ color: C.muted }}>Best subject</span>
                  <b>{bestSubject?.subject ?? "—"}</b>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
                  <span style={{ color: C.muted }}>Papers</span>
                  <b>{student.status === "active" ? "Complete" : "In progress"}</b>
                </div>
              </div>
            </Panel>

            <Panel title="Next up" note={data.currentTerm} pad={false}>
              <PortalTable
                columns={[
                  { key: "exam", label: "Exam" },
                  { key: "when", label: "Date & time" },
                  { key: "status", label: "Status" },
                ]}
                rows={myExams.slice(0, 4).map((exam) => ({
                  id: exam.id,
                  cells: {
                    exam: (
                      <div>
                        <div style={{ fontWeight: 600 }}>{exam.subject}</div>
                        <div style={{ fontSize: 11.5, color: C.faint }}>{exam.type}</div>
                      </div>
                    ),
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
                empty="No exams scheduled for your class yet."
              />
            </Panel>
          </div>
        </>
      )}

      {section === "results" && (
        <div style={{ display: "grid", gap: 14 }}>
          <Panel
            title="Scratch card"
            note={unlocked ? "validated" : "results are protected"}
            action={
              unlocked ? (
                <button
                  type="button"
                  onClick={exportResults}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    border: `1px solid ${C.line}`,
                    background: C.card,
                    color: C.ink,
                    borderRadius: "var(--radius-control)",
                    padding: "8px 14px",
                    fontSize: 12.5,
                    fontWeight: 600,
                    fontFamily: "inherit",
                    cursor: "pointer",
                  }}
                >
                  <DownloadSimple size={13} />
                  Export CSV
                </button>
              ) : null
            }
          >
            {unlocked ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <StatusPill tone="green">Unlocked</StatusPill>
                <span style={{ fontSize: 13, color: C.muted }}>{cardNote}</span>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 14, maxWidth: 460 }}>
                <p style={{ margin: 0, fontSize: 13, color: C.muted, lineHeight: 1.6 }}>
                  Enter the PIN and PUK printed on your scratch card. Each card unlocks this term's
                  results a limited number of times.
                </p>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: 12,
                  }}
                >
                  <TextField
                    label="Card PIN"
                    name="pin"
                    value={pin}
                    onChange={(value) => {
                      setPin(value);
                      if (error) setError(undefined);
                    }}
                    placeholder="0000-0000"
                    autoComplete="off"
                  />
                  <TextField
                    label="Card PUK"
                    name="puk"
                    value={puk}
                    onChange={(value) => {
                      setPuk(value);
                      if (error) setError(undefined);
                    }}
                    placeholder="000000"
                    autoComplete="off"
                  />
                  {error ? (
                    <div style={{ fontSize: 12.5, color: C.red }}>{error}</div>
                  ) : null}
                  <PrimaryButton onClick={submitCard}>Unlock my results</PrimaryButton>
                  <p style={{ margin: 0, fontSize: 11.5, color: C.faint, lineHeight: 1.6 }}>
                    Buying a card: the school bursary issues cards per term. A demo card is
                    <b> 4021-9930</b> / <b>883412</b> so you can preview the sheet.
                  </p>
                </div>
              </div>
            )}
          </Panel>

          {unlocked ? (
            <>
              <Stats
                items={[
                  { label: "Average", value: `${average}%`, note: `${scores.length} subjects` },
                  { label: "Position", value: `${rank} of ${peers.length}`, note: student.klass },
                  { label: "Best subject", value: bestSubject?.subject ?? "—", note: "this term" },
                  { label: "Term", value: data.currentTerm, note: data.session },
                ]}
              />

              <Panel title="Result sheet" note={`${data.currentTerm} · ${data.session}`} pad={false}>
                <PortalTable
                  columns={[
                    { key: "subject", label: "Subject" },
                    { key: "ca", label: `CA /${SCORE_MAX.ca}`, align: "right" },
                    { key: "objective", label: `Obj /${SCORE_MAX.objective}`, align: "right" },
                    { key: "theory", label: `Theory /${SCORE_MAX.theory}`, align: "right" },
                    { key: "total", label: "Total", align: "right" },
                    { key: "grade", label: "Grade", align: "right" },
                    { key: "remark", label: "Remark" },
                  ]}
                  rows={scores.map((score) => ({
                    id: score.subject,
                    cells: {
                      subject: <span style={{ fontWeight: 600 }}>{score.subject}</span>,
                      ca: score.ca,
                      objective: score.objective,
                      theory: score.theory,
                      total: <b>{score.total}</b>,
                      grade: (
                        <StatusPill
                          tone={score.grade === "F" ? "red" : score.grade === "A" ? "green" : "violet"}
                        >
                          {score.grade}
                        </StatusPill>
                      ),
                      remark: score.remark,
                    },
                  }))}
                />
              </Panel>
            </>
          ) : null}
        </div>
      )}

      {section === "quizzes" && (
        <div style={{ display: "grid", gap: 14 }}>
          {/* ── In-progress quiz (timed, paginated, flaggable) ── */}
          {activeQuiz && quizStarted ? (
            <Panel
              title={activeQuiz.title}
              note={
                activeQuiz.durationMinutes
                  ? `${activeQuiz.questions.length} questions · ${activeQuiz.durationMinutes} min`
                  : `${activeQuiz.questions.length} questions`
              }
              pad={false}
              action={
                <button
                  type="button"
                  onClick={leaveQuiz}
                  style={{
                    border: `1px solid ${C.line}`,
                    background: C.card,
                    color: C.muted,
                    borderRadius: "var(--radius-control)",
                    padding: "6px 12px",
                    fontSize: 12,
                    fontWeight: 600,
                    fontFamily: "inherit",
                    cursor: "pointer",
                  }}
                >
                  Leave
                </button>
              }
            >
              <div
                style={{
                  display: "flex",
                  gap: 14,
                  marginBottom: 14,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Clock size={16} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: timeRemaining <= 5 ? C.red : C.ink }}>
                    Time left: {formatTime(timeRemaining)}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Eye size={16} />
                  <span style={{ fontSize: 13, color: C.muted }}>
                    {flagged.size} flagged
                  </span>
                </div>
                {!tabActive && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.red }}>
                    <WarningCircle size={16} />
                    <span style={{ fontSize: 12.5, fontWeight: 600 }}>Tab switched — violation logged</span>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: 0, border: `1px solid ${C.lineSoft}`, borderRadius: 14, overflow: "hidden" }}>
                {/* Question palette sidebar */}
                <aside
                  style={{
                    width: 72,
                    background: C.blob,
                    borderRight: `1px solid ${C.lineSoft}`,
                    display: "flex",
                    flexDirection: "column",
                    padding: "10px 6px",
                    gap: 2,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      fontSize: 10.5,
                      fontWeight: 700,
                      color: C.muted,
                      textAlign: "center",
                      marginBottom: 6,
                      letterSpacing: "0.6px",
                      textTransform: "uppercase",
                    }}
                  >
                    Questions
                  </div>
                  {activeQuiz.questions.map((question, index) => {
                    const isCurrent = index === currentQuestion;
                    const isAnswered = answers[question.id] != null;
                    const isFlagged = flagged.has(question.id);
                    return (
                      <button
                        key={question.id}
                        type="button"
                        onClick={() => setCurrentQuestion(index)}
                        aria-pressed={isCurrent}
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: "var(--radius-control)",
                          border: isFlagged
                            ? `2px solid ${C.violet}`
                            : isCurrent
                            ? `2px solid ${C.ink}`
                            : `1px solid ${C.line}`,
                          background: isCurrent
                            ? C.ink
                            : isAnswered
                            ? `${C.greenWash}`
                            : C.white,
                          color: isCurrent ? C.paper : isFlagged ? C.violet : C.ink,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all 0.15s ease",
                          flexShrink: 0,
                        }}
                      >
                        {index + 1}
                      </button>
                    );
                  })}

                </aside>

                {/* Question area */}
                <main
                  style={{
                    flex: 1,
                    background: C.white,
                    minHeight: 520,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div style={{ padding: "22px 28px 10px", overflowY: "auto", flex: 1 }}>
                    <div style={{ marginBottom: 16 }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 12.5, color: C.muted }}>Question</span>
                        <b style={{ fontSize: 13.5, color: C.ink }}>
                          {currentQuestion + 1} of {activeQuiz.questions.length}
                        </b>
                      </div>
                      <div style={{ fontSize: 12.5, color: C.faint, marginBottom: 14 }}>
                        {activeQuiz.title}
                      </div>
                      <h3
                        style={{
                          fontSize: 17,
                          fontWeight: 600,
                          lineHeight: 1.45,
                          margin: "0 0 14px",
                          color: C.ink,
                        }}
                      >
                        {activeQuiz.questions[currentQuestion].question}
                      </h3>
                      {activeQuiz.questions[currentQuestion].imageUrl && (
                        <img
                          src={activeQuiz.questions[currentQuestion].imageUrl}
                          alt={`Diagram for question ${currentQuestion + 1}`}
                          style={{
                            display: "block",
                            maxWidth: "100%",
                            maxHeight: 260,
                            borderRadius: "var(--radius-control)",
                            border: `1px solid ${C.lineSoft}`,
                            marginBottom: 14,
                          }}
                        />
                      )}
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {activeQuiz.questions[currentQuestion].options.map((option, optionIndex) => {
                        const letter = String.fromCharCode(65 + optionIndex);
                        const selected = answers[activeQuiz.questions[currentQuestion].id] === option;
                        return (
                          <button
                            key={optionIndex}
                            type="button"
                            onClick={() =>
                              selectAnswer(activeQuiz.questions[currentQuestion].id, option)
                            }
                            aria-pressed={selected}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                              textAlign: "left",
                              border: selected
                                ? `1px solid ${C.green}`
                                : flagged.has(activeQuiz.questions[currentQuestion].id)
                                ? `1px solid ${C.violet}`
                                : `1px solid ${C.line}`,
                              background: selected ? C.greenWash : C.white,
                              color: C.ink,
                              borderRadius: "var(--radius-control)",
                              padding: "11px 14px",
                              fontSize: 14,
                              fontFamily: "inherit",
                              cursor: "pointer",
                              transition: "all 0.15s ease",
                            }}
                            onMouseEnter={(e) => {
                              if (!selected && !flagged.has(activeQuiz.questions[currentQuestion].id))
                                e.currentTarget.style.background = "rgba(0,0,0,0.025)";
                            }}
                            onMouseLeave={(e) => {
                              if (!selected)
                                e.currentTarget.style.background = flagged.has(
                                  activeQuiz.questions[currentQuestion].id,
                                )
                                  ? C.white
                                  : C.white;
                            }}
                          >
                            <span
                              style={{
                                fontSize: 12.5,
                                fontWeight: 700,
                                color: selected ? C.green : flagged.has(
                                  activeQuiz.questions[currentQuestion].id,
                                )
                                  ? C.violet
                                  : C.faint,
                                flexShrink: 0,
                              }}
                            >
                              {letter}
                            </span>
                            {option}
                            {flagged.has(activeQuiz.questions[currentQuestion].id) && (
                              <Flag size={13} style={{ marginLeft: 6, flexShrink: 0 }} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom navigation */}
                  <div
                    style={{
                      padding: "14px 28px",
                      borderTop: `1px solid ${C.lineSoft}`,
                      background: C.card,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <button
                        type="button"
                        onClick={prevQuestion}
                        disabled={currentQuestion === 0}
                        style={{
                          border: `1px solid ${C.line}`,
                          background: C.white,
                          color: currentQuestion === 0 ? C.faint : C.ink,
                          borderRadius: "var(--radius-control)",
                          padding: "8px 14px",
                          fontSize: 13,
                          fontWeight: 600,
                          fontFamily: "inherit",
                          cursor: currentQuestion === 0 ? "not-allowed" : "pointer",
                        }}
                      >
                        <ArrowLeft size={14} /> Prev
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          toggleFlag(activeQuiz.questions[currentQuestion].id)
                        }
                        style={{
                          border: `1px solid ${
                            flagged.has(activeQuiz.questions[currentQuestion].id)
                              ? C.violet
                              : C.line
                          }`,
                          background: flagged.has(activeQuiz.questions[currentQuestion].id)
                            ? `${C.violetWash}`
                            : C.white,
                          color: flagged.has(activeQuiz.questions[currentQuestion].id)
                            ? C.violet
                            : C.muted,
                          borderRadius: "var(--radius-control)",
                          padding: "8px 14px",
                          fontSize: 13,
                          fontWeight: 600,
                          fontFamily: "inherit",
                          cursor: "pointer",
                        }}
                      >
                        <Flag size={14} />
                        {flagged.has(activeQuiz.questions[currentQuestion].id)
                          ? "Unflag"
                          : "Flag"}
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {currentQuestion < activeQuiz.questions.length - 1 ? (
                        <button
                          type="button"
                          onClick={nextQuestion}
                          style={{
                            border: `1px solid ${C.line}`,
                            background: C.white,
                            color: C.ink,
                            borderRadius: "var(--radius-control)",
                            padding: "8px 16px",
                            fontSize: 13,
                            fontWeight: 600,
                            fontFamily: "inherit",
                            cursor: "pointer",
                          }}
                        >
                          Next <ArrowLeft style={{ transform: "rotate(180deg)" }} size={14} />
                        </button>
                      ) : (
                        <PrimaryButton
                          onClick={submitQuiz}
                          loading={Boolean(quizBusy)}
                          disabled={Boolean(quizBusy)}
                          full={false}
                        >
                          Submit quiz
                        </PrimaryButton>
                      )}
                    </div>
                  </div>
                </main>
              </div>
            </Panel>
          ) : null}

          {/* ── Quiz result review (per-question) ── */}
          {quizResult && !activeQuiz ? (
            <Panel title="Quiz result" note="Review your answers" pad={false}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                    background:
                      quizResult.score / quizResult.maxScore >= 0.5 ? C.greenWash : C.redWash,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 26,
                      fontWeight: 700,
                      color:
                        quizResult.score / quizResult.maxScore >= 0.5 ? C.greenDark : C.red,
                    }}
                  >
                    {Math.round((quizResult.score / quizResult.maxScore) * 100)}%
                  </span>
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: C.ink }}>
                    {quizResult.score} of {quizResult.maxScore}
                  </div>
                  <div style={{ fontSize: 13, color: C.muted }}>
                    {quizResult.score / quizResult.maxScore >= 0.5
                      ? "Great job — review any mistakes below."
                      : "Keep practicing — review the incorrect answers below."}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQuizResult(null);
                    setAnswers({});
                    setFlagged(new Set());
                    setCurrentQuestion(0);
                  }}
                  style={{
                    border: `1px solid ${C.line}`,
                    background: C.white,
                    color: C.ink,
                    borderRadius: "var(--radius-control)",
                    padding: "8px 14px",
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: "inherit",
                    cursor: "pointer",
                  }}
                >
                  <ArrowLeft size={14} /> Back to quizzes
                </button>
              </div>

              <PortalTable
                columns={[
                  { key: "question", label: "Question" },
                  { key: "status", label: "", align: "center" },
                ]}
                rows={quizResult.details.map((detail, index) => ({
                  id: `q-${index}`,
                  cells: {
                    question: (
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{detail.question}</div>
                        <div style={{ fontSize: 12, color: C.faint, marginTop: 2 }}>
                          Your answer: <b>{detail.userAnswer}</b>
                        </div>
                        <div style={{ fontSize: 12, color: C.faint, marginTop: 1 }}>
                          {detail.correctAnswer ? (
                            <>
                              Correct answer: <b>{detail.correctAnswer}</b>
                            </>
                          ) : (
                            "Graded on the server"
                          )}
                        </div>
                      </div>
                    ),
                    status: (
                      <StatusPill
                        tone={detail.isCorrect === null ? "violet" : detail.isCorrect ? "green" : "red"}
                      >
                        {detail.isCorrect === null
                          ? "Submitted"
                          : detail.isCorrect
                            ? "Correct"
                            : "Incorrect"}
                      </StatusPill>
                    ),
                  },
                }))}
                empty="No answers to review."
              />
            </Panel>
          ) : null}

          {/* ── Quizzes to sit ── */}
          {!activeQuiz && !quizResult ? (
            <Panel
              title="Quizzes to sit"
              note={learning.data ? `${onlineQuizzes.length} published` : "not connected"}
              pad={false}
            >
              {quizError ? (
                <div
                  role="alert"
                  style={{
                    margin: "10px 22px 0",
                    background: C.redWash,
                    color: C.red,
                    borderRadius: "var(--radius-control)",
                    padding: "9px 12px",
                    fontSize: 12.5,
                    lineHeight: 1.5,
                  }}
                >
                  {quizError}
                </div>
              ) : null}
              {onlineQuizzes.length ? (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {onlineQuizzes.map((quiz) => {
                    const attempt = attemptFor(quiz.id);
                    return (
                      <div
                        key={quiz.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "12px 22px",
                          borderTop: `1px solid ${C.lineSoft}`,
                          flexWrap: "wrap",
                        }}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 13.5, fontWeight: 600 }}>{quiz.title}</div>
                          <div style={{ fontSize: 11.5, color: C.faint }}>
                            {quiz.subjectName}
                            {quiz.durationMinutes ? ` · ${quiz.durationMinutes} min timed` : "no timer"}
                          </div>
                        </div>
                        {attempt ? (
                          <StatusPill tone="green">
                            {attempt.score}/{attempt.maxScore}
                          </StatusPill>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => startQuiz(quiz.id)}
                          disabled={quizBusy === quiz.id}
                          className="ui-btn ui-btn--primary ui-btn--sm"
                          style={{ cursor: quizBusy === quiz.id ? "wait" : undefined }}
                        >
                          {attempt ? "Retake" : (
                            <span>
                              <Play size={13} /> Start
                            </span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ padding: "16px 22px", fontSize: 13, color: C.faint }}>
                  {academicsReady
                    ? "No published quizzes for your class yet. Check back after your teacher publishes one."
                    : "Quizzes appear here once the school connects Supabase."}
                </div>
              )}
            </Panel>
          ) : null}
        </div>
      )}

      {section === "exams" && (
        <Panel title="Exam timetable" note={`${myExams.length} for ${student.klass}`} pad={false}>
          <PortalTable
            columns={[
              { key: "exam", label: "Exam" },
              { key: "when", label: "Date & time" },
              { key: "duration", label: "Duration" },
              { key: "body", label: "Body" },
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
                when: `${exam.day} · ${exam.time}`,
                duration: exam.duration,
                body: exam.body,
                status: (
                  <StatusPill
                    tone={exam.status === "active" ? "green" : exam.status === "scheduled" ? "violet" : "amber"}
                  >
                    {exam.status}
                  </StatusPill>
                ),
              },
            }))}
            empty="No exams scheduled for your class yet."
          />
        </Panel>
      )}

      {section === "activity" && (
        <>
          <Stats
            items={[
              { label: "Quizzes taken", value: activityStats.quizzes, note: "this term" },
              { label: "Violations", value: activityStats.violations, note: "anti-cheat log" },
              { label: "Average score", value: `${activityStats.average}%`, note: "across attempts" },
              {
                label: "Tab status",
                value: tabActive ? "Active" : "Away",
                note: activityStats.status,
              },
            ]}
          />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 14,
              marginBottom: 14,
            }}
          >
            <Panel title="Quiz activities" note="your attempts and scores" pad={false}>
              {quizAttempts.length ? (
                <PortalTable
                  columns={[
                    { key: "quiz", label: "Quiz" },
                    { key: "subject", label: "Subject" },
                    { key: "score", label: "Score", align: "right" },
                    { key: "when", label: "When" },
                  ]}
                  rows={quizAttempts.map((attempt) => ({
                    id: attempt.id,
                    cells: {
                      quiz: <span style={{ fontWeight: 600 }}>{attempt.quiz}</span>,
                      subject: attempt.subject,
                      score: `${attempt.score}/${attempt.maxScore}`,
                      when: attempt.when,
                    },
                  }))}
                  empty="No quiz attempts yet."
                />
              ) : (
                <div style={{ padding: "16px 22px", fontSize: 13, color: C.faint }}>
                  Sit a quiz to see your activity here.
                </div>
              )}
            </Panel>

            <Panel title="Violation log" note="tab switches and focus loss during quizzes" pad={false}>
              {violations.length ? (
                <PortalTable
                  columns={[
                    { key: "type", label: "Type" },
                    { key: "detail", label: "Detail" },
                    { key: "when", label: "When" },
                  ]}
                  rows={violations.map((violation) => ({
                    id: violation.id,
                    cells: {
                      type: (
                        <div style={{ fontWeight: 600, fontSize: 12.5, color: C.red }}>
                          {violation.type}
                        </div>
                      ),
                      detail: violation.detail,
                      when: violation.when,
                    },
                  }))}
                  empty="No violations recorded — keep the quiz tab focused."
                />
              ) : (
                <div style={{ padding: "16px 22px", fontSize: 13, color: C.faint }}>
                  No anti-cheat violations recorded yet.
                </div>
              )}
            </Panel>
          </div>

          {/* Anti-cheat rules banner */}
          <div
            style={{
              background: C.amberWash,
              border: `1px solid ${C.line}`,
              borderRadius: 14,
              padding: "14px 18px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 10,
              fontSize: 12.5,
              color: C.ink,
              lineHeight: 1.5,
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
              <span style={{ fontSize: 16, lineHeight: 1 }}>🚫</span>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>Stay on the tab</div>
                <div style={{ fontSize: 12, color: C.muted }}>
                  Switching tabs while a quiz runs is logged as a violation.
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
              <span style={{ fontSize: 16, lineHeight: 1 }}>⚠️</span>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>Timed attempts</div>
                <div style={{ fontSize: 12, color: C.muted }}>
                  Each quiz has a countdown; time-out auto-submits your answers.
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
              <span style={{ fontSize: 16, lineHeight: 1 }}>📹</span>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>Flag questions</div>
                <div style={{ fontSize: 12, color: C.muted }}>
                  Mark items to review before submitting.
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </PortalShell>
  );
}
