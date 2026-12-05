import { Tip } from "@/features/landing/sections/capabilities/Tip";
import type { CapKey } from "@/features/landing/sections/capabilities/data";

export const CAPS: {
  key: CapKey;
  label: string;
  bg: string;
  heading: string;
  desc: React.ReactNode;
}[] = [
  {
    key: "records",
    label: "Records",
    bg: "#C5764C",
    heading: "Records",
    desc: (
      <>
        One profile per student, from{" "}
        <Tip
          title="Admission to graduation"
          body="Applications, enrolment, guardians, medical notes, transfers and leavers on one timeline — not five spreadsheets."
        >
          admission
        </Tip>{" "}
        onward. Every term's attendance, fees and results sit on{" "}
        <Tip
          title="One record, four views"
          body="Admissions sees documents, the bursar sees balances, the form teacher sees attendance and results."
        >
          that same record
        </Tip>
        .
      </>
    ),
  },
  {
    key: "attendance",
    label: "Attendance",
    bg: "#9FB29A",
    heading: "Attendance",
    desc: (
      <>
        Mark the register in seconds,{" "}
        <Tip
          title="Per class or per teacher"
          body="Form teachers mark their own class; the front office can mark any class when a teacher is away."
        >
          class by class
        </Tip>
        , and let{" "}
        <Tip
          title="Guardian alerts"
          body="Absence alerts reach guardians the same morning, by SMS or in the guardian portal."
        >
          guardians know the same morning
        </Tip>
        .
      </>
    ),
  },
  {
    key: "fees",
    label: "Fees",
    bg: "#3A6F84",
    heading: "Fees",
    desc: (
      <>
        Invoices, part-payments and receipts in{" "}
        <Tip
          title="One ledger"
          body="Deposits, bank transfers and cash receipts reconcile against the same running balance."
        >
          one ledger
        </Tip>
        .{" "}
        <Tip
          title="Reminders that escalate"
          body="Reminders go out on your schedule — 7, 14 and 30 days — by SMS, email or the guardian portal."
        >
          Reminders
        </Tip>{" "}
        go out on schedule, and the day's collections are{" "}
        <Tip
          title="Reconciled daily"
          body="Every payment posts to the student's ledger, so the balance sheet is current before you close."
        >
          reconciled
        </Tip>{" "}
        before closing.
      </>
    ),
  },
  {
    key: "results",
    label: "Results",
    bg: "#9A99B6",
    heading: "Results",
    desc: (
      <>
        Enter marks once and{" "}
        <Tip
          title="Weighted automatically"
          body="CA, projects and exams combine with the weights your school sets per subject."
        >
          scores compute themselves
        </Tip>{" "}
        into positions, class averages and{" "}
        <Tip
          title="Printable or portal"
          body="Report cards render as PDFs for printing, or appear instantly in the guardian portal."
        >
          report cards
        </Tip>
        .
      </>
    ),
  },
  {
    key: "insights",
    label: "Insights",
    bg: "#B5708A",
    heading: "Insights",
    desc: (
      <>
        Enrolment, attendance and collections in one view,{" "}
        <Tip
          title="By class, term or campus"
          body="Compare any two periods, or roll every campus into one board report."
        >
          by class and term
        </Tip>
        . See where a class is{" "}
        <Tip
          title="Flagged early"
          body="We flag a class when attendance or collections drop more than 5 points for three weeks running."
        >
          slipping
        </Tip>{" "}
        before the term ends.
      </>
    ),
  },
  {
    key: "timetable",
    label: "Timetable",
    bg: "#C8D2B5",
    heading: "Timetable",
    desc: (
      <>
        Build the{" "}
        <Tip
          title="Clash-free by construction"
          body="Teachers, rooms and double periods are checked as you place them — no manual grid-staring."
        >
          term's timetable
        </Tip>{" "}
        from your staffing and rooms, then{" "}
        <Tip
          title="Everyone sees the same grid"
          body="Staff, students and guardians get the published version instantly, substitutions included."
        >
          publish it once
        </Tip>{" "}
        to every portal.
      </>
    ),
  },
];
