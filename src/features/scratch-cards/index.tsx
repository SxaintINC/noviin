// ── SCRATCH CARDS ─────────────────────────────────────────────────────────────
// The school's result-checker stock. Generate a batch, hand the PIN/PUK pairs
// out at the bursary, and deactivate a card that has been lost or abused. The
// student portal validates against this same list (lib/portal-store) until the
// scratch_cards table in supabase/migrations/0005_portal_academics.sql is live.

import { useState } from "react";
import { Ticket } from "@phosphor-icons/react";

import { StatusPill, TextField } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { PageHead } from "@/components/console/PageHead";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { generateCards, loadCards, saveCards, type ScratchCard } from "@/lib/portal-store";
import { currentUser } from "@/lib/session";

const today = new Date();
const defaultBatch = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

export function ScratchCardsFeature() {
  const accountKey = currentUser()?.email?.toLowerCase() ?? "";
  const [cards, setCards] = useState<ScratchCard[]>(() => loadCards(accountKey));
  const [count, setCount] = useState("20");
  const [batch, setBatch] = useState(defaultBatch);

  const persist = (next: ScratchCard[]) => {
    setCards(next);
    saveCards(accountKey, next);
  };

  const generate = () => {
    const amount = Math.max(1, Math.min(200, Number(count) || 20));
    persist([...generateCards(amount, batch.trim() || defaultBatch), ...cards]);
  };

  const toggle = (card: ScratchCard) => {
    persist(
      cards.map((candidate) =>
        candidate.id === card.id
          ? { ...candidate, status: candidate.status === "void" ? "active" : "void" }
          : candidate,
      ),
    );
  };

  const active = cards.filter((card) => card.status === "active").length;
  const exhausted = cards.filter((card) => card.status === "used").length;
  const usesLeft = cards.reduce(
    (sum, card) => sum + Math.max(0, card.maxUses - card.used),
    0,
  );

  const rows = cards.map((card) => ({
    id: card.id,
    search: `${card.serial} ${card.pin} ${card.puk} ${card.batch} ${card.status}`,
    csv: [card.serial, card.pin, card.puk, card.batch, `${card.used}/${card.maxUses}`, card.status, card.createdAt],
    cells: {
      serial: <span style={{ fontWeight: 600 }}>{card.serial}</span>,
      pin: <code style={{ fontSize: 12.5 }}>{card.pin}</code>,
      puk: <code style={{ fontSize: 12.5 }}>{card.puk}</code>,
      batch: card.batch,
      uses: `${card.used}/${card.maxUses}`,
      status: (
        <StatusPill
          tone={card.status === "active" ? "green" : card.status === "used" ? "amber" : "red"}
        >
          {card.status}
        </StatusPill>
      ),
      created: card.createdAt,
      action: (
        <button
          type="button"
          className="nx-btn"
          onClick={() => toggle(card)}
          style={{ padding: "6px 12px", fontSize: 12 }}
        >
          {card.status === "void" ? "Reactivate" : "Deactivate"}
        </button>
      ),
    },
  }));

  return (
    <ConsoleShell>
      <PageHead
        title="Scratch cards"
        description="Result-checker cards sold at the bursary. Each card unlocks a student's result sheet a fixed number of times."
      />

      <StatGrid>
        <StatTile label="Cards issued" value={cards.length} note="all batches" />
        <StatTile label="Active" value={active} note="usable now" />
        <StatTile label="Exhausted" value={exhausted} note="no uses left" />
        <StatTile label="Uses left" value={usesLeft} note="across active cards" />
      </StatGrid>

      <section className="nx-card" style={{ marginBottom: 14 }}>
        <div className="nx-card-head">
          <h2 className="nx-card-title">Generate a batch</h2>
          <span className="nx-card-sub">PIN and PUK are generated per card</span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: 12,
            padding: "16px 22px 20px",
            alignItems: "end",
            maxWidth: 560,
          }}
        >
          <TextField
            label="How many cards"
            name="count"
            value={count}
            onChange={setCount}
            placeholder="20"
          />
          <TextField
            label="Batch label"
            name="batch"
            value={batch}
            onChange={setBatch}
            placeholder={defaultBatch}
          />
          <button type="button" className="nx-btn is-primary" onClick={generate}>
            <Ticket size={14} />
            Generate cards
          </button>
        </div>
      </section>

      <DataTable
        title="Card stock"
        subtitle={`${cards.length} cards`}
        columns={[
          { key: "serial", label: "Serial" },
          { key: "pin", label: "PIN" },
          { key: "puk", label: "PUK" },
          { key: "batch", label: "Batch" },
          { key: "uses", label: "Uses", align: "right" },
          { key: "status", label: "Status" },
          { key: "created", label: "Issued" },
          { key: "action", label: "" },
        ]}
        rows={rows}
        exportName="noviin-scratch-cards"
        empty="No cards yet — generate the first batch above."
      />
    </ConsoleShell>
  );
}
