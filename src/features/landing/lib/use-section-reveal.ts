import { useEffect } from "react";
import { gsap, ScrollTrigger, SplitText } from "@/features/landing/lib/gsap";

// ── SECTION REVEALS ───────────────────────────────────────────────────────────
// One shared reveal pass in the spirit of afternow.co:
//
//   [data-reveal="rise"]   content lifts 120px into place while the opacity
//                          snaps in fast (0.3s), then a long power2.out tail
//                          (0.8s) settles the position. Batched entries stagger
//                          0.15s apart so a group reads as one gesture.
//   [data-reveal="fade"]   slow 0.8s opacity-only fade, same stagger.
//   [data-reveal="clip"]   media panels open from the centre with a rounded
//                          clip-path wipe (inset 50% → 0%, 0.8s power3.inOut),
//                          then drop the clip so hover/zoom is untouched.
//   [data-reveal-lines]    headings split into masked lines that rise from
//                          behind their own baseline, 0.9s, 0.09s stagger.
//
// Every trigger fires once, at "top 85%", and the whole thing is skipped for
// prefers-reduced-motion so content stays static and visible.

const EASE = "power2.out";
const START = "top 85%";
const RISE = 120;

export function useSectionReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const splits: SplitText[] = [];
    let ctx: gsap.Context | undefined;
    let cancelled = false;

    const lines = gsap.utils.toArray<HTMLElement>("[data-reveal-lines]");
    const rise = gsap.utils.toArray<HTMLElement>('[data-reveal="rise"]');
    const fade = gsap.utils.toArray<HTMLElement>('[data-reveal="fade"]');
    const clips = gsap.utils.toArray<HTMLElement>('[data-reveal="clip"]');

    // Hide before the first paint so nothing flashes in its final position.
    gsap.set(lines, { autoAlpha: 0 });
    gsap.set(rise, { autoAlpha: 0, y: RISE });
    gsap.set(fade, { autoAlpha: 0 });
    gsap.set(clips, { clipPath: "inset(50% round 26px)" });

    const init = () => {
      if (cancelled) return;

      ctx = gsap.context(() => {
        // Headings: mask each line and slide it up from underneath itself.
        lines.forEach((el) => {
          const split = new SplitText(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            linesClass: "r-reveal-line",
            onSplit: (self) => {
              const tween = gsap.from(self.lines, {
                yPercent: 110,
                duration: 0.9,
                ease: EASE,
                stagger: 0.09,
                scrollTrigger: { trigger: el, start: START, once: true },
              });
              gsap.set(el, { autoAlpha: 1 });
              return tween;
            },
          });
          splits.push(split);
        });

        if (rise.length) {
          ScrollTrigger.batch(rise, {
            start: START,
            once: true,
            onEnter: (els) => {
              gsap.to(els, {
                autoAlpha: 1,
                duration: 0.3,
                ease: "none",
                stagger: 0.15,
                overwrite: "auto",
              });
              gsap.to(els, {
                y: 0,
                duration: 0.8,
                ease: EASE,
                stagger: 0.15,
                overwrite: "auto",
              });
            },
          });
        }

        if (fade.length) {
          ScrollTrigger.batch(fade, {
            start: START,
            once: true,
            onEnter: (els) => {
              gsap.to(els, {
                autoAlpha: 1,
                duration: 0.8,
                ease: EASE,
                stagger: 0.15,
                overwrite: "auto",
              });
            },
          });
        }

        if (clips.length) {
          ScrollTrigger.batch(clips, {
            start: START,
            once: true,
            onEnter: (els) => {
              gsap.to(els, {
                clipPath: "inset(0% round 26px)",
                duration: 0.8,
                ease: "power3.inOut",
                stagger: 0.12,
                onComplete: () => gsap.set(els, { clearProps: "clipPath" }),
              });
            },
          });
        }
      });
    };

    // Splitting before the webfonts land measures the wrong lines, so wait for
    // them; everything is already hidden above, so there is no flash meanwhile.
    document.fonts.ready.then(init);

    return () => {
      cancelled = true;
      ctx?.revert();
      splits.forEach((split) => split.revert());
    };
  }, []);
}
