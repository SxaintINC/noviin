// ── CONSOLE NAVIGATION ────────────────────────────────────────────────────────
// The single source of truth for the admin sidebar. Every leaf here has a real
// route (src/app/<page>/page.tsx), so nothing in the nav is a dead button.
//
// The rail stays short: related pages live inside hover folders. Academics
// gathers assessment screens, School gathers people and attendance. Folders
// open a floating panel on hover (desktop) or expand inline (phones), so the
// sidebar never needs a scrollbar.

import {
  Books,
  Buildings,
  CalendarCheck,
  CalendarDots,
  ChalkboardTeacher,
  ChartPie,
  ClipboardText,
  Exam,
  FileText,
  GearSix,
  GraduationCap,
  ListChecks,
  SquaresFour,
  Student,
  Ticket,
  Users,
  UsersThree,
  Wallet,
} from "@phosphor-icons/react";

import type { NavFolder, NavGroup, NavItem } from "./types/console.types";

const ACADEMICS: NavFolder = {
  kind: "folder",
  label: "Academics",
  icon: Books,
  sections: [
    {
      title: "Teaching",
      icon: ChalkboardTeacher,
      items: [
        { label: "Exams", to: "/exams", icon: FileText },
        { label: "Results", to: "/results", icon: Exam },
        { label: "Scratch cards", to: "/scratch-cards", icon: Ticket },
        { label: "Question bank", to: "/question-bank", icon: ClipboardText },
        { label: "Classes", to: "/classes", icon: ChalkboardTeacher },
      ],
    },
  ],
};

const SCHOOL: NavFolder = {
  kind: "folder",
  label: "School",
  icon: Buildings,
  sections: [
    {
      title: "People",
      icon: UsersThree,
      items: [
        { label: "Students", to: "/students", icon: Users },
        { label: "Student population", to: "/student-population", icon: UsersThree },
        { label: "Staff", to: "/staff", icon: GraduationCap },
      ],
    },
    {
      title: "Attendance",
      icon: CalendarCheck,
      items: [
        { label: "Attendance", to: "/attendance", icon: CalendarCheck },
        { label: "Staff attendance", to: "/staff-attendance", icon: ListChecks },
      ],
    },
  ],
};

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Main",
    items: [
      { label: "Dashboard", to: "/home", icon: SquaresFour },
      ACADEMICS,
    ],
  },
  {
    title: "School",
    items: [
      SCHOOL,
      { label: "Fees", to: "/fees", icon: Wallet },
      { label: "Calendar", to: "/calendar", icon: CalendarDots },
    ],
  },
  {
    title: "Portals",
    items: [
      { label: "Teacher portal", to: "/teacher", icon: ChalkboardTeacher },
      { label: "Student portal", to: "/student", icon: Student },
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
export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) =>
  group.items.flatMap((entry) =>
    entry.kind === "folder" ? entry.sections.flatMap((section) => section.items) : [entry],
  ),
);

export function navItemFor(pathname: string) {
  return (
    NAV_ITEMS.find((item) => pathname === item.to) ??
    NAV_ITEMS.find((item) => item.to !== "/home" && pathname.startsWith(item.to))
  );
}
