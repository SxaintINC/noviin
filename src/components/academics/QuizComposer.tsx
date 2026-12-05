// ── QUIZ BUILDER ──────────────────────────────────────────────────────────────
// Two steps: build the paper (type questions, import a document or CSV, attach
// a diagram to any question) and review it before it goes live. A draft can be
// reopened from the quiz table, changed and published later.
//
// Saving writes quizzes + quiz_questions. Publishing sets the quiz to `active`,
// which is what makes it appear in the student portal for its class.

import { useState } from "react";
import { Image as ImageIcon, Plus, Trash, UploadSimple, X } from "@phosphor-icons/react";

import { C, TextField } from "@/components/kit";
import { FormModal, FieldRow } from "@/components/academics/FormModal";
import { parseQuestions } from "@/components/academics/quiz-import";
import { uploadQuestionImage } from "@/components/academics/question-image";
import {
  createQuiz,
  updateQuiz,
  type QuizRecord,
  type SchoolClass,
  type SchoolSubject,
} from "@/lib/academics";

type DraftQuestion = {
  question: string;
  options: string[];
  answer: string;
  marks: number;
  imageUrl: string | null;
};

const emptyQuestion = (): DraftQuestion => ({
  question: "",
  options: ["", "", "", ""],
  answer: "",
  marks: 1,
  imageUrl: null,
});

const input: React.CSSProperties = {
  width: "100%",
  border: `1px solid ${C.line}`,
  borderRadius: 11,
  background: C.white,
  padding: "10px 12px",
  fontSize: 13.5,
  fontFamily: "inherit",
  color: C.ink,
  outline: "none",
};

const label: React.CSSProperties = {
  display: "block",
  fontSize: 12.5,
  fontWeight: 500,
  color: C.muted,
  marginBottom: 7,
};

const classLabel = (klass: SchoolClass) => `${klass.name}${klass.arm ? ` ${klass.arm}` : ""}`;

export function QuizComposer({
  classes,
  subjects,
  defaultClassId,
  editing,
  onClose,
  onCreated,
}: {
  classes: SchoolClass[];
  subjects: SchoolSubject[];
  defaultClassId?: string;
  editing?: QuizRecord;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [step, setStep] = useState<"build" | "review">("build");
  const [title, setTitle] = useState(editing?.title ?? "");
  const [classId, setClassId] = useState(editing?.classId ?? defaultClassId ?? classes[0]?.id ?? "");
  const [subjectId, setSubjectId] = useState(editing?.subjectId ?? subjects[0]?.id ?? "");
  const [duration, setDuration] = useState(String(editing?.durationMinutes ?? 30));
  const [questions, setQuestions] = useState<DraftQuestion[]>(
    editing?.questions.length
      ? editing.questions.map((question) => ({
          question: question.question,
          options: question.options.length ? question.options : ["", "", "", ""],
          answer: question.answer,
          marks: question.marks,
          imageUrl: question.imageUrl,
        }))
      : [emptyQuestion()],
  );

  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importNote, setImportNote] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const patch = (index: number, next: Partial<DraftQuestion>) =>
    setQuestions((previous) =>
      previous.map((question, position) => (position === index ? { ...question, ...next } : question)),
    );

  const setOption = (index: number, optionIndex: number, value: string) =>
    setQuestions((previous) =>
      previous.map((question, position) => {
        if (position !== index) return question;
        const options = [...question.options];
        const previousValue = options[optionIndex];
        options[optionIndex] = value;
        return {
          ...question,
          options,
          answer: question.answer === previousValue ? value : question.answer,
        };
      }),
    );

  const ready = questions.filter(
    (question) =>
      question.question.trim() &&
      question.options.filter((option) => option.trim()).length >= 2 &&
      question.answer.trim(),
  );
  const marks = ready.reduce((sum, question) => sum + (Number(question.marks) || 1), 0);

  const attach = async (index: number, file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(index);
    try {
      patch(index, { imageUrl: await uploadQuestionImage(file) });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setUploading(null);
    }
  };

  const importQuestions = (source: string) => {
    const parsed = parseQuestions(source);
    if (!parsed.length) {
      setImportNote("No questions found. Check the format below and try again.");
      return;
    }
    setQuestions((previous) => {
      const kept = previous.filter(
        (question) => question.question.trim() || question.options.some(Boolean) || question.imageUrl,
      );
      return [...kept, ...parsed.map((question) => ({ ...question, imageUrl: null }))];
    });
    setImportNote(`Added ${parsed.length} question${parsed.length === 1 ? "" : "s"}.`);
    setImportText("");
    setImportOpen(false);
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      importQuestions(await file.text());
    } catch {
      setImportNote("Could not read that file — paste the questions instead.");
    }
  };

  const validate = (): boolean => {
    setError(null);
    if (!title.trim()) {
      setError("Give the quiz a title, e.g. “Week 4 · Fractions”.");
      return false;
    }
    if (!ready.length) {
      setError("Add at least one complete question: the question text, two options and the correct answer.");
      return false;
    }
    if (ready.length !== questions.filter((question) => question.question.trim()).length) {
      setError("Every question needs at least two options and a marked correct answer.");
      return false;
    }
    return true;
  };

  const save = async (status: "upcoming" | "active") => {
    if (!validate()) {
      setStep("build");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        title,
        classId,
        subjectId,
        durationMinutes: Number(duration) || 0,
        status,
        questions: ready.map((question) => ({
          question: question.question,
          options: question.options,
          answer: question.answer,
          marks: Number(question.marks) || 1,
          imageUrl: question.imageUrl,
        })),
      };
      if (editing) await updateQuiz(editing.id, payload);
      else await createQuiz(payload);
      onCreated();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };

  const submit = () => {
    if (step === "build") {
      if (validate()) setStep("review");
      return;
    }
    void save("active");
  };

  const classText = classes.find((klass) => klass.id === classId);
  const subjectText = subjects.find((subject) => subject.id === subjectId);

  return (
    <FormModal
      title={editing ? "Review & publish quiz" : "New quiz"}
      description={
        editing
          ? "Check every question and the answer key, then publish it to the class."
          : "Type the questions, import a document or CSV, and attach a diagram to any question. The answer key stays on the server."
      }
      onClose={onClose}
      onSubmit={submit}
      submitLabel={step === "build" ? "Review questions" : editing ? "Save & publish" : "Publish quiz"}
      busy={busy}
      error={error}
      wide
    >
      {step === "review" ? (
        <>
          <div
            style={{
              border: `1px solid ${C.lineSoft}`,
              borderRadius: 14,
              padding: "14px 16px",
              background: C.card,
              display: "grid",
              gap: 6,
            }}
          >
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "baseline" }}>
              <span style={{ fontFamily: "inherit", fontSize: 16, fontWeight: 600 }}>{title}</span>
              <span style={{ fontSize: 12, color: C.faint }}>
                {classText ? classLabel(classText) : "All classes"}
                {subjectText ? ` · ${subjectText.name}` : ""}
                {Number(duration) ? ` · ${duration} min` : ""}
              </span>
            </div>
            <div style={{ fontSize: 12.5, color: C.muted }}>
              {ready.length} question{ready.length === 1 ? "" : "s"} · {marks} mark
              {marks === 1 ? "" : "s"} · every answer marked below is the key
            </div>
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {ready.map((question, index) => (
              <div
                key={index}
                style={{
                  border: `1px solid ${C.lineSoft}`,
                  borderRadius: 14,
                  padding: "12px 14px",
                  background: C.white,
                }}
              >
                <div style={{ display: "flex", gap: 8, alignItems: "baseline", marginBottom: 8 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: C.muted }}>Q{index + 1}</span>
                  <span style={{ fontSize: 13.5, fontWeight: 600, flex: 1 }}>{question.question}</span>
                  <span style={{ fontSize: 11.5, color: C.faint }}>{question.marks} mk</span>
                </div>
                {question.imageUrl ? (
                  <img
                    src={question.imageUrl}
                    alt={`Diagram for question ${index + 1}`}
                    style={{
                      display: "block",
                      maxWidth: "100%",
                      maxHeight: 220,
                      borderRadius: 10,
                      border: `1px solid ${C.lineSoft}`,
                      marginBottom: 10,
                    }}
                  />
                ) : null}
                <div style={{ display: "grid", gap: 6 }}>
                  {question.options
                    .filter((option) => option.trim())
                    .map((option, optionIndex) => {
                      const letter = String.fromCharCode(65 + optionIndex);
                      const correct = option === question.answer;
                      return (
                        <div
                          key={optionIndex}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            fontSize: 13,
                            border: `1px solid ${correct ? C.green : C.lineSoft}`,
                            background: correct ? C.greenWash : "transparent",
                            borderRadius: 9,
                            padding: "6px 9px",
                          }}
                        >
                          <span style={{ fontWeight: 700, fontSize: 11.5, color: C.faint }}>{letter}</span>
                          <span style={{ flex: 1 }}>{option}</span>
                          {correct ? (
                            <span style={{ fontSize: 11, fontWeight: 700, color: C.greenDark }}>answer</span>
                          ) : null}
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setStep("build")}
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
              Back to questions
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void save("upcoming")}
              style={{
                border: `1px dashed ${C.line}`,
                background: "transparent",
                color: C.greenDark,
                borderRadius: 999,
                padding: "9px 16px",
                fontSize: 12.5,
                fontWeight: 600,
                fontFamily: "inherit",
                cursor: busy ? "wait" : "pointer",
              }}
            >
              {editing ? "Save changes as draft" : "Save as draft"}
            </button>
          </div>
        </>
      ) : (
        <>
          <TextField
            label="Quiz title"
            name="title"
            value={title}
            onChange={setTitle}
            placeholder="Week 4 · Fractions"
          />
          <FieldRow>
            <label style={{ display: "block" }}>
              <span style={label}>Class</span>
              <select value={classId} onChange={(event) => setClassId(event.target.value)} style={input}>
                <option value="">All classes</option>
                {classes.map((klass) => (
                  <option key={klass.id} value={klass.id}>
                    {classLabel(klass)}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ display: "block" }}>
              <span style={label}>Subject</span>
              <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)} style={input}>
                <option value="">General</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ display: "block" }}>
              <span style={label}>Duration (minutes)</span>
              <input
                type="number"
                min={0}
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                placeholder="30"
                style={input}
              />
            </label>
          </FieldRow>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "1px",
                textTransform: "uppercase",
                color: C.muted,
              }}
            >
              Questions
            </span>
            <span style={{ fontSize: 12, color: C.faint }}>
              {ready.length} ready · {questions.length} total
            </span>
            <button
              type="button"
              onClick={() => {
                setImportOpen((open) => !open);
                setImportNote(null);
              }}
              style={{
                marginLeft: "auto",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                border: `1px solid ${C.line}`,
                background: C.white,
                color: C.ink,
                borderRadius: 999,
                padding: "7px 13px",
                fontSize: 12,
                fontWeight: 600,
                fontFamily: "inherit",
                cursor: "pointer",
              }}
            >
              <UploadSimple size={13} />
              Import questions
            </button>
          </div>

          {importNote ? (
            <div style={{ fontSize: 12, color: importNote.startsWith("No questions") ? C.red : C.greenDark }}>
              {importNote}
            </div>
          ) : null}

          {importOpen ? (
            <div
              style={{
                border: `1px solid ${C.lineSoft}`,
                borderRadius: 14,
                padding: 14,
                background: C.card,
                display: "grid",
                gap: 10,
              }}
            >
              <p style={{ margin: 0, fontSize: 12, color: C.muted, lineHeight: 1.6 }}>
                Paste questions one after another, or choose a CSV. Each question needs its options and
                an answer — <b>Answer: B</b> or the full option text both work.
              </p>
              <textarea
                value={importText}
                onChange={(event) => setImportText(event.target.value)}
                placeholder={"1. What is 3/4 of 80?\nA. 60\nB. 50\nC. 40\nD. 30\nAnswer: A\nMarks: 2"}
                rows={7}
                style={{ ...input, resize: "vertical", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 12.5 }}
              />
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                <button
                  type="button"
                  onClick={() => importQuestions(importText)}
                  style={{
                    border: "none",
                    background: C.ink,
                    color: C.paper,
                    borderRadius: 999,
                    padding: "8px 15px",
                    fontSize: 12.5,
                    fontWeight: 600,
                    fontFamily: "inherit",
                    cursor: "pointer",
                  }}
                >
                  Add these questions
                </button>
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    border: `1px dashed ${C.line}`,
                    borderRadius: 999,
                    padding: "7px 13px",
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: C.greenDark,
                    cursor: "pointer",
                  }}
                >
                  <UploadSimple size={13} />
                  Choose a .csv or .txt
                  <input
                    type="file"
                    accept=".csv,.txt,text/csv,text/plain"
                    onChange={(event) => {
                      void importFile(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                    style={{ display: "none" }}
                  />
                </label>
                <span style={{ fontSize: 11.5, color: C.faint }}>
                  CSV columns: question, option a, option b, option c, option d, answer, marks
                </span>
              </div>
            </div>
          ) : null}

          <div style={{ display: "grid", gap: 14 }}>
            {questions.map((question, index) => (
              <div
                key={index}
                style={{
                  border: `1px solid ${C.lineSoft}`,
                  borderRadius: 14,
                  padding: "14px 14px 12px",
                  background: C.white,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: C.muted }}>Q{index + 1}</span>
                  <input
                    value={question.question}
                    onChange={(event) => patch(index, { question: event.target.value })}
                    placeholder="What is 3/4 of 80?"
                    style={{ ...input, flex: 1 }}
                  />
                  <input
                    type="number"
                    min={1}
                    value={question.marks}
                    onChange={(event) => patch(index, { marks: Number(event.target.value) || 1 })}
                    aria-label={`Marks for question ${index + 1}`}
                    style={{ ...input, width: 64 }}
                  />
                  {questions.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Remove question ${index + 1}`}
                      onClick={() => setQuestions((previous) => previous.filter((_, position) => position !== index))}
                      style={{
                        border: `1px solid ${C.line}`,
                        background: C.card,
                        color: C.muted,
                        borderRadius: 10,
                        width: 32,
                        height: 32,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      <Trash size={13} />
                    </button>
                  ) : null}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
                  {question.options.map((option, optionIndex) => {
                    const letter = String.fromCharCode(65 + optionIndex);
                    const correct = Boolean(option.trim()) && question.answer === option;
                    return (
                      <label
                        key={optionIndex}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 7,
                          border: `1px solid ${correct ? C.green : C.line}`,
                          background: correct ? C.greenWash : C.card,
                          borderRadius: 10,
                          padding: "6px 8px",
                        }}
                      >
                        <input
                          type="radio"
                          name={`answer-${index}`}
                          checked={correct}
                          disabled={!option.trim()}
                          onChange={() => patch(index, { answer: option })}
                          aria-label={`Mark option ${letter} correct`}
                        />
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: C.faint }}>{letter}</span>
                        <input
                          value={option}
                          onChange={(event) => setOption(index, optionIndex, event.target.value)}
                          placeholder={`Option ${letter}`}
                          aria-label={`Option ${letter} for question ${index + 1}`}
                          style={{
                            border: "none",
                            outline: "none",
                            background: "transparent",
                            fontSize: 13,
                            fontFamily: "inherit",
                            color: C.ink,
                            width: "100%",
                            minWidth: 0,
                          }}
                        />
                      </label>
                    );
                  })}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 9, flexWrap: "wrap" }}>
                  <p style={{ margin: 0, fontSize: 11, color: C.faint }}>
                    Tick the radio next to the correct option.
                  </p>
                  {question.imageUrl ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
                      <img
                        src={question.imageUrl}
                        alt={`Diagram for question ${index + 1}`}
                        style={{
                          width: 54,
                          height: 42,
                          objectFit: "cover",
                          borderRadius: 8,
                          border: `1px solid ${C.lineSoft}`,
                        }}
                      />
                      <button
                        type="button"
                        aria-label={`Remove diagram from question ${index + 1}`}
                        onClick={() => patch(index, { imageUrl: null })}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          border: "none",
                          background: "transparent",
                          color: C.muted,
                          fontSize: 11.5,
                          fontWeight: 600,
                          fontFamily: "inherit",
                          cursor: "pointer",
                        }}
                      >
                        <X size={11} /> remove
                      </button>
                    </div>
                  ) : (
                    <label
                      style={{
                        marginLeft: "auto",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        border: `1px dashed ${C.line}`,
                        borderRadius: 999,
                        padding: "6px 12px",
                        fontSize: 11.5,
                        fontWeight: 600,
                        color: C.greenDark,
                        cursor: uploading === index ? "wait" : "pointer",
                      }}
                    >
                      <ImageIcon size={12} />
                      {uploading === index ? "Uploading…" : "Add image / diagram"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(event) => {
                          void attach(index, event.target.files?.[0]);
                          event.target.value = "";
                        }}
                        style={{ display: "none" }}
                      />
                    </label>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setQuestions((previous) => [...previous, emptyQuestion()])}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              alignSelf: "flex-start",
              border: `1px dashed ${C.line}`,
              background: "transparent",
              color: C.greenDark,
              borderRadius: 999,
              padding: "9px 15px",
              fontSize: 12.5,
              fontWeight: 600,
              fontFamily: "inherit",
              cursor: "pointer",
            }}
          >
            <Plus size={13} />
            Add question
          </button>
        </>
      )}
    </FormModal>
  );
}
