// ── PORTAL STORE ──────────────────────────────────────────────────────────────
// Small browser store that stands in for the Supabase tables in
// supabase/migrations/0005_portal_academics.sql while they are not populated:
// scratch-card stock, teacher score drafts and result publication state. Same
// account-keyed pattern as the onboarding store, so switching accounts does not
// leak another school's cards or marks.

import type { ScoreBreakdown } from "@/lib/portal-data";

export type ScratchCard = {
  id: string;
  serial: string;
  pin: string;
  puk: string;
  used: number;
  maxUses: number;
  status: "active" | "used" | "void";
  batch: string;
  createdAt: string;
};

export type ScoreDraft = Record<string, ScoreBreakdown>;

const PREFIX = "noviin:portal:";
const keyFor = (accountKey: string, name: string) =>
  `${PREFIX}${name}:${accountKey || "demo"}`;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked — the page still works for this session */
  }
}

const digits = (length: number) =>
  Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");

// Seed stock the student portal can actually validate on a fresh browser.
// PIN/PUK pairs here are demo credentials only — a real school generates
// cards from the admin screen and hands them out.
const DEFAULT_CARDS: ScratchCard[] = [
  { id: "sc-1", serial: "NV-SC-0001", pin: "4021-9930", puk: "883412", used: 0, maxUses: 5, status: "active", batch: "2026-A", createdAt: "2026-09-01" },
  { id: "sc-2", serial: "NV-SC-0002", pin: "7782-1045", puk: "221907", used: 2, maxUses: 5, status: "active", batch: "2026-A", createdAt: "2026-09-01" },
  { id: "sc-3", serial: "NV-SC-0003", pin: "3308-6621", puk: "540128", used: 0, maxUses: 3, status: "active", batch: "2026-A", createdAt: "2026-09-01" },
  { id: "sc-4", serial: "NV-SC-0004", pin: "9154-2276", puk: "703455", used: 3, maxUses: 3, status: "used", batch: "2026-A", createdAt: "2026-09-01" },
  { id: "sc-5", serial: "NV-SC-0005", pin: "6043-8817", puk: "119346", used: 0, maxUses: 5, status: "void", batch: "2026-A", createdAt: "2026-09-01" },
];

export function loadCards(accountKey: string): ScratchCard[] {
  return read<ScratchCard[]>(keyFor(accountKey, "cards"), DEFAULT_CARDS);
}

export function saveCards(accountKey: string, cards: ScratchCard[]) {
  write(keyFor(accountKey, "cards"), cards);
}

export function generateCards(count: number, batch: string): ScratchCard[] {
  const stamp = new Date().toISOString().slice(0, 10);
  return Array.from({ length: count }, (_, index) => ({
    id: `sc-${Date.now()}-${index}`,
    serial: `NV-SC-${digits(4)}`,
    pin: `${digits(4)}-${digits(4)}`,
    puk: digits(6),
    used: 0,
    maxUses: 5,
    status: "active" as const,
    batch,
    createdAt: stamp,
  }));
}

export type VerifyResult =
  | { ok: true; card: ScratchCard }
  | { ok: false; error: string };

// What the student portal's results gate calls. Decrements the card's use
// count exactly like the server-side check should, so the demo behaves.
export function verifyScratchCard(
  accountKey: string,
  pin: string,
  puk: string,
): VerifyResult {
  const cards = loadCards(accountKey);
  const card = cards.find(
    (candidate) =>
      candidate.pin === pin.trim() && candidate.puk === puk.trim(),
  );
  if (!card) {
    return { ok: false, error: "Invalid scratch card. Check the PIN and PUK and try again." };
  }
  if (card.status === "void") {
    return { ok: false, error: "This scratch card has been deactivated." };
  }
  if (card.status === "used" || card.used >= card.maxUses) {
    return { ok: false, error: "This scratch card has no uses left. Buy a new one from the school." };
  }
  const updated: ScratchCard = {
    ...card,
    used: card.used + 1,
    status: card.used + 1 >= card.maxUses ? "used" : "active",
  };
  saveCards(
    accountKey,
    cards.map((candidate) => (candidate.id === card.id ? updated : candidate)),
  );
  return { ok: true, card: updated };
}

export function loadScoreDraft(accountKey: string): ScoreDraft {
  return read<ScoreDraft>(keyFor(accountKey, "scores"), {});
}

export function saveScoreDraft(accountKey: string, draft: ScoreDraft) {
  write(keyFor(accountKey, "scores"), draft);
}

export function loadPublished(accountKey: string): Record<string, boolean> {
  return read<Record<string, boolean>>(keyFor(accountKey, "published"), {});
}

export function savePublished(accountKey: string, published: Record<string, boolean>) {
  write(keyFor(accountKey, "published"), published);
}
