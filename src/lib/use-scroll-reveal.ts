// ── SCROLL REVEAL ─────────────────────────────────────────────────────────────
// Adds `.is-visible` to every `.nx-reveal` element the first time it crosses
// into the viewport, so long pages settle in as the user reads instead of
// animating everything at once on mount. Cleans itself up on unmount.
//
// Reduced-motion users (and browsers without IntersectionObserver) get the
// final state immediately — no waiting, no movement.

import { useEffect } from "react";

export function useScrollReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".nx-reveal"));
    if (!nodes.length) return;

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      // A touch of bottom margin so the reveal starts just before the element
      // is fully on screen — it never pops in already visible.
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);
}
