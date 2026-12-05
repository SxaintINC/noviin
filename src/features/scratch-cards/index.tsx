// ── SCRATCH CARDS ─────────────────────────────────────────────────────────────
// The school's result-checker stock. Generate a batch, hand the PIN/PUK pairs
// out at the bursary, and deactivate a card that has been lost or abused. The
// student portal validates against this same list (lib/portal-store) until the
// scratch_cards table in supabase/migrations/0005_portal_academics.sql is live.

import { useState } from "react";
import { CheckCircle, Plus, Ticket } from "@phosphor-icons/react";

import { StatusPill } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { DataTable } from "@/components/console/DataTable";
import { PageHead } from "@/components/console/PageHead";
import { StatGrid } from "@/components/console/StatGrid";
import { StatTile } from "@/components/console/StatTile";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { generateCards, loadCards, saveCards, type ScratchCard } from "@/lib/portal-store";
import { currentUser } from "@/lib/session";

const today = new Date();
const defaultBatch = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

export function ScratchCardsFeature() {
  const accountKey = currentUser()?.email?.toLowerCase() ?? "";
  const [cards, setCards] = useState<ScratchCard[]>(() => loadCards(accountKey));
  const [count, setCount] = useState("20");
  const [batch, setBatch] = useState(defaultBatch);
  const toast = useToast();

  const persist = (next: ScratchCard[]) => {
    setCards(next);
    saveCards(accountKey, next);
  };

  const generate = () => {
    const amount = Math.max(1, Math.min(200, Number(count) || 20));
    const created = generateCards(amount, batch.trim() || defaultBatch);
    persist([...created, ...cards]);
    toast.push({
      title: `${created.length} card${created.length === 1 ? "" : "s"} generated`,
      message: `Batch ${batch.trim() || defaultBatch} is ready to hand out at the bursary.`,
    });
  };

  const toggle = (card: ScratchCard) => {
    const next: ScratchCard[] = cards.map((candidate) =>
      candidate.id === card.id
        ? { ...candidate, status: candidate.status === "void" ? "active" : "void" }
        : candidate,
    );
    persist(next);
    toast.push({
      tone: card.status === "void" ? "success" : "info",
      title: card.status === "void" ? "Card reactivated" : "Card deactivated",
      message: `Serial ${card.serial} is now ${card.status === "void" ? "usable" : "blocked"}.`,
    });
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
      serial: (
        <div>
          <div className="nx-mono" style={{ fontWeight: 500, color: "var(--text)" }}>{card.serial}</div>
          <div className="ui-table__secondary">{card.createdAt}</div>
        </div>
      ),
      pin: <span className="nx-mono" style={{ color: "var(--text)" }}>{card.pin}</span>,
      puk: <span className="nx-mono" style={{ color: "var(--text-secondary)" }}>{card.puk}</span>,
      batch: card.batch,
      uses: (
        <span className="nx-num" style={{ color: "var(--text-secondary)" }}>
          {card.used}/{card.maxUses}
        </span>
      ),
      status: (
        <StatusPill
          tone={card.status === "active" ? "green" : card.status === "used" ? "amber" : "red"}
        >
          {card.status}
        </StatusPill>
      ),
      created: card.createdAt,
      action: (
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <Button
            size="sm"
            variant={card.status === "void" ? "secondary" : "danger"}
            onClick={() => toggle(card)}
          >
            {card.status === "void" ? "Reactivate" : "Deactivate"}
          </Button>
        </div>
      ),
    },
  }));

  return (
    <ConsoleShell>
      <PageHead
        trail={[{ label: "Home", to: "/home" }, { label: "Scratch cards" }]}
        title="Scratch cards"
        description="Result-checker cards sold at the bursary. Each card unlocks a student's result sheet a fixed number of times."
        actions={
          <Button variant="primary" icon={<Plus size={16} weight="bold" />} onClick={generate}>
            Generate batch
          </Button>
        }
      />

      <StatGrid>
        <StatTile
          label="Cards issued"
          value={cards.length}
          note="all batches"
          icon={<Ticket size={18} />}
        />
        <StatTile
          label="Active"
          value={active}
          note="usable now"
          icon={<CheckCircle size={18} />}
          trend={cards.length ? { value: `${Math.round((active / Math.max(1, cards.length)) * 100)}% of stock` } : undefined}
        />
        <StatTile label="Exhausted" value={exhausted} note="no uses left" icon={<Ticket size={18} />} />
        <StatTile
          label="Uses left"
          value={usesLeft}
          note="across active cards"
          icon={<Ticket size={18} />}
        />
      </StatGrid>

      {/* Compact inline generator: title and help on the left, controls on the right. */}
      <Card className="nx-inlineform">
        <div className="nx-inlineform__text">
          <h2 className="ui-card__title">Generate a batch</h2>
          <p className="nx-inlineform__hint">
            Each card gets its own PIN and PUK. Serial numbers continue from the last batch.
          </p>
        </div>
        <div className="nx-inlineform__controls">
          <div className="nx-inlineform__field">
            <Input
              label="Cards"
              inputMode="numeric"
              value={count}
              onChange={(event) => setCount(event.target.value)}
              placeholder="20"
            />
          </div>
          <div className="nx-inlineform__field">
            <Input
              label="Batch label"
              value={batch}
              onChange={(event) => setBatch(event.target.value)}
              placeholder={defaultBatch}
            />
          </div>
          <Button variant="primary" icon={<Ticket size={16} />} onClick={generate}>
            Generate
          </Button>
        </div>
      </Card>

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
        empty="Generate a batch to print your first set of result-checker cards."
        emptyTitle="No cards yet"
        emptyAction={
          <Button variant="primary" onClick={generate} icon={<Plus size={16} weight="bold" />}>
            Generate cards
          </Button>
        }
      />

      {cards.length === 0 ? (
        <Card title="Getting started" subtitle="Three steps to a working result checker">
          <div className="ui-checklist" style={{ padding: "4px 20px 20px" }}>
            {[
              {
                done: true,
                label: "Set up the academic session",
                hint: "Terms and session dates power the result sheets.",
              },
              {
                done: false,
                label: "Generate a first batch of cards",
                hint: "Start with 20 — you can add more at any time.",
              },
              {
                done: false,
                label: "Hand cards to the bursary",
                hint: "PIN and PUK are printed on each card; students enter both.",
              },
            ].map((item) => (
              <div className="ui-checklist__item" key={item.label}>
                <span className={`ui-check${item.done ? " ui-check--done" : ""}`} aria-hidden>
                  {item.done ? <CheckCircle size={13} weight="fill" /> : null}
                </span>
                <div>
                  <div className="ui-checklist__label">{item.label}</div>
                  <div className="ui-checklist__hint">{item.hint}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}
    </ConsoleShell>
  );
}
