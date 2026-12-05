// ── QUESTION BANK ─────────────────────────────────────────────────────────────
// Per-subject question inventory for the school's own subject list.

import { useMemo } from "react";

import { StatusPill } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { PageHead } from "@/components/console/PageHead";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { buildSchoolData } from "@/lib/school-data";
import { currentUser } from "@/lib/session";

const UPDATED = ["Today", "Yesterday", "3 days ago", "Last week", "2 weeks ago"];

export function QuestionBankFeature() {
  const data = useMemo(
    () => buildSchoolData(currentUser()?.email?.toLowerCase() ?? ""),
    [],
  );

  const bank = data.subjects.map((subject, index) => {
    const questions = 48 + ((index * 37) % 96);
    const approved = Math.round(questions * (0.72 + ((index * 7) % 23) / 100));
    return {
      id: `${subject}-${index}`,
      subject,
      questions,
      approved,
      updated: UPDATED[index % UPDATED.length],
    };
  });

  const total = bank.reduce((sum, item) => sum + item.questions, 0);
  const approved = bank.reduce((sum, item) => sum + item.approved, 0);

  const rows = bank.map((item) => ({
    id: item.id,
    search: `${item.subject} ${item.updated}`,
    csv: [item.subject, item.questions, item.approved, item.updated],
    cells: {
      subject: item.subject,
      questions: item.questions,
      approved: item.approved,
      updated: item.updated,
      status:
        item.approved === item.questions ? (
          <StatusPill tone="green">Complete</StatusPill>
        ) : (
          <StatusPill tone="amber">{item.questions - item.approved} in review</StatusPill>
        ),
    },
  }));

  return (
    <ConsoleShell>
      <PageHead
        title="Question bank"
        description={`${total} questions across ${data.subjects.length} subjects, ready for ${data.currentTerm.toLowerCase()}.`}
      />

      <StatGrid>
        <StatTile label="Questions" value={total} note="all subjects" />
        <StatTile label="Approved" value={approved} note={`${Math.round((approved / Math.max(1, total)) * 100)}% of the bank`} />
        <StatTile label="Subjects" value={data.subjects.length} note="from school setup" />
        <StatTile label="Awaiting review" value={total - approved} note="pending approval" />
      </StatGrid>

      <DataTable
        title="By subject"
        columns={[
          { key: "subject", label: "Subject" },
          { key: "questions", label: "Questions", align: "right" },
          { key: "approved", label: "Approved", align: "right" },
          { key: "updated", label: "Last updated" },
          { key: "status", label: "Status" },
        ]}
        rows={rows}
        exportName="noviin-question-bank"
      />
    </ConsoleShell>
  );
}
