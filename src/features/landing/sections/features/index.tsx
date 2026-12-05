import { BURGUNDY, FEATURE_CREAM, FEATURE_SERIF, FEATURE_TILES } from "@/features/landing/sections/features/data";
import { useEffect, useRef } from "react";
import { gsap } from "@/features/landing/lib/gsap";
import type { FeatureTile } from "@/features/landing/sections/features/data";

function FeatureCard({ tile }: { tile: FeatureTile }) {
  return (
    <figure
      className="r-feature-card"
      style={{
        margin: 0,
        width: tile.w,
        aspectRatio: `${tile.ar}`,
        rotate: `${tile.rot}deg`,
      }}
    >
      <img src={tile.src} alt="" loading="lazy" decoding="async" />
      {tile.tag && <span className="r-feature-tag">{tile.tag}</span>}
    </figure>
  );
}

export function Features() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // The collage only exists above the phone breakpoint
      if (!window.matchMedia("(min-width: 901px)").matches) return;

      const tiles = gsap.utils.toArray<HTMLElement>("[data-feature-tile]", section);

      gsap.from(tiles, {
        opacity: 0,
        y: 96,
        scale: 0.92,
        duration: 1.1,
        ease: "power3.out",
        stagger: { each: 0.085, from: "center" },
        scrollTrigger: { trigger: section, start: "top 72%", once: true },
        onComplete: () => {
          // Slow, offset drift so the field never feels static
          tiles.forEach((el, i) => {
            const depth = Number(el.dataset.depth ?? 1);
            gsap.to(el, {
              y: (i % 2 === 0 ? -1 : 1) * 14 * depth,
              duration: 5.5 + (i % 4) * 1.1,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
            });
          });
        },
      });

      // Depth: nearer cards travel further as the section passes
      tiles.forEach((el) => {
        gsap.to(el, {
          yPercent: -6 - Number(el.dataset.depth ?? 1) * 5,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="r-features"
      style={{
        position: "relative",
        height: "100vh",
        minHeight: 720,
        display: "flex",
        flexDirection: "column",
        background: BURGUNDY,
        color: FEATURE_CREAM,
        overflow: "hidden",
      }}
    >
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(120% 85% at 50% 4%, rgba(255,214,196,0.12) 0%, rgba(255,214,196,0) 58%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 4,
          padding: "clamp(70px, 12vh, 128px) var(--nv-gutter) 0",
          textAlign: "center",
        }}
      >
        <div
          data-reveal="rise"
          style={{
            fontSize: 11,
            letterSpacing: 2.6,
            fontWeight: 600,
            textTransform: "uppercase",
            color: "rgba(247,235,229,0.55)",
            marginBottom: 20,
          }}
        >
          ◢ Features
        </div>
        <h2
          data-reveal-lines
          style={{
            margin: 0,
            fontFamily: FEATURE_SERIF,
            fontWeight: 500,
            fontSize: "clamp(38px, 5.2vw, 76px)",
            lineHeight: 1.02,
            letterSpacing: "-1.8px",
            color: FEATURE_CREAM,
          }}
        >
          Built around the school day.
        </h2>
        <p
          data-reveal="rise"
          style={{
            maxWidth: 540,
            margin: "22px auto 0",
            fontSize: "clamp(14px, 1.15vw, 17px)",
            lineHeight: 1.58,
            color: "rgba(247,235,229,0.66)",
          }}
        >
          Noviin runs enrolment, attendance, fees and reports from a single
          connected record — so every term starts on time and nothing gets lost
          between the office and the classroom.
        </p>
      </div>

      <div
        className="r-features-collage"
        style={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          maxWidth: 1560,
          height: "min(52vh, 600px)",
          margin: "auto auto clamp(20px, 5vh, 48px)",
        }}
      >
        {/* The slot owns the placement + tilt; the card inside is what GSAP
            animates, so the two never fight over `transform`. */}
        {FEATURE_TILES.map((tile, i) => (
          <div
            key={tile.src}
            className="r-feature-slot"
            style={{
              left: `${tile.x}%`,
              top: `${tile.y}%`,
              width: `calc(${tile.w}px * var(--feature-scale))`,
              rotate: `${tile.rot}deg`,
              translate: "-50% -50%",
              zIndex: i,
            }}
          >
            <figure
              data-feature-tile
              data-depth={tile.depth}
              className="r-feature-card"
              style={{ width: "100%", aspectRatio: `${tile.ar}` }}
            >
              <img src={tile.src} alt="" loading="lazy" decoding="async" />
              {tile.tag && <span className="r-feature-tag">{tile.tag}</span>}
            </figure>
          </div>
        ))}
      </div>

      <div className="r-feature-marquee" style={{ position: "relative", zIndex: 3 }}>
        {[FEATURE_TILES, [...FEATURE_TILES].reverse()].map((row, rowIndex) => (
          <div
            key={rowIndex}
            className="r-feature-track"
            data-reverse={rowIndex === 1 ? "true" : undefined}
          >
            {[...row, ...row].map((tile, i) => (
              <FeatureCard key={`${rowIndex}-${i}`} tile={tile} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
