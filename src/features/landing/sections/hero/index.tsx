import { BLACK, OFF_WHITE, GREEN, GREEN_TEXT, HERO_BG } from "@/features/landing/lib/palette";
import { SectionLabel } from "@/features/landing/sections/nav/SectionLabel";
import { VIDEOS, PANEL_Z, Z_FRONT, Z_BACK, TRACE_Y, BITS } from "@/features/landing/sections/hero/data";
import { StageBlock, Heading, Body, LogoStrip } from "@/features/landing/sections/hero/parts";
import { ArrowButton } from "@/features/landing/components/ArrowButton";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "@/features/landing/lib/gsap";

// ── SCROLL CHOREOGRAPHY ───────────────────────────────────────────────────────
// One video element morphs through 5 scroll-driven stages:
//   1. Hero (full-width, centered)
//   2. Applications  (right side, tilted +Y)
//   3. Reliable      (centered, face-on)
//   4. Data          (left side, tilted -Y)
//   5. Ninety        (small bracketed tile, parked left of the green statement)
// After stage 5, the sticky section ends and the page resumes (Latest, Footer).

export function Choreography() {
  const navigate = useNavigate();
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLVideoElement>(null);
  const brackets = useRef<HTMLDivElement>(null);
  const greenBlock = useRef<HTMLDivElement>(null);
  const greenH = useRef<HTMLHeadingElement>(null);
  const cue = useRef<HTMLButtonElement>(null);

  // Video pool: pick one at random on mount, then cycle to a different random
  // clip whenever the current one ends. videoIdx starts at -1 (sentinel) and
  // gets randomised inside useEffect to keep render pure.
  const videoEl = useRef<HTMLVideoElement>(null);
  const videoIdx = useRef(-1);

  useEffect(() => {
    if (!videoEl.current) return;
    videoIdx.current = Math.floor(Math.random() * VIDEOS.length);
    const src = VIDEOS[videoIdx.current];
    videoEl.current.src = src;
    videoEl.current.play().catch(() => {});
    if (edge.current) {
      edge.current.src = src;
      edge.current.play().catch(() => {});
    }
  }, []);

  const cycleVideo = () => {
    if (!videoEl.current) return;
    if (VIDEOS.length < 2) {
      videoEl.current.currentTime = 0;
      videoEl.current.play().catch(() => {});
      if (edge.current) {
        edge.current.currentTime = 0;
        edge.current.play().catch(() => {});
      }
      return;
    }
    let next = videoIdx.current;
    while (next === videoIdx.current) next = Math.floor(Math.random() * VIDEOS.length);
    videoIdx.current = next;
    const src = VIDEOS[next];
    videoEl.current.src = src;
    videoEl.current.play().catch(() => {});
    if (edge.current) {
      edge.current.src = src;
      edge.current.play().catch(() => {});
    }
  };

  // Each stage text wrapper
  const t1 = useRef<HTMLDivElement>(null);
  const t2 = useRef<HTMLDivElement>(null);
  const t3 = useRef<HTMLDivElement>(null);
  const t4 = useRef<HTMLDivElement>(null);
  const t5 = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Centre the video frame on its (left:50%, top:50%) anchor.
      // After this, animate `x` (pixels) — visual centre = viewport centre + x.
      // Small downward nudge so stage 1 sits below the nav with breathing room;
      // the actual height clamp lives on the CSS `width` itself (see JSX).
      // ≤900px (portrait tablets + phones) gets the stacked layout: push the
      // frame above centre so the dark hero text can sit below it on the
      // white hero background. Matches the .r-hero-text CSS breakpoint.
      const isStacked = window.matchMedia("(max-width: 900px)").matches;
      // The frame is positioned by its left/right/top anchors, so the scroll
      // timeline can drive x/y/scale from a zero transform.
      gsap.set(frame.current, { x: 0, y: 0 });
      gsap.set(cue.current, { opacity: 1 });

      // Initial: only stage 1 text visible
      gsap.set([t2.current, t3.current, t4.current, t5.current, greenBlock.current], { opacity: 0 });
      gsap.set(panels.current!.children, { opacity: 0 });
      gsap.set(brackets.current, { opacity: 0 });

      // The nav is fixed above the pinned stage, so its light/dark theme must
      // follow the stage's rendered background on every tick — including the
      // frames GSAP's scrub catches up on after the wheel stops. Reading the
      // actual colour keeps both colour changes on the exact same frame.
      let lastNavTheme: "light" | "dark" | null = null;
      const syncNavTheme = () => {
        if (!stage.current) return;
        const rgb = getComputedStyle(stage.current).backgroundColor.match(/[\d.]+/g);
        if (!rgb || rgb.length < 3) return;
        const lum =
          0.299 * Number(rgb[0]) + 0.587 * Number(rgb[1]) + 0.114 * Number(rgb[2]);
        const theme = lum > 128 ? "light" : "dark";
        if (theme !== lastNavTheme) {
          lastNavTheme = theme;
          window.dispatchEvent(new CustomEvent("noviin:nav-theme", { detail: theme }));
        }
      };

      const tl = gsap.timeline({
        onUpdate: syncNavTheme,
        scrollTrigger: {
          trigger: wrap.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          pin: stage.current,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: syncNavTheme,
        },
      });

      const VW = () => window.innerWidth;

      // ── Stage 1 → 2 ──────────────────────────────────────────────
      tl.addLabel("s1to2")
        .to(t1.current, { opacity: 0, y: -30, duration: 0.4 }, "s1to2")
        .to(cue.current, { opacity: 0, duration: 0.3 }, "s1to2")
        .to(stage.current, { background: BLACK, duration: 0.8, ease: "power2.inOut" }, "s1to2")
        .to(
          frame.current,
          {
            // Stacked (≤900px): the panel parks above the stacked copy
            // instead of sliding out to the side
            x: () => (isStacked ? 0 : VW() * 0.22),
            y: () => (isStacked ? -window.innerHeight * 0.3 : 0),
            scale: isStacked ? 0.4 : 0.42,
            rotateY: isStacked ? 0 : -32,
            rotateX: isStacked ? 0 : 6,
            rotateZ: isStacked ? 0 : -2,
            duration: 1,
            ease: "power2.inOut",
          },
          "s1to2"
        )
        .to(panels.current!.children, { opacity: 1, duration: 0.6, stagger: 0.05 }, "s1to2+=0.3")
        .fromTo(
          t2.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.6 },
          "s1to2+=0.5"
        );

      // hold stage 2
      tl.to({}, { duration: 0.6 });

      // ── Stage 2 → 3 ──────────────────────────────────────────────
      tl.addLabel("s2to3")
        .to(t2.current, { opacity: 0, y: -30, duration: 0.4 }, "s2to3")
        .to(
          frame.current,
          {
            x: 0,
            y: () => (isStacked ? -window.innerHeight * 0.26 : -window.innerHeight * 0.06),
            scale: isStacked ? 0.4 : 0.6,
            rotateY: isStacked ? 0 : 4,
            rotateX: isStacked ? 0 : 14,
            rotateZ: 0,
            duration: 1,
            ease: "power2.inOut",
          },
          "s2to3"
        )
        .fromTo(
          t3.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.6 },
          "s2to3+=0.5"
        );

      tl.to({}, { duration: 0.6 });

      // ── Stage 3 → 4 ──────────────────────────────────────────────
      tl.addLabel("s3to4")
        .to(t3.current, { opacity: 0, y: -30, duration: 0.4 }, "s3to4")
        .to(
          frame.current,
          {
            x: () => (isStacked ? 0 : -VW() * 0.22),
            y: () => (isStacked ? -window.innerHeight * 0.26 : 0),
            scale: isStacked ? 0.4 : 0.42,
            rotateY: isStacked ? 0 : -24,
            rotateX: isStacked ? 0 : 6,
            rotateZ: isStacked ? 0 : 2,
            duration: 1,
            ease: "power2.inOut",
          },
          "s3to4"
        )
        .fromTo(
          t4.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.6 },
          "s3to4+=0.5"
        );

      tl.to({}, { duration: 0.6 });

      // ── Stage 4 → 5 ──────────────────────────────────────────────
      tl.addLabel("s4to5")
        .to(t4.current, { opacity: 0, y: -30, duration: 0.4 }, "s4to5")
        .to(panels.current!.children, { opacity: 0, duration: 0.4 }, "s4to5")
        .to(
          frame.current,
          {
            x: () => (isStacked ? 0 : -VW() * 0.34),
            y: () => (isStacked ? -window.innerHeight * 0.26 : 0),
            scale: isStacked ? 0.34 : 0.2,
            rotateY: 0,
            rotateX: 0,
            rotateZ: 0,
            duration: 1,
            ease: "power2.inOut",
          },
          "s4to5"
        )
        .to(brackets.current, { opacity: 1, duration: 0.5 }, "s4to5+=0.4")
        .fromTo(
          greenBlock.current,
          { opacity: 0, x: 60 },
          { opacity: 1, x: 0, duration: 0.8, ease: "power2.out" },
          "s4to5+=0.4"
        )
        .fromTo(
          t5.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.6 },
          "s4to5+=0.5"
        );

      // Word-by-word color reveal on the 90% statement
      const words = greenH.current!.querySelectorAll<HTMLElement>(".gw");
      tl.fromTo(
        words,
        { color: "rgba(242,242,239,0.22)" },
        { color: "rgba(242,242,239,1)", stagger: 0.06, duration: 0.4, ease: "none" },
        "s4to5+=0.7"
      );

      // Correct theme for a restored scroll position (refresh mid-page).
      syncNavTheme();
    }, wrap);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={wrap} style={{ position: "relative", height: "500vh", background: HERO_BG }}>
      <div
        ref={stage}
        data-hero-stage
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
          background: HERO_BG,
          perspective: "1600px",
          perspectiveOrigin: "50% 50%",
        }}
      >
        {/* ── Stage Text: HERO (positioned to read alongside the big video) ── */}
        <div
          ref={t1}
          className="r-hero-text"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 8%",
            zIndex: 5,
            color: OFF_WHITE,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              maxWidth: 1040,
              textAlign: "center",
              pointerEvents: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                marginBottom: 18,
              }}
            >
              <span
                className="r-hero-eyebrow-tri"
                style={{
                  width: 0,
                  height: 0,
                  borderTop: `9px solid ${GREEN_TEXT}`,
                  borderLeft: "9px solid transparent",
                }}
              />
              <span
                className="r-hero-eyebrow"
                style={{ fontSize: 11, letterSpacing: 2.4, fontWeight: 600, color: "rgba(255,255,255,0.7)" }}
              >
                NOVIIN FOR SCHOOLS
              </span>
            </div>
            <h1
              style={{
                fontSize: "clamp(32px, 4.8vw, 76px)",
                fontWeight: 600,
                lineHeight: 1.04,
                letterSpacing: "-2.4px",
                margin: 0,
                marginBottom: 26,
                textWrap: "balance",
              }}
            >
              The school management system<br />schools actually trust.
            </h1>
            <button
              className="r-hero-cta"
              onClick={() => navigate("/signup")}
              style={{
                background: OFF_WHITE,
                border: "none",
                borderRadius: 999,
                padding: "12px 22px",
                color: "#0A0A0A",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              Get started ›
            </button>
          </div>
        </div>

        {/* ── Stage Text: APPLICATIONS (left of video) ── */}
        <StageBlock refEl={t2} side="left">
          <SectionLabel>Applications</SectionLabel>
          <Heading>School operations<br />that actually work.</Heading>
          <Body>
            Most rollouts fail in the first term, when admissions, fees,
            attendance and results all fall due. We set the system up, migrate
            the spreadsheets, and own the outcome.
          </Body>
          <ArrowButton>For Schools</ArrowButton>
          <LogoStrip />
        </StageBlock>

        {/* ── Stage Text: RELIABLE (below centered video) ── */}
        <div
          ref={t3}
          className="r-reliable-text"
          style={{
            position: "absolute",
            bottom: "8%",
            left: 0,
            right: 0,
            textAlign: "center",
            zIndex: 5,
            padding: "0 5%",
          }}
        >
          <h2
            style={{
              fontSize: "clamp(28px, 3vw, 44px)",
              fontWeight: 500,
              color: OFF_WHITE,
              letterSpacing: "-1.4px",
              lineHeight: 1.1,
              margin: 0,
              marginBottom: 16,
            }}
          >
            Running a school has no shortcuts.
          </h2>
          <p
            style={{
              fontSize: 15,
              color: "rgba(255,255,255,0.55)",
              lineHeight: 1.65,
              maxWidth: 600,
              margin: "0 auto",
            }}
          >
            Noviin covers the whole school day — student records, attendance,
            timetables, fees, results and guardian communication. One system,
            one source of truth. Your staff stay in the loop.
          </p>
        </div>

        {/* ── Stage Text: DATA (right of video) ── */}
        <StageBlock refEl={t4} side="right">
          <SectionLabel>Data</SectionLabel>
          <Heading>The data powering<br />the country's best schools.</Heading>
          <Body>
            Schools at the frontier run on Noviin. We source insights with
            precision (25% of admins hold advanced degrees in education) and
            deliver at the pace a school day demands.
          </Body>
          <ArrowButton>Explore Data Engine</ArrowButton>
        </StageBlock>

        {/* ── Stage 5: 90% GREEN BLOCK (right of the tiny video tile) ── */}
        <div
          ref={greenBlock}
          className="r-green-block"
          style={{
            position: "absolute",
            top: "50%",
            right: "5%",
            transform: "translateY(-50%)",
            width: "60%",
            maxWidth: 1000,
            background: GREEN,
            borderRadius: 18,
            padding: "60px 70px",
            color: OFF_WHITE,
            zIndex: 5,
          }}
        >
          <div ref={t5}>
            <h2
              ref={greenH}
              style={{
                fontSize: "clamp(36px, 4.6vw, 64px)",
                fontWeight: 500,
                letterSpacing: "-2px",
                lineHeight: 1.05,
                margin: 0,
              }}
            >
              {"90% of the country's leading schools run their school day on Noviin."
                .split(" ")
                .map((w, i) => (
                  <span
                    key={i}
                    className="gw"
                    style={{
                      marginRight: "0.25em",
                      fontWeight: w === "90%" ? 700 : 500,
                      display: "inline-block",
                    }}
                  >
                    {w}
                  </span>
                ))}
            </h2>
          </div>
        </div>

        {/* ── VIDEO FRAME (the morphing element) ── */}
        <div
          ref={frame}
          style={{
            position: "absolute",
            // Inset panel with rounded corners, matching the reference: a
            // narrow margin on both sides, a clear gap below the navbar, and
            // a height that runs to the bottom of the viewport.
            left: "clamp(12px, 2vw, 32px)",
            right: "clamp(12px, 2vw, 32px)",
            top: 100,
            height: "min(calc(100vh - 130px), 1050px)",
            minHeight: 360,
            transformOrigin: "center center",
            transformStyle: "preserve-3d",
            willChange: "transform",
            zIndex: 4,
          }}
        >
          {/* Layered glass planes: in front of AND behind the video */}
          <div
            ref={panels}
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              transformStyle: "preserve-3d",
            }}
          >
            {/* Parallel outline planes, same size, spaced along Z only */}
            {PANEL_Z.map((z) => {
              const front = z > 0;
              const depth = Math.abs(z) / 360;
              const isFrontMost = z === Z_FRONT;
              return (
                <div
                  key={z}
                  style={{
                    position: "absolute",
                    inset: 0,
                    transform: `translateZ(${z}px)`,
                    borderRadius: 22,
                    border: `1px solid rgba(255,255,255,${
                      front ? 0.65 - depth * 0.2 : 0.5 - depth * 0.2
                    })`,
                    background: front ? "rgba(255,255,255,0.008)" : "rgba(6,6,6,0.6)",
                    overflow: isFrontMost ? "hidden" : undefined,
                  }}
                >
                  {/* Contour lines live on the front-most plane, over the footage */}
                  {isFrontMost && (
                    <video
                      ref={edge}
                      muted
                      playsInline
                      autoPlay
                      loop
                      aria-hidden
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        filter: "url(#edge-detect)",
                        mixBlendMode: "screen",
                        pointerEvents: "none",
                      }}
                    />
                  )}
                </div>
              );
            })}

            {/* Dashed traces running along Z through every layer + start markers */}
            {TRACE_Y.map((y) => (
              <div key={`t${y}`}>
                <div
                  style={{
                    position: "absolute",
                    left: "5%",
                    top: `${y}%`,
                    width: Z_FRONT - Z_BACK,
                    height: 0,
                    borderTop: "1px dashed rgba(255,255,255,0.35)",
                    transformOrigin: "0 0",
                    transform: `translateZ(${Z_FRONT}px) rotateY(90deg)`,
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    left: "5%",
                    top: `${y}%`,
                    transform: `translateZ(${Z_FRONT}px) translate(-50%, -50%)`,
                    fontSize: 9,
                    color: "rgba(255,255,255,0.7)",
                  }}
                >
                  ▽
                </span>
              </div>
            ))}

            {/* Binary labels on the back plane */}
            {BITS.map(([x, y, v, z], i) => (
              <span
                key={i}
                style={{
                  position: "absolute",
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: `translateZ(${z}px)`,
                  color: "rgba(255,255,255,0.3)",
                  fontSize: 10,
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  letterSpacing: 1,
                }}
              >
                {v}
              </span>
            ))}
          </div>

          {/* The video itself — a clean rounded panel with no bezel around it,
              the way the reference site presents its hero media */}
          <div
            className="r-media"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 20,
              overflow: "hidden",
              background: BLACK,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                position: "relative",
              }}
            >
              <video
                ref={videoEl}
                autoPlay
                muted
                playsInline
                onEnded={cycleVideo}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "brightness(0.92) saturate(1.05)",
                }}
              />
              {/* gradient overlay so text on stage 1 stays readable */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(115% 100% at 50% 48%, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.30) 55%, rgba(0,0,0,0.62) 100%)",
                  pointerEvents: "none",
                }}
              />
            </div>
          </div>

          {/* Stage-5 corner brackets */}
          <div ref={brackets} style={{ position: "absolute", inset: -6, pointerEvents: "none" }}>
            {[
              { t: 0, l: 0 },
              { t: 0, r: 0 },
              { b: 0, l: 0 },
              { b: 0, r: 0 },
            ].map((p, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  width: 90,
                  height: 90,
                  border: "2px solid rgba(255,255,255,0.95)",
                  borderRadius: 6,
                  ...p,
                }}
              />
            ))}
          </div>

          {/* Scroll cue sits on the media panel itself, like the reference */}
          <button
            ref={cue}
            className="r-hero-scroll"
            onClick={() =>
              window.scrollTo({ top: window.innerHeight * 0.85, behavior: "smooth" })
            }
            aria-label="Scroll to the next section"
            style={{
              position: "absolute",
              right: 22,
              bottom: 110,
              width: 46,
              height: 46,
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.35)",
              background: "rgba(0,0,0,0.28)",
              backdropFilter: "blur(10px)",
              color: OFF_WHITE,
              fontSize: 18,
              lineHeight: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              zIndex: 6,
            }}
          >
            ↓
          </button>
        </div>
      </div>
    </section>
  );
}
