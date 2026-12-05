// ── DATA ──────────────────────────────────────────────────────────────────────

export const NAV_LINKS = ["Products", "Solutions", "Research", "Resources"];

// ── MEGA MENU DATA ────────────────────────────────────────────────────────────

export type MenuSection = { heading?: string; links: { label: string; primary?: boolean }[] };
export type MenuMedia =
  | { kind: "feature"; image: string; tag?: string; title?: string }
  | { kind: "cards"; items: { image: string; title: string; tag: string }[] };
export type MegaMenu = { columns: MenuSection[][]; media: MenuMedia };

// Stable Picsum URLs, seeded so the same image appears every time. Swap for
// your own brand photography by replacing the URLs below.
export const MENU_IMG = (seed: string, w = 1000, h = 720) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export const MEGA_MENUS: Record<string, MegaMenu> = {
  Products: {
    columns: [
      [
        {
          heading: "Build",
          links: [
            { label: "Student Records", primary: true },
            { label: "Admissions" },
            { label: "Attendance" },
            { label: "Timetables" },
            { label: "Fees & Billing" },
            { label: "Guardian Portal" },
          ],
        },
        {
          heading: "Integrate",
          links: [
            { label: "REST API" },
            { label: "Single Sign-On" },
            { label: "Webhooks" },
          ],
        },
      ],
      [
        {
          heading: "Teach & assess",
          links: [
            { label: "Question Bank" },
            { label: "Live Exams" },
            { label: "Results & Report Cards" },
          ],
        },
        {
          heading: "Manage",
          links: [
            { label: "Admin Console" },
            { label: "Analytics" },
            { label: "Reporting" },
          ],
        },
      ],
    ],
    media: { kind: "feature", image: MENU_IMG("noviin-products"), tag: "FEATURED", title: "Student records — one profile from admission to graduation" },
  },
  Solutions: {
    columns: [
      [
        {
          heading: "By tier",
          links: [
            { label: "Primary Schools" },
            { label: "Secondary Schools" },
            { label: "Universities", primary: true },
            { label: "District Networks" },
          ],
        },
      ],
      [
        {
          heading: "By need",
          links: [
            { label: "Admissions" },
            { label: "Attendance" },
            { label: "Fees & Billing" },
            { label: "Results" },
            { label: "Guardian Communication" },
          ],
        },
      ],
    ],
    media: { kind: "feature", image: MENU_IMG("noviin-solutions"), tag: "CASE STUDY", title: "How Babcock University keeps 5,000 students on one system" },
  },
  Research: {
    columns: [
      [
        {
          heading: "Research",
          links: [
            { label: "Research Papers" },
            { label: "Noviin Labs", primary: true },
            { label: "School Data Standards" },
            { label: "Research Blog" },
            { label: "Open Datasets" },
            { label: "Research Careers" },
          ],
        },
      ],
    ],
    media: { kind: "feature", image: MENU_IMG("noviin-research"), tag: "LATEST", title: "How schools actually use their data — Noviin Labs Q2 report" },
  },
  Resources: {
    columns: [
      [
        {
          heading: "In Noviin",
          links: [
            { label: "About" },
            { label: "Security" },
            { label: "Guides" },
            { label: "Careers" },
          ],
        },
      ],
      [
        {
          links: [
            { label: "Contact us" },
            { label: "Blog" },
            { label: "Events" },
            { label: "Documentation" },
          ],
        },
      ],
    ],
    media: {
      kind: "cards",
      items: [
        { image: MENU_IMG("noviin-labs", 700, 900), title: "Introducing Noviin Labs", tag: "RESEARCH" },
        { image: MENU_IMG("noviin-partner", 700, 900), title: "How Babcock runs 5,000 students on one system", tag: "COMPANY" },
      ],
    },
  },
};
