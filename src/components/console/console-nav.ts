// ── CONSOLE NAVIGATION ────────────────────────────────────────────────────────
// The single source of truth for the admin sidebar. Sections are plain,
// non-collapsible headings; their items are either a direct link or — only when
// a group genuinely has 4+ pages — one expandable parent with children, which
// keeps the maximum depth at section › item › child.
//
// Every `to` here is a real route in src/app/router.tsx.

import {
  Backpack,
  Briefcase,
  CalendarCheck,
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  PieChart,
  Presentation,
  ReceiptText,
  Settings,
  Users,
  UsersRound,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavLeaf = { label: string; to: string };

export type NavLinkItem = {
  kind: "link";
  label: string;
  to: string;
  icon: LucideIcon;
};

/** An expandable parent, used only for groups with four or more pages. */
export type NavGroupItem = {
  kind: "group";
  label: string;
  icon: LucideIcon;
  children: NavLeaf[];
};

export type NavEntry = NavLinkItem | NavGroupItem;

export type NavSectionConfig = {
  title: string;
  items: NavEntry[];
};

export const NAV_SECTIONS: NavSectionConfig[] = [
  {
    title: "Main",
    items: [
      { kind: "link", label: "Dashboard", to: "/home", icon: LayoutDashboard },
      {
        kind: "group",
        label: "Academics",
        icon: GraduationCap,
        children: [
          { label: "Exams", to: "/exams" },
          { label: "Results", to: "/results" },
          { label: "Question bank", to: "/question-bank" },
          { label: "Scratch cards", to: "/scratch-cards" },
          { label: "Classes", to: "/classes" },
        ],
      },
    ],
  },
  {
    title: "People",
    items: [
      { kind: "link", label: "Students", to: "/students", icon: Users },
      { kind: "link", label: "Student population", to: "/student-population", icon: UsersRound },
      { kind: "link", label: "Staff", to: "/staff", icon: Briefcase },
    ],
  },
  {
    title: "Attendance",
    items: [
      { kind: "link", label: "Attendance", to: "/attendance", icon: ClipboardCheck },
      { kind: "link", label: "Staff attendance", to: "/staff-attendance", icon: CalendarCheck },
    ],
  },
  {
    title: "Finance",
    items: [
      { kind: "link", label: "Fees", to: "/fees", icon: Wallet },
      { kind: "link", label: "Billing", to: "/billing", icon: ReceiptText },
      { kind: "link", label: "Calendar", to: "/calendar", icon: CalendarDays },
    ],
  },
  {
    title: "Portals",
    items: [
      { kind: "link", label: "Teacher portal", to: "/teacher", icon: Presentation },
      { kind: "link", label: "Student portal", to: "/student", icon: Backpack },
    ],
  },
  {
    title: "Insights",
    items: [{ kind: "link", label: "Reports", to: "/reports", icon: PieChart }],
  },
];

/** Pinned above the account row rather than scrolling with the sections. */
export const UTILITY_ITEM: NavLinkItem = {
  kind: "link",
  label: "Settings",
  to: "/settings",
  icon: Settings,
};

// Flat lookup used by the top bar to title the current screen.
export const NAV_ITEMS: NavLeaf[] = NAV_SECTIONS.flatMap((section) =>
  section.items.flatMap((entry) =>
    entry.kind === "group" ? entry.children : [{ label: entry.label, to: entry.to }],
  ),
).concat([{ label: UTILITY_ITEM.label, to: UTILITY_ITEM.to }]);

export function navItemFor(pathname: string) {
  return (
    NAV_ITEMS.find((item) => pathname === item.to) ??
    NAV_ITEMS.find((item) => item.to !== "/home" && pathname.startsWith(item.to))
  );
}
