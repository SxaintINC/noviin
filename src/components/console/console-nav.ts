// ── CONSOLE NAVIGATION ────────────────────────────────────────────────────────
// The single source of truth for the admin sidebar. Every item here has a real
// route (src/app/<page>/page.tsx), so nothing in the nav is a dead button.

import {
  CalendarCheck,
  CalendarDots,
  ChalkboardTeacher,
  ChartPie,
  ClipboardText,
  FileText,
  GearSix,
  GraduationCap,
  ListChecks,
  SquaresFour,
  Users,
  UsersThree,
  Wallet,
} from "@phosphor-icons/react";

import type { NavGroup } from "./types/console.types";

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Main menu",
    items: [
      { label: "Dashboard", to: "/home", icon: SquaresFour },
      { label: "Exams", to: "/exams", icon: FileText },
      { label: "Question bank", to: "/question-bank", icon: ClipboardText },
      { label: "Students", to: "/students", icon: Users },
    ],
  },
  {
    title: "Academic",
    items: [
      { label: "Attendance", to: "/attendance", icon: CalendarCheck },
      { label: "Student population", to: "/student-population", icon: UsersThree },
      { label: "Staff attendance", to: "/staff-attendance", icon: ListChecks },
    ],
  },
  {
    title: "Management",
    items: [
      { label: "Staff", to: "/staff", icon: GraduationCap },
      { label: "Classes", to: "/classes", icon: ChalkboardTeacher },
      { label: "Fees", to: "/fees", icon: Wallet },
      { label: "Calendar", to: "/calendar", icon: CalendarDots },
    ],
  },
  {
    title: "Insights",
    items: [
      { label: "Reports", to: "/reports", icon: ChartPie },
      { label: "Settings", to: "/settings", icon: GearSix },
    ],
  },
];

// Flat lookup used by the top bar to title the current screen.
export const NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

export function navItemFor(pathname: string) {
  return (
    NAV_ITEMS.find((item) => pathname === item.to) ??
    NAV_ITEMS.find((item) => item.to !== "/home" && pathname.startsWith(item.to))
  );
}
