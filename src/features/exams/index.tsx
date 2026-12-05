// ── EXAMS ─────────────────────────────────────────────────────────────────────
// Exams are quizzes: a class, a subject, a duration and a set of objective
// questions with an answer key. Created here or from the teacher portal, sat by
// students from their portal, scored server-side.

import { useState } from "react";
import { Plus } from "@phosphor-icons/react";

import { C, StatusPill } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { PageHead } from "@/components/console/PageHead";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { QuizComposer } from "@/components/academics/QuizComposer";
import {
  academicsReady,
  loadWorkspace,
  setQuizStatus,
  type QuizRecord,
  type Workspace,
} from "@/lib/academics";
import { useAsyncData } from "@/lib/use-academics";

export function ExamsFeature() {
  const workspace = useAsyncData<Workspace | null>(() => loadWorkspace(), "exams");
  const data = workspace.data;
  const [composing, setComposing] = useState(false);
  const [editing, setEditing] = useState<QuizRecord | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const quizzes = data?.quizzes ?? [];
  const live = quizzes.filter((quiz) => quiz.status === "active");
  const questions = quizzes.reduce((sum, quiz) => sum + quiz.questions.length, 0);
  const submissions = quizzes.reduce((sum, quiz) => sum + quiz.attempts, 0);

  const toggle = async (id: string, status: "active" | "closed") => {
    setBusyId(id);
    setError(null);
    try {
      await setQuizStatus(id, status);
      workspace.reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusyId(null);
    }
  };

  const rows = quizzes.map((quiz) => ({
    id: quiz.id,
    search: `${quiz.title} ${quiz.className} ${quiz.subjectName} ${quiz.status}`,
    csv: [
      quiz.title,
      quiz.className,
      quiz.subjectName,
      quiz.questions.length,
      quiz.durationMinutes ?? "",
      quiz.attempts,
      quiz.status,
    ],
    cells: {
      title: (
        <div>
          <div style={{ fontWeight: 600 }}>{quiz.title}</div>
          <div style={{ fontSize: 11.5, color: C.faint }}>
            {quiz.subjectName} · {quiz.durationMinutes ? `${quiz.durationMinutes} min` : "No timer"}
          </div>
        </div>
      ),
      klass: quiz.className,
      questions: (
        <span>
          {quiz.questions.length} question{quiz.questions.length === 1 ? "" : "s"}
        </span>
      ),
      attempts: `${quiz.attempts}`,
      status: (
        <StatusPill tone={quiz.status === "active" ? "green" : quiz.status === "upcoming" ? "violet" : "amber"}>
          {quiz.status === "upcoming" ? "draft" : quiz.status}
        </StatusPill>
      ),
      action: (
        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
          {quiz.status !== "active" ? (
            <button
              type="button"
              onClick={() => {
                setEditing(quiz);
                setComposing(true);
              }}
              style={{
                border: `1px dashed ${C.line}`,
                background: "transparent",
                color: C.greenDark,
                borderRadius: 999,
                padding: "6px 12px",
                fontSize: 12,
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
            disabled={busyId === quiz.id}
            onClick={() => toggle(quiz.id, quiz.status === "active" ? "closed" : "active")}
            style={{
              border: `1px solid ${C.line}`,
              background: C.card,
              color: C.ink,
              borderRadius: 999,
              padding: "6px 12px",
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "inherit",
              cursor: busyId === quiz.id ? "wait" : "pointer",
            }}
          >
            {quiz.status === "active" ? "Close" : "Publish"}
          </button>
        </div>
      ),
    },
  }));

  return (
    <ConsoleShell>
      <PageHead
        title="Exams & quizzes"
        description={
          data
            ? `${quizzes.length} quizzes built for ${data.schoolName || "this school"} — students sit the published ones from their portal.`
            : academicsReady
              ? "Sign in as the school owner to load your school's quizzes."
              : "Connect Supabase to build exams and collect submissions."
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setComposing(true);
            }}
            disabled={!academicsReady || !data}
            title={academicsReady ? undefined : "Add Supabase credentials first"}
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
            New quiz
          </button>
        }
      />

      {workspace.error || error ? (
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
          {workspace.error ?? error}
        </div>
      ) : null}

      {!academicsReady ? (
        <div
          style={{
            background: C.amberWash,
            borderRadius: 14,
            padding: "12px 16px",
            fontSize: 12.5,
            marginBottom: 16,
            lineHeight: 1.6,
          }}
        >
          No Supabase credentials in this build, so quizzes cannot be saved or sat yet.
        </div>
      ) : null}

      <StatGrid>
        <StatTile label="Quizzes" value={quizzes.length} note="all subjects" />
        <StatTile label="Live now" value={live.length} note="visible to students" />
        <StatTile label="Questions" value={questions} note="across every quiz" />
        <StatTile label="Submissions" value={submissions} note="graded server-side" />
      </StatGrid>

      <DataTable
        title="Quizzes"
        subtitle={data ? "live from Supabase" : "nothing loaded"}
        columns={[
          { key: "title", label: "Quiz" },
          { key: "klass", label: "Class" },
          { key: "questions", label: "Questions" },
          { key: "attempts", label: "Submitted", align: "right" },
          { key: "status", label: "Status" },
          { key: "action", label: "" },
        ]}
        rows={rows}
        exportName="noviin-exams"
        empty="No quizzes yet — press New quiz to build the first one."
      />

      {composing && data ? (
        <QuizComposer
          classes={data.classes}
          subjects={data.subjects}
          editing={editing ?? undefined}
          onClose={() => {
            setComposing(false);
            setEditing(null);
          }}
          onCreated={() => {
            setComposing(false);
            setEditing(null);
            workspace.reload();
          }}
        />
      ) : null}
    </ConsoleShell>
  );
}
