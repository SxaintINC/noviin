import { useEffect, useId } from "react";

// ── NOVIIN INTRO ─────────────────────────────────────────────────────────────
// The supplied intro, rebuilt as a React component: the Noviin mark's slats fly
// in from a single bar, settle into the disc, then the camera pushes through
// one of the slats so the page is revealed through the mark itself.
//
// Everything is CSS-keyframe driven on a single 4.4s timeline, so the intro
// keeps its timing even when animation frames stall (a backgrounded tab, or a
// browser that throttles rAF) — and dismissal is a plain timer, never a frame
// callback.
//
//  0.00s – 1.80s   bar draws and the slats slide in from it
//  1.80s – 2.70s   slats settle to their final geometry
//  2.85s – 3.35s   the light copy dissolves, leaving the mark as a cutout
//  2.90s – 4.10s   camera pushes through the cutout
//  3.95s – 4.30s   the overlay fades, page fully visible
//
// Class and keyframe names are prefixed `ni-` because a <style> inside an SVG
// is document-scoped: the supplied names (`s0`, `cam`, `bar`, `.c`, …) are far
// too generic to sit in a page that also styles a marketing site.

const INTRO_MS = 4400;

// Stepped 000 → 100 counter: the moment each digit starts, as exported from the
// design. Each digit is shown until the next one starts.
const COUNTER_STEPS = [
  0.0, 0.127, 0.18, 0.22, 0.255, 0.285, 0.312, 0.337, 0.36, 0.382, 0.402, 0.422, 0.441, 0.459,
  0.476, 0.493, 0.509, 0.525, 0.54, 0.555, 0.569, 0.583, 0.597, 0.61, 0.624, 0.636, 0.649, 0.661,
  0.673, 0.685, 0.697, 0.709, 0.72, 0.731, 0.742, 0.753, 0.764, 0.774, 0.785, 0.795, 0.805, 0.815,
  0.825, 0.835, 0.844, 0.854, 0.863, 0.873, 0.882, 0.891, 0.9, 0.909, 0.918, 0.927, 0.937, 0.946,
  0.956, 0.965, 0.975, 0.985, 0.995, 1.005, 1.015, 1.026, 1.036, 1.047, 1.058, 1.069, 1.08, 1.091,
  1.103, 1.115, 1.127, 1.139, 1.151, 1.164, 1.176, 1.19, 1.203, 1.217, 1.231, 1.245, 1.26, 1.275,
  1.291, 1.307, 1.324, 1.341, 1.359, 1.378, 1.398, 1.418, 1.44, 1.463, 1.488, 1.515, 1.545, 1.58,
  1.62, 1.673, 1.8,
];

const SLAT_IN = "animation-timing-function:cubic-bezier(.455,.03,.515,.955)";
const SLAT_OUT = "animation-timing-function:cubic-bezier(.645,.045,.355,1)";
const SLAT_END = "61.364%,100%{transform:translate(0px,0px) scale(1,1);stroke-width:6}";

// One slat: starts collapsed into a horizontal sliver at its landing point,
// slides in (either from the right or across from the left), then settles.
const slat = (
  name: string,
  from: { tx: string; ty: string; sx: string; sy: string },
  mid: { tx: string; ty: string; sx: string; sy: string },
) => `@keyframes ni-${name}{
  0%{transform:translate(${from.tx},${from.ty}) scale(${from.sx},${from.sy});stroke-width:0;${SLAT_IN}}
  40.909%{transform:translate(${mid.tx},${mid.ty}) scale(${mid.sx},${mid.sy});stroke-width:0;${SLAT_OUT}}
  ${SLAT_END}
}
.ni-${name}{animation:ni-${name} 4.4s linear both}`;

const CSS = `
${slat("s0", { tx: "261.766px", ty: "456.5166px", sx: "0.0001", sy: "0.0509" }, { tx: "-313.2857px", ty: "456.5166px", sx: "1.6914", sy: "0.0509" })}
${slat("s1", { tx: "261.78px", ty: "428.5268px", sx: "0.0001", sy: "0.137" }, { tx: "-39.5818px", ty: "428.5268px", sx: "1.5069", sy: "0.137" })}
${slat("s2", { tx: "261.7447px", ty: "423.9399px", sx: "0.0001", sy: "0.1619" }, { tx: "-1265.9547px", ty: "423.9399px", sx: "2.7627", sy: "0.1619" })}
${slat("s3", { tx: "261.79px", ty: "443.2123px", sx: "0.0001", sy: "0.0891" }, { tx: "205.8px", ty: "443.2123px", sx: "0.56", sy: "0.0891" })}
${slat("s4", { tx: "261.79px", ty: "435.277px", sx: "0.0001", sy: "0.099" }, { tx: "205.8px", ty: "435.277px", sx: "0.56", sy: "0.099" })}
${slat("s5", { tx: "261.79px", ty: "430.9144px", sx: "0.0001", sy: "0.099" }, { tx: "205.8px", ty: "430.9144px", sx: "0.56", sy: "0.099" })}
${slat("s6", { tx: "261.79px", ty: "433.5805px", sx: "0.0001", sy: "0.0869" }, { tx: "205.8px", ty: "433.5805px", sx: "0.56", sy: "0.0869" })}
${slat("s7", { tx: "261.7439px", ty: "383.5035px", sx: "0.0001", sy: "0.1619" }, { tx: "-1288.056px", ty: "383.5035px", sx: "2.7627", sy: "0.1619" })}
${slat("s8", { tx: "261.79px", ty: "416.144px", sx: "0.0001", sy: "0.1113" }, { tx: "161.7034px", ty: "416.144px", sx: "1.001", sy: "0.1113" })}
${slat("s9", { tx: "261.7645px", ty: "466.4284px", sx: "0.0001", sy: "0.0345" }, { tx: "-364.2085px", ty: "466.4284px", sx: "1.7634", sy: "0.0345" })}

/* Camera push: holds the mark centred, then accelerates through it. */
@keyframes ni-cam{
  0%,65.909%{transform:translate(800px,450px) scale(0.5792) translate(-469px,-480px)}
  67.045%{transform:translate(800px,450px) scale(0.5794) translate(-468.9878px,-479.9973px)}
  68.182%{transform:translate(800px,450px) scale(0.5809) translate(-468.9022px,-479.978px)}
  69.318%{transform:translate(800px,450px) scale(0.5852) translate(-468.6699px,-479.9258px)}
  70.455%{transform:translate(800px,450px) scale(0.5935) translate(-468.2176px,-479.8241px)}
  71.591%{transform:translate(800px,450px) scale(0.6076) translate(-467.4719px,-479.6564px)}
  72.727%{transform:translate(800px,450px) scale(0.6291) translate(-466.3594px,-479.4062px)}
  73.864%{transform:translate(800px,450px) scale(0.6605) translate(-464.8068px,-479.0571px)}
  75%{transform:translate(800px,450px) scale(0.7047) translate(-462.7407px,-478.5926px)}
  76.136%{transform:translate(800px,450px) scale(0.7658) translate(-460.0879px,-477.9961px)}
  77.273%{transform:translate(800px,450px) scale(0.8497) translate(-456.7749px,-477.2512px)}
  78.409%{transform:translate(800px,450px) scale(0.9646) translate(-452.7284px,-476.3413px)}
  79.545%{transform:translate(800px,450px) scale(1.1231) translate(-447.875px,-475.25px)}
  80.682%{transform:translate(800px,450px) scale(1.3443) translate(-442.1414px,-473.9608px)}
  81.818%{transform:translate(800px,450px) scale(1.6578) translate(-435.4543px,-472.4572px)}
  82.955%{transform:translate(800px,450px) scale(2.1114) translate(-427.7402px,-470.7227px)}
  84.091%{transform:translate(800px,450px) scale(2.7834) translate(-418.9259px,-468.7407px)}
  85.227%{transform:translate(800px,450px) scale(3.8069) translate(-408.938px,-466.4949px)}
  86.364%{transform:translate(800px,450px) scale(5.4143) translate(-397.7031px,-463.9688px)}
  87.5%{transform:translate(800px,450px) scale(8.0257) translate(-385.1479px,-461.1457px)}
  88.636%{transform:translate(800px,450px) scale(12.4281) translate(-371.1991px,-458.0093px)}
  89.773%{transform:translate(800px,450px) scale(20.1512) translate(-355.7832px,-454.543px)}
  90.909%{transform:translate(800px,450px) scale(34.2902) translate(-338.827px,-450.7303px)}
  92.045%{transform:translate(800px,450px) scale(61.3777) translate(-320.257px,-446.5548px)}
  93.182%{transform:translate(800px,450px) scale(115.8301) translate(-300px,-442px)}
}
.ni-cam{animation:ni-cam 4.4s linear both}

@keyframes ni-bar{
  0%{transform:scaleX(0.0001);opacity:1;animation-timing-function:cubic-bezier(.455,.03,.515,.955)}
  40.909%{transform:scaleX(1);opacity:1}
  45%,100%{transform:scaleX(1);opacity:0}
}
.ni-bar{transform-origin:261.8px 466.1867px;animation:ni-bar 4.4s linear both}

@keyframes ni-track{0%,40.909%{opacity:1}47.727%,100%{opacity:0}}
.ni-track{animation:ni-track 4.4s linear both}

@keyframes ni-cnt{
  0%,40.909%{opacity:1;transform:translateY(0)}
  52.273%,100%{opacity:0;transform:translateY(16px)}
}
.ni-cnt{animation:ni-cnt 4.4s cubic-bezier(.55,.085,.68,.53) both}

@keyframes ni-fade{0%,64.773%{opacity:1}76.136%,100%{opacity:0}}
.ni-fade{animation:ni-fade 4.4s linear both}

@keyframes ni-ov{0%,89.773%{opacity:1}97.727%,100%{opacity:0}}
.ni-ov{animation:ni-ov 4.4s linear both}

/* One digit at a time: hidden before its turn (base opacity 0) and after it
   (no forwards fill), visible for exactly its window. The supplied export used
   fill-mode "both" here, which left every digit visible at once. */
@keyframes ni-count{from,to{opacity:1}}
.ni-c{opacity:0;font:300 72px Inter,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;letter-spacing:-2px;fill:#fff}

@media (prefers-reduced-motion:reduce){.ni-ov{display:none}}
`;

// The mark's slats, clipped to the disc. Drawn twice: once black inside the
// mask (so the mark is a hole in the overlay) and once light as the visible
// copy that assembles on screen.
function Slats({ clipId, tone }: { clipId: string; tone: string }) {
  return (
    <g clipPath={`url(#${clipId})`} fill={tone} stroke={tone} strokeLinejoin="round">
      <rect className="ni-s0" x="340" y="190" width="245" height="70" rx="14" />
      <rect className="ni-s1" x="200" y="295" width="275" height="26" rx="12" />
      <rect className="ni-s2" x="553" y="295" width="150" height="22" rx="11" />
      <path className="ni-s3" d="M100 351H388Q394 351 394 357V367Q394 373 400 373H585Q591 373 591 367V357Q591 351 597 351H840V391H100Z" />
      <path className="ni-s4" d="M100 424H343Q349 424 349 430V437Q349 443 355 443H655Q661 443 661 437V430Q661 424 667 424H840V460H100Z" />
      <path className="ni-s5" d="M100 508H360Q368 508 372 514L378 520H678Q684 520 684 514V502Q684 496 690 496H840V532H100Z" />
      <path className="ni-s6" d="M100 566H288Q294 566 294 572V576Q294 582 300 582H404Q410 582 410 588V593Q410 599 416 599H590Q596 599 596 593V572Q596 566 602 566H840V607H100Z" />
      <rect className="ni-s7" x="561" y="630" width="150" height="22" rx="11" />
      <path className="ni-s8" d="M100 648H368Q374 648 374 654V662Q374 668 380 668H508A6 6 0 0 1 508 680H100Z" />
      <rect className="ni-s9" x="355" y="713" width="235" height="80" rx="14" />
    </g>
  );
}

export function NoviinIntro({ onDone }: { onDone: () => void }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clipId = `ni-clip-${uid}`;
  const maskId = `ni-mask-${uid}`;

  useEffect(() => {
    // Reduced motion: the overlay hides itself, so the page is already there.
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      onDone();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const done = window.setTimeout(() => {
      document.body.style.overflow = previousOverflow;
      onDone();
    }, INTRO_MS);

    return () => {
      window.clearTimeout(done);
      document.body.style.overflow = previousOverflow;
    };
  }, [onDone]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        overflow: "hidden",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1600 900"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        style={{ overflow: "visible" }}
        role="img"
        aria-label="Noviin loading intro"
      >
        <style>{CSS}</style>

        <defs>
          <clipPath id={clipId}>
            <circle cx="469" cy="480" r="259" />
          </clipPath>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="-4000"
            y="-4000"
            width="9600"
            height="8900"
          >
            <rect x="-4000" y="-4000" width="9600" height="8900" fill="#fff" />
            <g className="ni-cam">
              <Slats clipId={clipId} tone="#000" />
            </g>
          </mask>
        </defs>

        <g className="ni-ov" pointerEvents="none">
          {/* Black overlay with the mark punched out of it — the page shows through */}
          <rect x="-4000" y="-4000" width="9600" height="8900" fill="#000" mask={`url(#${maskId})`} />

          {/* Solid black while the mark is still building; dissolves to the cutout */}
          <rect className="ni-fade" x="-4000" y="-4000" width="9600" height="8900" fill="#000" />

          {/* The loading bar's faint track */}
          <rect className="ni-track" x="680.0" y="442.0" width="240" height="16" fill="#fff" fillOpacity=".16" />

          {/* The visible copy of the mark that assembles itself */}
          <g className="ni-fade">
            <g className="ni-cam">
              <rect className="ni-bar" x="261.8" y="466.1867" width="414.4" height="27.6267" fill="#ECECEA" />
              <Slats clipId={clipId} tone="#ECECEA" />
            </g>
          </g>

          {/* 000 → 100, one digit per step */}
          <g className="ni-cnt">
            {COUNTER_STEPS.map((step, i) => (
              <text
                key={i}
                className="ni-c"
                x="36"
                y="866"
                style={{
                  animation: `ni-count ${(COUNTER_STEPS[i + 1] ?? 2.6) - step}s steps(1,end) ${step}s`,
                }}
              >
                {String(i).padStart(3, "0")}
              </text>
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
