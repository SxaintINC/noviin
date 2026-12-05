import { playPop } from "@/features/landing/sections/footer/audio";
import { useEffect, useRef } from "react";
import { gsap } from "@/features/landing/lib/gsap";

export function GradeParticle({
  grade,
  color,
  pitch,
  seed,
  delay,
}: {
  grade: string;
  color: string;
  pitch: number;
  seed: number;
  delay: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Pseudo-random based on seed to avoid Math.random in render path
    const r = (n: number) => {
      const x = Math.sin(seed * 9301 + n * 49297) * 233280;
      return x - Math.floor(x);
    };

    const angle = (r(1) - 0.5) * Math.PI;
    const speed = 280 + r(2) * 320;
    const vx = Math.sin(angle) * speed;
    const vy0 = -Math.cos(angle) * speed * (0.7 + r(3) * 0.6);
    const g = 1100;
    const duration = 1.6 + r(4) * 0.7;
    const spin = (r(5) - 0.5) * 720;

    // Hidden until our turn comes up
    gsap.set(el, {
      xPercent: -50,
      yPercent: -50,
      x: 0,
      y: 0,
      scale: 0.2,
      opacity: 0,
      rotation: 0,
    });

    // At our scheduled emerge time: play THIS particle's pop, pop into view
    const popCall = gsap.delayedCall(delay, () => playPop(pitch));
    const appear = gsap.to(el, {
      scale: 1,
      opacity: 1,
      duration: 0.18,
      ease: "back.out(2.5)",
      delay,
    });

    const obj = { t: 0 };
    const motion = gsap.to(obj, {
      t: duration,
      duration,
      ease: "none",
      delay,
      onUpdate: () => {
        const t = obj.t;
        gsap.set(el, {
          x: vx * t,
          y: vy0 * t + 0.5 * g * t * t,
          rotation: spin * (t / duration),
        });
      },
    });
    const fade = gsap.to(el, {
      opacity: 0,
      duration: 0.5,
      delay: delay + duration - 0.5,
      ease: "power2.in",
    });

    return () => {
      popCall.kill();
      appear.kill();
      motion.kill();
      fade.kill();
    };
  }, [seed, delay, pitch]);

  return (
    <span
      ref={ref}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        fontWeight: 800,
        fontSize: 22,
        color,
        pointerEvents: "none",
        willChange: "transform, opacity",
        fontFamily: "inherit",
        letterSpacing: "-0.5px",
        textShadow: "0 2px 10px rgba(0,0,0,0.18)",
        zIndex: 10,
      }}
    >
      {grade}
    </span>
  );
}
