import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  GlobeHemisphereWest,
  Heart,
  Lightning,
  Target,
} from "@phosphor-icons/react";

import { Logo } from "@/components/kit";
import SpotlightFrames from "@/components/originkit/ui/SpotlightFrames";

gsap.registerPlugin(ScrollTrigger);

// ── PALETTE (matches the landing page) ────────────────────────────────────────
const INK = "#0A0A0A";
const GREEN = "#1F4D3E";
const GREEN_BRIGHT = "#2E6F5A";
const GREEN_WASH = "#E4EDD9";
const PAPER = "#F2F2EF";
const LINE = "rgba(0,0,0,0.12)";
const SERIF = "'Source Serif 4', 'Iowan Old Style', Georgia, serif";

const TEAM = [
  {
    name: "Darlington Ajaezo",
    role: "Founder & CEO",
    note: "Building the operating system for African schools.",
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Adaeze Okafor",
    role: "Head of Product",
    note: "Turns complex school workflows into calm, simple tools.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Tunde Bakare",
    role: "Engineering Lead",
    note: "Makes the platform fast, resilient, and secure.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Ngozi Eze",
    role: "Customer Success",
    note: "Every school gets a real partner, not a helpdesk.",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Chidi Nwosu",
    role: "Data & Insights",
    note: "Helping headteachers see their school clearly.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Zainab Bello",
    role: "Design Lead",
    note: "Crafts interfaces teachers actually enjoy using.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85",
  },
];

const VALUES = [
  {
    icon: <Target size={22} weight="duotone" />,
    title: "Built for reality",
    body: "We design for the classrooms, timetables and term calendars schools actually run — not an idealized version.",
  },
  {
    icon: <Lightning size={22} weight="duotone" />,
    title: "Fast by default",
    body: "Reports that took weeks should take an afternoon. Speed is a feature, not an afterthought.",
  },
  {
    icon: <Heart size={22} weight="duotone" />,
    title: "People first",
    body: "Behind every data point is a student, a teacher and a parent. We never lose sight of that.",
  },
  {
    icon: <GlobeHemisphereWest size={22} weight="duotone" />,
    title: "Made for Africa",
    body: "Built here, for our schools — resilient to real connectivity and shaped by real curriculum.",
  },
];

const STATS = [
  { value: 500, suffix: "+", label: "Schools" },
  { value: 120, suffix: "k", label: "Students" },
  { value: 14, suffix: "", label: "Countries" },
  { value: 98, suffix: "%", label: "Retention" },
];

export function AboutFeature() {
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance
      gsap.from(".ab-hero-line", {
        yPercent: 110,
        duration: 1,
        stagger: 0.12,
        ease: "power4.out",
      });
      gsap.from(".ab-hero-sub", { opacity: 0, y: 20, duration: 0.8, delay: 0.4 });

      // Scroll reveals
      gsap.utils.toArray<HTMLElement>(".ab-reveal").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 40,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // Stat counters
      gsap.utils.toArray<HTMLElement>(".ab-stat-num").forEach((el) => {
        const target = Number(el.dataset.value ?? "0");
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 2,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = Math.round(obj.v) + (el.dataset.suffix ?? "");
          },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={root}
      style={{
        background: PAPER,
        color: INK,
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* ── NAV ── */}
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: "rgba(242,242,239,0.86)",
          backdropFilter: "blur(14px)",
          borderBottom: `1px solid ${LINE}`,
          padding: "18px 40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{ border: "none", background: "none", padding: 0, cursor: "pointer" }}
          aria-label="Noviin home"
        >
          <Logo size={15} color={INK} />
        </button>
        <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
          <button
            onClick={() => navigate("/login")}
            style={{
              background: "none",
              border: "none",
              fontFamily: "inherit",
              fontSize: 14,
              fontWeight: 600,
              color: INK,
              cursor: "pointer",
            }}
          >
            Log in
          </button>
          <button
            onClick={() => navigate("/signup")}
            style={{
              background: GREEN,
              border: "none",
              borderRadius: "var(--radius-control)",
              padding: "10px 20px",
              fontFamily: "inherit",
              fontSize: 14,
              fontWeight: 600,
              color: "#FCFCFA",
              cursor: "pointer",
            }}
          >
            Get started
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <header
        style={{
          minHeight: "78vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px 6vw 60px",
          position: "relative",
        }}
      >
        <div
          className="ab-hero-sub"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: GREEN_BRIGHT,
            marginBottom: 28,
          }}
        >
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: GREEN }} />
          About Noviin
        </div>
        <h1
          style={{
            fontFamily: SERIF,
            fontSize: "clamp(48px, 8.5vw, 128px)",
            fontWeight: 500,
            lineHeight: 0.98,
            letterSpacing: "-2px",
            margin: 0,
            maxWidth: 1100,
          }}
        >
          <span style={{ display: "block", overflow: "hidden" }}>
            <span className="ab-hero-line" style={{ display: "block" }}>
              We're building the
            </span>
          </span>
          <span style={{ display: "block", overflow: "hidden" }}>
            <span className="ab-hero-line" style={{ display: "block", color: GREEN, fontStyle: "italic" }}>
              school day, reimagined.
            </span>
          </span>
        </h1>
        <div className="ab-hero-sub" style={{ maxWidth: 560, marginTop: 36 }}>
          <p style={{ fontSize: 19, lineHeight: 1.6, color: "rgba(0,0,0,0.6)", margin: 0 }}>
            A team of builders, educators and designers making one ambitious idea real: every
            African school deserves software that feels this good.
          </p>
        </div>
      </header>

      {/* ── MISSION ── */}
      <section
        className="ab-reveal"
        style={{
          background: GREEN,
          color: "#F2F2EF",
          padding: "110px 6vw",
          display: "grid",
          gridTemplateColumns: "1fr 1.4fr",
          gap: 60,
          alignItems: "start",
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase", opacity: 0.7 }}>
          Our mission
        </div>
        <div>
          <h2 style={{ fontFamily: SERIF, fontSize: "clamp(30px, 4vw, 56px)", fontWeight: 500, lineHeight: 1.15, margin: 0 }}>
            Schools do the hardest job in the world. The tools they use should never get in the way.
          </h2>
          <p style={{ fontSize: 18, lineHeight: 1.7, opacity: 0.8, maxWidth: 640, marginTop: 28 }}>
            Noviin brings enrolment, attendance, grading, fees and communication into one calm,
            connected workspace — so school leaders can spend less time on admin and more time on
            students.
          </p>
        </div>
      </section>

      {/* ── STATS ── */}
      <section
        style={{
          padding: "90px 6vw",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 24,
          borderBottom: `1px solid ${LINE}`,
        }}
      >
        {STATS.map((s, i) => (
          <div key={i} className="ab-reveal" style={{ textAlign: "center" }}>
            <div
              className="ab-stat-num"
              data-value={s.value}
              data-suffix={s.suffix}
              style={{
                fontFamily: SERIF,
                fontSize: "clamp(56px, 7vw, 96px)",
                fontWeight: 500,
                lineHeight: 1,
                color: GREEN,
              }}
            >
              0{s.suffix}
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "rgba(0,0,0,0.5)", marginTop: 10 }}>
              {s.label}
            </div>
          </div>
        ))}
      </section>

      {/* ── TEAM (SpotlightFrames) ── */}
      <section style={{ padding: "110px 0 60px" }}>
        <div className="ab-reveal" style={{ padding: "0 6vw", marginBottom: 56 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase", color: GREEN_BRIGHT, marginBottom: 20 }}>
            The people
          </div>
          <h2 style={{ fontFamily: SERIF, fontSize: "clamp(40px, 6vw, 80px)", fontWeight: 500, lineHeight: 1.05, margin: 0, letterSpacing: "-1px" }}>
            Meet the team behind Noviin
          </h2>
          <p style={{ fontSize: 18, color: "rgba(0,0,0,0.6)", maxWidth: 560, marginTop: 20, lineHeight: 1.6 }}>
            Educators, engineers and designers — hover across the strip to meet the people building
            the future of school administration.
          </p>
        </div>

        <div
          className="ab-reveal"
          style={{
            width: "calc(100% - 12vw)",
            margin: "0 auto",
            height: "clamp(360px, 52vw, 620px)",
            borderRadius: "var(--radius-card)",
            overflow: "hidden",
            boxShadow: "0 30px 80px rgba(30,35,20,0.12)",
          }}
        >
          <SpotlightFrames
            images={TEAM.map((m) => ({ image: m.image }))}
            background={INK}
            startIndex={2}
            panel={{ height: 620, radius: 0, dim: 4 }}
            track={{ collapsedWidth: 90, expandedWidth: 460, gap: 3 }}
            selector={{ box: true, lines: true, color: "#FFFFFF", thickness: 2, lineLength: 900 }}
            trigger="auto"
          />
        </div>

        {/* Team captions */}
        <div
          className="ab-reveal"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 20,
            padding: "40px 6vw 0",
          }}
        >
          {TEAM.map((m, i) => (
            <div key={i} style={{ borderTop: `1px solid ${LINE}`, paddingTop: 18 }}>
              <div style={{ fontSize: 17, fontWeight: 700 }}>{m.name}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: GREEN_BRIGHT, marginTop: 4 }}>{m.role}</div>
              <div style={{ fontSize: 14, color: "rgba(0,0,0,0.55)", marginTop: 8, lineHeight: 1.5 }}>{m.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── VALUES ── */}
      <section style={{ padding: "100px 6vw" }}>
        <div className="ab-reveal" style={{ marginBottom: 52 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase", color: GREEN_BRIGHT, marginBottom: 20 }}>
            What we believe
          </div>
          <h2 style={{ fontFamily: SERIF, fontSize: "clamp(38px, 5.5vw, 72px)", fontWeight: 500, lineHeight: 1.08, margin: 0, letterSpacing: "-1px" }}>
            Principles we build by
          </h2>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 1,
            background: LINE,
            border: `1px solid ${LINE}`,
            borderRadius: "var(--radius-card)",
            overflow: "hidden",
          }}
        >
          {VALUES.map((v, i) => (
            <div
              key={i}
              className="ab-reveal"
              style={{ background: PAPER, padding: "40px 36px" }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: GREEN_WASH,
                  color: GREEN,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 22,
                }}
              >
                {v.icon}
              </div>
              <h3 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 10px" }}>{v.title}</h3>
              <p style={{ fontSize: 16, color: "rgba(0,0,0,0.6)", lineHeight: 1.6, margin: 0 }}>{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section
        className="ab-reveal"
        style={{
          margin: "0 6vw 100px",
          background: INK,
          color: "#F2F2EF",
          borderRadius: 28,
          padding: "90px 8%",
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: SERIF, fontSize: "clamp(38px, 5.5vw, 72px)", fontWeight: 500, lineHeight: 1.1, margin: 0, letterSpacing: "-1px" }}>
          Come build the future of schooling with us.
        </div>
        <p style={{ fontSize: 18, opacity: 0.7, maxWidth: 520, margin: "20px auto 32px", lineHeight: 1.6 }}>
          Whether you run a school or build software, there's a place for you here.
        </p>
        <button
          onClick={() => navigate("/signup")}
          style={{
            background: "#F2F2EF",
            color: INK,
            border: "none",
            borderRadius: "var(--radius-control)",
            padding: "15px 30px",
            fontFamily: "inherit",
            fontSize: 16,
            fontWeight: 600,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          Get started with Noviin <ArrowUpRight size={18} weight="bold" />
        </button>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ padding: "40px 6vw 60px", borderTop: `1px solid ${LINE}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <Logo size={15} color={INK} />
        </div>
        <p style={{ fontSize: 14, color: "rgba(0,0,0,0.5)", maxWidth: 360, lineHeight: 1.7 }}>
          The school workspace for Africa. Built with care in Lagos.
        </p>
        <div style={{ display: "flex", gap: 24, marginTop: 24, fontSize: 14, fontWeight: 600 }}>
          <button onClick={() => navigate("/")} style={footerLink}>Home</button>
          <button onClick={() => navigate("/login")} style={footerLink}>Sign in</button>
          <button onClick={() => navigate("/signup")} style={footerLink}>Get started</button>
        </div>
      </footer>
    </div>
  );
}

const footerLink: React.CSSProperties = {
  background: "none",
  border: "none",
  padding: 0,
  fontFamily: "inherit",
  fontSize: 14,
  fontWeight: 600,
  color: INK,
  cursor: "pointer",
};
