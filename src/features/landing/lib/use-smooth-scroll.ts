import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/features/landing/lib/gsap";

// ── SMOOTH SCROLL ─────────────────────────────────────────────────────────────
// Native wheel scrolling moves in raw notches: a mouse wheel or a fast trackpad
// flick can jump most of a screen in one frame, which makes the landing's long
// pinned hero feel like it lurches. Lenis lerps the real scroll position toward
// the requested one every frame, so every input is eased the same way.
//
//   lerp 0.08          a touch slower than Lenis' default 0.1 — smooth, but the
//                      page still stops shortly after the wheel does.
//   wheelMultiplier    big notches are trimmed, so one spin is a step not a leap.
//   touch left native  phone flick physics are already inertial; smoothing them
//                      again reads as lag on real devices.
//
// ScrollTrigger is driven off Lenis' scroll event and Lenis off GSAP's ticker,
// so pinned/scrubbed sections stay locked to the eased position.

export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const lenis = new Lenis({
      lerp: 0.08,
      wheelMultiplier: 0.85,
      touchMultiplier: 1,
      smoothWheel: true,
      autoRaf: false,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    // ScrollTrigger and Lenis share one clock; GSAP's lag smoothing would
    // otherwise skip frames and undo the easing on slow renders.
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, []);
}
