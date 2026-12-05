import { CalendarBlank, CalendarCheck, ChartBar, GraduationCap, IdentificationCard, Wallet } from "@phosphor-icons/react";

// ── CAPABILITIES (pill tabs + coloured card mockup, à la Anthropic) ──────────

export type CapKey = "records" | "attendance" | "fees" | "results" | "insights" | "timetable";

export const CAP_ICONS: Record<CapKey, React.ReactNode> = {
  records: <IdentificationCard size={16} />,
  attendance: <CalendarCheck size={16} />,
  fees: <Wallet size={16} />,
  results: <GraduationCap size={16} />,
  insights: <ChartBar size={16} />,
  timetable: <CalendarBlank size={16} />,
};
