import type { CapKey } from "@/features/landing/sections/capabilities/data";

export function PromptCard({
  prompt,
  attachments,
  dark = true,
}: {
  prompt: string;
  attachments?: { name: string; meta: string; ext: string }[];
  dark?: boolean;
}) {
  const bg = dark ? "#0A0B0E" : "#FFFFFF";
  const fg = dark ? "#F2F2EF" : "#0A0A0A";
  const fgDim = dark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.55)";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 380 }}>
      <div style={{ background: bg, borderRadius: 14, padding: "16px 18px" }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: fg, marginBottom: 8 }}>Prompt</div>
        <div style={{ fontSize: 14, color: fgDim, lineHeight: 1.55 }}>{prompt}</div>
      </div>
      {attachments && attachments.length > 0 && (
        <div style={{ background: bg, borderRadius: 14, padding: "16px 18px" }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: fg, marginBottom: 12 }}>
            Attachments
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {attachments.map((a) => (
              <div
                key={a.name}
                style={{
                  background: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)",
                  border: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
                  borderRadius: 10,
                  padding: 12,
                  fontSize: 12,
                }}
              >
                <div style={{ color: fg, fontWeight: 500, marginBottom: 4, lineHeight: 1.3 }}>
                  {a.name}
                </div>
                <div style={{ color: fgDim, marginBottom: 12 }}>{a.meta}</div>
                <div style={{ color: fgDim, fontSize: 11 }}>{a.ext}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function RecordsMockup() {
  return (
    <div
      style={{
        background: "#FBFAF6",
        borderRadius: 16,
        padding: "36px 40px",
        color: "#0A0A0A",
        fontFamily: "'Source Serif 4', 'Iowan Old Style', Georgia, 'Times New Roman', serif",
        maxWidth: 580,
      }}
    >
      <h3 style={{ fontSize: 30, fontWeight: 700, margin: 0, marginBottom: 4, lineHeight: 1.15 }}>
        Adaeze Okonkwo
      </h3>
      <h3 style={{ fontSize: 22, fontWeight: 600, margin: 0, marginBottom: 22, color: "rgba(0,0,0,0.7)" }}>
        JSS 2A · Admission NV-2418
      </h3>
      <h4 style={{ fontSize: 18, fontWeight: 700, margin: 0, marginBottom: 12 }}>On file</h4>
      <ul style={{ margin: 0, paddingLeft: 22, fontSize: 15, color: "#1A1A1A", lineHeight: 1.7 }}>
        <li>Guardian & emergency contacts</li>
        <li>Medical notes and allergies</li>
        <li>Fees ledger · balance ₦0</li>
        <li>Attendance this term · 96%</li>
        <li>Term 1 result · 74% average</li>
      </ul>
      <h4 style={{ fontSize: 18, fontWeight: 700, margin: 0, marginTop: 24, marginBottom: 10 }}>
        This term
      </h4>
      <p style={{ fontSize: 14.5, color: "#1A1A1A", lineHeight: 1.7, margin: 0 }}>
        <strong>JSS 2A · Term 2:</strong> present 58 of 60 days, fees settled in full on 14 Jan,
        and a 74% average across nine subjects. Guardian contact confirmed this week.
      </p>
    </div>
  );
}

export function AttendanceMockup() {
  return (
    <div
      style={{
        background: "#0F1413",
        borderRadius: 16,
        padding: "26px 28px",
        color: "#F2F2EF",
        width: 460,
        maxWidth: "100%",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18, fontSize: 12, letterSpacing: 1.5 }}>
        <span style={{ color: "rgba(255,255,255,0.55)" }}>ATTENDANCE · JSS 2A</span>
        <span style={{ color: "rgba(255,255,255,0.55)" }}>28 / 32 MARKED</span>
      </div>
      <div
        style={{
          height: 4,
          background: "rgba(255,255,255,0.08)",
          borderRadius: 4,
          marginBottom: 22,
          overflow: "hidden",
        }}
      >
        <div style={{ width: "35%", height: "100%", background: "#2E6F5A", borderRadius: 4 }} />
      </div>
      <div style={{ fontSize: 15.5, lineHeight: 1.55, marginBottom: 18 }}>
        Tuesday register · morning session · form teacher <strong>Mrs. Adebayo</strong>
      </div>
      {[
        { name: "Adaeze Okonkwo", status: "Present", tone: "ok" },
        { name: "Tunde Balogun", status: "Present", tone: "ok" },
        { name: "Chiamaka Mba", status: "Late · 08:14", tone: "warn" },
        { name: "Yusuf Eze", status: "Absent · guardian alerted", tone: "bad" },
      ].map((row) => {
        const color =
          row.tone === "ok" ? "rgba(255,255,255,0.78)" : row.tone === "warn" ? "#F0C97A" : "#FC8181";
        const border =
          row.tone === "ok"
            ? "rgba(255,255,255,0.08)"
            : row.tone === "warn"
              ? "rgba(240,201,122,0.35)"
              : "rgba(252,129,129,0.3)";
        const background =
          row.tone === "ok"
            ? "rgba(255,255,255,0.02)"
            : row.tone === "warn"
              ? "rgba(240,201,122,0.08)"
              : "rgba(252,129,129,0.08)";
        return (
          <div
            key={row.name}
            style={{
              border: `1px solid ${border}`,
              background,
              borderRadius: 10,
              padding: "11px 14px",
              marginBottom: 8,
              fontSize: 14,
              color,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <span>{row.name}</span>
            <span style={{ fontSize: 12.5, opacity: 0.9 }}>{row.status}</span>
          </div>
        );
      })}
      <button
        style={{
          width: "100%",
          marginTop: 14,
          background: "linear-gradient(135deg,#2E6F5A,#1F4D3E)",
          border: "none",
          borderRadius: 10,
          padding: "12px",
          color: "#F2F2EF",
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        Submit register
      </button>
    </div>
  );
}

export function FeesMockup() {
  return (
    <div
      style={{
        background: "#0B1118",
        borderRadius: 16,
        padding: "26px 30px",
        color: "#F2F2EF",
        width: 480,
        maxWidth: "100%",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 2, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>
            FEES · TERM 2 INVOICES
          </div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>12 students overdue</div>
        </div>
        <div
          style={{
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.25)",
            borderRadius: 10,
            padding: "8px 14px",
            color: "#FC8181",
            fontSize: 18,
            fontWeight: 800,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          ₦1.24m
        </div>
      </div>
      <div
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 12,
          padding: "14px 16px",
          fontSize: 14.5,
          color: "rgba(255,255,255,0.85)",
          lineHeight: 1.55,
          marginBottom: 16,
        }}
      >
        JSS 2A · Term 2 — 12 of 32 guardians have a balance older than 30 days.
      </div>
      {[
        "Tuition  ·  ₦820,000",
        "Boarding  ·  ₦310,000",
        "Books & materials  ·  ₦74,000",
        "Transport  ·  ₦36,000",
      ].map((opt) => (
        <div
          key={opt}
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 10,
            padding: "10px 14px",
            marginBottom: 8,
            fontSize: 14,
            color: "rgba(255,255,255,0.7)",
          }}
        >
          {opt}
        </div>
      ))}
      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <button
          style={{
            flex: 1,
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 10,
            padding: "11px",
            color: "rgba(255,255,255,0.7)",
            fontSize: 13,
          }}
        >
          Send reminders
        </button>
        <button
          style={{
            flex: 1,
            background: "#F2F2EF",
            border: "none",
            borderRadius: 10,
            padding: "11px",
            color: "#0A0A0A",
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          Record payment
        </button>
      </div>
    </div>
  );
}

export function ResultsMockup() {
  return (
    <div
      style={{
        background: "#FBFAF6",
        borderRadius: 16,
        padding: "28px 32px",
        color: "#0A0A0A",
        width: 520,
        maxWidth: "100%",
      }}
    >
      <div style={{ fontSize: 12, letterSpacing: 1.8, color: "rgba(0,0,0,0.5)", marginBottom: 6, fontWeight: 600 }}>
        TERM 2 · REPORT CARD
      </div>
      <div style={{ fontSize: 16, fontWeight: 500, lineHeight: 1.55, marginBottom: 18 }}>
        Adaeze Okonkwo · JSS 2A — 74% average, 4th of 32.
      </div>
      <div
        style={{
          background: "rgba(239,68,68,0.08)",
          border: "1px solid rgba(239,68,68,0.25)",
          borderRadius: 10,
          padding: "10px 14px",
          marginBottom: 10,
          fontSize: 14,
          color: "#B91C1C",
          display: "flex",
          alignItems: "center",
          gap: 10,
          textDecoration: "line-through",
        }}
      >
        <span style={{ fontWeight: 700 }}>Last term ·</span> 68% average
      </div>
      <div
        style={{
          background: "rgba(34,197,94,0.08)",
          border: "1px solid rgba(34,197,94,0.3)",
          borderRadius: 10,
          padding: "10px 14px",
          marginBottom: 18,
          fontSize: 14,
          color: "#15803D",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span style={{ fontWeight: 700 }}>This term ·</span> 74% average (+6)
      </div>
      <div style={{ fontSize: 12, letterSpacing: 1.5, color: "rgba(0,0,0,0.5)", marginBottom: 6, fontWeight: 600 }}>
        SUBJECT BREAKDOWN
      </div>
      <p style={{ fontSize: 14, color: "rgba(0,0,0,0.7)", lineHeight: 1.6, margin: 0 }}>
        Maths 78 · English 71 · Basic Science 76 · Social Studies 74 · French 69 · Computer 81.
        Form teacher: steady term, strongest in Computer and Basic Science.
      </p>
      <div style={{ marginTop: 18, fontSize: 13, color: "#2E6F5A", fontWeight: 600 }}>
        Open full report card →
      </div>
    </div>
  );
}

export function InsightsMockup() {
  const data = [
    { sub: "JSS 1", scores: [72, 75, 79, 84] },
    { sub: "JSS 2", scores: [61, 68, 74, 84] },
    { sub: "JSS 3", scores: [80, 79, 77, 81] },
    { sub: "SS 1", scores: [58, 57, 54, 52] },
    { sub: "SS 2", scores: [69, 72, 76, 80] },
  ];
  const max = 100;
  return (
    <div
      style={{
        background: "#FBFAF6",
        borderRadius: 16,
        padding: "28px 32px",
        color: "#0A0A0A",
        width: 560,
        maxWidth: "100%",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
        <div>
          <div style={{ fontSize: 12, letterSpacing: 1.8, color: "rgba(0,0,0,0.5)", marginBottom: 4, fontWeight: 600 }}>
            TERM 1 → TERM 4 · FEES COLLECTED
          </div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>Collections by class</div>
        </div>
        <div style={{ display: "flex", gap: 10, fontSize: 11, color: "rgba(0,0,0,0.55)" }}>
          {["T1", "T2", "T3", "T4"].map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {data.map((row) => (
          <div key={row.sub} style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 78, fontSize: 13, fontWeight: 500 }}>{row.sub}</div>
            <div style={{ flex: 1, display: "flex", gap: 4, height: 22 }}>
              {row.scores.map((s, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    background: "#1F4D3E",
                    opacity: 0.35 + (i / 4) * 0.55,
                    borderRadius: 4,
                    height: `${(s / max) * 100}%`,
                    alignSelf: "flex-end",
                  }}
                />
              ))}
            </div>
            <div style={{ width: 36, fontSize: 13, fontVariantNumeric: "tabular-nums", textAlign: "right", fontWeight: 600 }}>
              {row.scores[row.scores.length - 1]}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          marginTop: 22,
          padding: "12px 14px",
          background: "rgba(34,197,94,0.08)",
          border: "1px solid rgba(34,197,94,0.25)",
          borderRadius: 10,
          fontSize: 13,
          color: "#15803D",
          lineHeight: 1.5,
        }}
      >
        <strong>Pattern · </strong>JSS 2 collections up 23 points since term 1. SS 1 is slipping — 18
        balances over 60 days.
      </div>
    </div>
  );
}

export function TimetableMockup() {
  return (
    <div
      style={{
        background: "#0F1413",
        borderRadius: 16,
        padding: "20px 24px",
        color: "#E2E8E4",
        width: 580,
        maxWidth: "100%",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: 13.5,
        lineHeight: 1.65,
        border: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <span key={c} style={{ width: 11, height: 11, borderRadius: "50%", background: c, opacity: 0.55 }} />
        ))}
      </div>
      <div style={{ color: "rgba(255,255,255,0.55)" }}>
        Reading staffing and rooms<span style={{ opacity: 0.4 }}>...</span>
      </div>
      <div>* 24 classes · 38 teachers · 12 rooms</div>
      <div>* 6 periods a day · double periods allowed</div>
      <br />
      <div style={{ color: "rgba(255,255,255,0.55)" }}>Building timetable...</div>
      <div style={{ color: "#9FD9C0" }}>✓ Mathematics: 6 periods placed</div>
      <div style={{ color: "#9FD9C0" }}>✓ English: 5 periods placed</div>
      <div style={{ color: "#9FD9C0" }}>✓ Basic Science: 4 periods placed</div>
      <div style={{ color: "#9FD9C0" }}>✓ Social Studies: 3 periods placed</div>
      <div style={{ color: "#9FD9C0" }}>✓ French: 3 periods placed</div>
      <br />
      <div style={{ color: "rgba(255,255,255,0.55)" }}>Checking teacher and room clashes...</div>
      <div style={{ color: "rgba(255,255,255,0.55)" }}>Balancing free periods across staff...</div>
      <br />
      <div>
        Timetable ready · <span style={{ color: "#9FD9C0" }}>jss2-term2-timetable.pdf</span>
      </div>
      <div style={{ color: "rgba(255,255,255,0.55)" }}>Publish to staff portal? <span style={{ color: "#9FD9C0" }}>(y/N)</span></div>
    </div>
  );
}

export function CapContent({ k }: { k: CapKey }) {
  if (k === "records") {
    return (
      <div style={{ display: "flex", gap: 40, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <PromptCard
          prompt="Pull up Adaeze Okonkwo's record for this term. Show attendance, fees balance and last term's result."
          attachments={[
            { name: "Admissions register", meta: "2.1 mb", ext: "pdf" },
            { name: "Student handbook", meta: "1.2 mb", ext: "pdf" },
          ]}
        />
        <RecordsMockup />
      </div>
    );
  }
  if (k === "attendance") {
    return (
      <div style={{ display: "flex", gap: 40, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <AttendanceMockup />
        <PromptCard prompt="Mark today's JSS 2A register and flag everyone under 80% attendance this term." />
      </div>
    );
  }
  if (k === "fees") {
    return (
      <div style={{ display: "flex", gap: 40, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <FeesMockup />
        <PromptCard prompt="Send term 2 reminders to every guardian with a balance over 30 days, then log payments as they come in." />
      </div>
    );
  }
  if (k === "results") {
    return (
      <div style={{ display: "flex", gap: 40, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <PromptCard prompt="Compile JSS 2A report cards for term 2, with subject positions and form-teacher comments." />
        <ResultsMockup />
      </div>
    );
  }
  if (k === "insights") {
    return (
      <div style={{ display: "flex", gap: 40, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <InsightsMockup />
        <PromptCard
          prompt="Compare fee collection and attendance across classes this term. Where are we slipping?"
          attachments={[{ name: "Term ledger", meta: "1 term", ext: "xlsx" }]}
        />
      </div>
    );
  }
  // timetable
  return (
    <div style={{ display: "flex", gap: 40, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
      <TimetableMockup />
      <PromptCard prompt="> noviin build the JSS 2 timetable for term 2 — 24 classes, 38 teachers, no clashes." />
    </div>
  );
}
