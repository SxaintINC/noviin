import { ensureAudioCtx, WAEC_GRADES } from "@/features/landing/sections/footer/audio";
import { GradeParticle } from "@/features/landing/sections/footer/GradeParticle";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/features/landing/lib/gsap";

export function Keycap({
  symbol,
  rotate,
  pos,
  delay,
  burst = false,
  onActivate,
}: {
  symbol: React.ReactNode;
  rotate: string;
  pos: React.CSSProperties;
  delay: number;
  burst?: boolean;
  onActivate: () => void;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const [particles, setParticles] = useState<
    { id: number; grade: string; color: string; pitch: number; seed: number; delay: number }[]
  >([]);
  const nextId = useRef(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(btn.current, {
        y: "+=14",
        duration: 3 + delay,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay,
      });
    });
    return () => ctx.revert();
  }, [delay]);

  const press = () => {
    gsap.to(btn.current, {
      scale: 0.88,
      duration: 0.1,
      ease: "power2.out",
      onComplete: () => {
        gsap.to(btn.current, { scale: 1, duration: 0.55, ease: "elastic.out(1, 0.45)" });
      },
    });

    if (burst) {
      // Slight shake — quick lateral jitter that decays
      gsap.timeline()
        .to(btn.current, { x: -5, duration: 0.035, ease: "none" })
        .to(btn.current, { x: 5, duration: 0.04, ease: "none" })
        .to(btn.current, { x: -4, duration: 0.04, ease: "none" })
        .to(btn.current, { x: 3, duration: 0.04, ease: "none" })
        .to(btn.current, { x: -2, duration: 0.04, ease: "none" })
        .to(btn.current, { x: 0, duration: 0.08, ease: "power2.out" });

      // Wake the AudioContext on this user gesture so per-particle pops can fire
      ensureAudioCtx();

      // Haptic kick on supported devices (mobile mostly)
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(22);
      }

      // ~14 particles emerging over ~1s, with an early-biased curve so the
      // first few come fast (the "pop") then a tapering tail.
      const COUNT = 14;
      const created = Array.from({ length: COUNT }, (_, i) => {
        const g = WAEC_GRADES[Math.floor(Math.random() * WAEC_GRADES.length)];
        return {
          id: nextId.current++,
          grade: g.label,
          color: g.color,
          pitch: g.pitch,
          seed: Math.floor(Math.random() * 1e6),
          delay: Math.pow(i / COUNT, 0.85) * 1.0 + Math.random() * 0.05,
        };
      });
      setParticles((prev) => [...prev, ...created]);
      // Allow time for delays + physics duration + fade-out before unmounting
      window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !created.find((c) => c.id === p.id)));
      }, 4500);
    }

    onActivate();
  };

  // Tuned for a LIGHT footer: cap reads white with cool shadow + soft glow.
  const baseShadow = [
    "0 28px 50px rgba(20,30,55,0.16)",
    "0 10px 22px rgba(20,30,55,0.12)",
    "inset 0 2px 0 rgba(255,255,255,1)",
    "inset 0 -3px 0 rgba(0,0,0,0.05)",
    "inset -2px 0 0 rgba(0,0,0,0.03)",
    "0 0 50px rgba(99,140,180,0.15)",
  ].join(", ");
  const hoverShadow = [
    "0 40px 70px rgba(20,30,55,0.22)",
    "0 14px 30px rgba(20,30,55,0.15)",
    "inset 0 2px 0 rgba(255,255,255,1)",
    "inset 0 -3px 0 rgba(0,0,0,0.05)",
    "inset -2px 0 0 rgba(0,0,0,0.03)",
    "0 0 90px rgba(46,111,90,0.25)",
  ].join(", ");

  return (
    <div style={{ position: "absolute", width: 140, height: 140, perspective: 900, ...pos }}>
      {particles.map((p) => (
        <GradeParticle
          key={p.id}
          grade={p.grade}
          color={p.color}
          pitch={p.pitch}
          seed={p.seed}
          delay={p.delay}
        />
      ))}
      <button
        ref={btn}
        onClick={press}
        aria-label={burst ? "Drop the grades" : "Back to top"}
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 30,
          background:
            "linear-gradient(155deg, #FFFFFF 0%, #F2F2F4 55%, #E2E2E6 100%)",
          border: "1px solid rgba(255,255,255,0.95)",
          boxShadow: baseShadow,
          transform: `${rotate} translateZ(0)`,
          transformStyle: "preserve-3d",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 60,
          color: "#1F2A3A",
          fontWeight: 300,
          fontFamily: "inherit",
          padding: 0,
          willChange: "transform",
          transition: "box-shadow 0.3s ease",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.boxShadow = hoverShadow)}
        onMouseLeave={(e) => (e.currentTarget.style.boxShadow = baseShadow)}
      >
        {symbol}
      </button>
    </div>
  );
}
