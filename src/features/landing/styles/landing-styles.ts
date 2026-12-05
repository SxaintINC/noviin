import { BLACK, GREEN_BRIGHT, OFF_WHITE } from "@/features/landing/lib/palette";

// Page-level stylesheet for the marketing page: reset, typography, nav hover
// affordances and every responsive breakpoint. Injected once on mount and
// removed on unmount so nothing leaks into the app shell.
export const LANDING_CSS = `
      body { margin: 0; background: ${BLACK}; }
      ::selection { background: ${GREEN_BRIGHT}; color: ${OFF_WHITE}; }

      /* Serif headings, cascaded site-wide */
      h1, h2, h3, h4, h5, h6 {
        font-family: 'Source Serif 4', 'Iowan Old Style', Georgia, 'Times New Roman', serif;
        font-feature-settings: "ss01" on, "kern" on;
      }

      /* Custom scrollbar — thin, dark rounded pill on the right */
      html { scrollbar-width: thin; scrollbar-color: #1A1A1A transparent; }
      ::-webkit-scrollbar { width: 10px; height: 10px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb {
        background: #141414;
        border-radius: 999px;
        border: 3px solid transparent;
        background-clip: padding-box;
      }
      ::-webkit-scrollbar-thumb:hover { background: #0A0A0A; background-clip: padding-box; }

      /* Mega-menu link arrow: hidden by default, fades in and slides right on hover */
      .mp-link .mp-arrow {
        display: inline-block;
        font-size: 16px;
        font-weight: 400;
        opacity: 0;
        transform: translateX(-6px);
        transition: opacity 0.22s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .mp-link:hover .mp-arrow {
        opacity: 1;
        transform: translateX(6px);
      }

      /* ───── ARROW BUTTON ─────
         Label + chevron tile. Hover swaps the chevron (one exits right, one
         arrives from the left) while a brighter bar sweeps across the pill. */
      .r-arrow-btn {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 14px;
        padding: 7px 7px 7px 24px;
        border: 0;
        border-radius: 14px;
        background: var(--nv-ab-bg);
        color: var(--nv-ab-fg);
        font-family: inherit;
        font-size: 15px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: -0.1px;
        cursor: pointer;
        overflow: hidden;
        isolation: isolate;
        -webkit-tap-highlight-color: transparent;
        transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .r-arrow-btn__bar {
        position: absolute;
        inset: 0;
        z-index: -1;
        background: var(--nv-ab-bar);
        transform: translateX(-101%);
        transition: transform 0.55s cubic-bezier(0.65, 0, 0.35, 1);
      }
      .r-arrow-btn:hover .r-arrow-btn__bar { transform: translateX(0); }

      .r-arrow-btn__label {
        position: relative;
        transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .r-arrow-btn:hover .r-arrow-btn__label { transform: translateX(4px); }

      .r-arrow-btn__tile {
        position: relative;
        display: grid;
        place-items: center;
        width: 38px;
        height: 38px;
        flex: 0 0 auto;
        border-radius: 10px;
        background: var(--nv-ab-tile);
        color: var(--nv-ab-tile-fg);
        overflow: hidden;
        transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .r-arrow-btn:hover .r-arrow-btn__tile { transform: translateX(2px); }

      .r-arrow-btn__chev {
        position: absolute;
        inset: 0;
        margin: auto;
        transition:
          transform 0.5s cubic-bezier(0.65, 0, 0.35, 1),
          opacity 0.3s ease;
      }
      .r-arrow-btn__chev--a { transform: translateX(-2px); }
      .r-arrow-btn__chev--b { transform: translateX(-16px); opacity: 0; }
      .r-arrow-btn:hover .r-arrow-btn__chev--a { transform: translateX(15px); opacity: 0; }
      .r-arrow-btn:hover .r-arrow-btn__chev--b { transform: translateX(-2px); opacity: 1; }

      .r-arrow-btn:active { transform: scale(0.98); }
      .r-arrow-btn:focus-visible {
        outline: 2px solid var(--nv-ab-tile);
        outline-offset: 3px;
      }

      @media (max-width: 900px) {
        .r-arrow-btn {
          gap: 12px;
          padding: 6px 6px 6px 18px;
          font-size: 14px;
          border-radius: 12px;
        }
        .r-arrow-btn__tile { width: 34px; height: 34px; border-radius: 9px; }
      }

      @media (prefers-reduced-motion: reduce) {
        .r-arrow-btn,
        .r-arrow-btn * { transition: none !important; }
        .r-arrow-btn__bar,
        .r-arrow-btn__chev--b { display: none; }
        .r-arrow-btn:hover .r-arrow-btn__chev--a { transform: translateX(-2px); opacity: 1; }
      }

      /* ───── RESPONSIVE ─────
         Breakpoints (mobile-first overrides cascading widest → narrowest):
           ≤ 1280px  small laptop
           ≤ 1024px  tablet landscape
           ≤ 900px   tablet portrait (hero treats this as "mobile")
           ≤ 768px   phone landscape / large phone
           ≤ 480px   phone portrait
      */
      .r-show-mobile { display: none; }
      *, *::before, *::after { box-sizing: border-box; }

      /* One gutter for the whole page: every section, overlay and card shares
         it, so left edges line up from the navbar down to the footer at each
         breakpoint instead of drifting 19 / 23 / 31px apart. */
      :root { --nv-gutter: 5%; }

      @media (max-width: 1280px) {
        .r-nav { padding: 20px 32px !important; }
      }

      @media (max-width: 1024px) {
        /* Navbar tightens further */
        .r-nav { padding: 18px 24px !important; }
        .r-nav-cluster { gap: 32px !important; }

        /* Choreography — shrink stage-block text so the side text doesn't
           crowd the (still wide) video on landscape tablets */
        .r-stage-block { max-width: 340px !important; }
        .r-stage-block h2 { font-size: clamp(28px, 3.8vw, 44px) !important; margin-bottom: 16px !important; }
        .r-stage-block p { font-size: 15px !important; margin-bottom: 24px !important; }
        .r-green-block { padding: 44px 50px !important; width: 64% !important; }
        .r-green-block h2 { font-size: clamp(30px, 4.4vw, 52px) !important; }

        /* Capabilities — reduce paddings + tighten meta layout */
        .r-cap-card { padding: 50px 40px !important; min-height: 460px !important; }
        .r-cap-meta { grid-template-columns: 220px 1fr !important; gap: 50px !important; margin-top: 44px !important; }
        .r-cap-meta h3 { font-size: 30px !important; }
        .r-cap-meta p { font-size: 16px !important; }

        /* Footer — brand gets its own row, link columns stay aligned in three */
        .r-footer-grid { grid-template-columns: 1fr 1fr 1fr !important; gap: 40px !important; }
        .r-footer-grid > div:first-child { grid-column: 1 / -1; }
      }

      @media (max-width: 900px) {
        :root { --nv-gutter: 24px; }

        /* Six pillar labels no longer fit one pill row — let them wrap instead
           of scrolling off the card */
        .r-cap-pills > div { flex-wrap: wrap !important; justify-content: center !important; }
        .r-cap-pills > div > button { margin: 1px 0 !important; }

        /* Footer CTA stacks: heading above the keycaps */
        .r-footer-cta { grid-template-columns: 1fr !important; gap: 48px !important; }

        /* Hero keeps the desktop composition — edge-to-edge media panel with
           the headline centred on top of it — just with tighter type */
        .r-hero-text { padding: 0 var(--nv-gutter) !important; }
        .r-hero-text h1 { font-size: clamp(30px, 6vw, 48px) !important; letter-spacing: -1.4px !important; }
        .r-media { border-radius: 16px !important; }

        /* Stage 2 ("Applications") and Stage 4 ("Data") side panels — on
           narrow screens there's no room next to the video, so they restack
           under it, centred like the phone references */
        .r-stage-block {
          top: 58% !important;
          bottom: auto !important;
          left: var(--nv-gutter) !important;
          right: var(--nv-gutter) !important;
          max-width: 100% !important;
          transform: none !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          text-align: center !important;
        }
        .r-stage-block > div { justify-content: center !important; }
        .r-stage-block > div > div { justify-content: center !important; }
        /* The partner strip is a desktop footnote; drop it so the stacked copy
           fits the pinned viewport on a phone */
        .r-stage-block .r-logostrip { display: none !important; }
        .r-green-block { top: 58% !important; }
        .r-stage-block h2 { font-size: clamp(26px, 5vw, 40px) !important; line-height: 1.1 !important; margin-bottom: 14px !important; }
        .r-stage-block p { font-size: 15px !important; line-height: 1.55 !important; margin-bottom: 22px !important; }

        /* Capabilities meta stacks at this width */
        .r-cap-meta { grid-template-columns: 1fr !important; gap: 28px !important; }
        .r-cap-meta h3 { font-size: 28px !important; }

        /* Latest bento — collapse to 2-col at portrait tablet */
        .r-latest-grid { grid-template-columns: 1fr 1fr !important; gap: 18px !important; }
        .r-latest-grid > div { grid-column: span 1 !important; }
      }

      @media (max-width: 768px) {
        :root { --nv-gutter: 18px; }

        .r-hide-mobile { display: none !important; }
        .r-show-mobile { display: inline-flex !important; }

        /* Navbar */
        .r-nav { padding: 14px 18px !important; }
        .r-nav-cluster { gap: 0 !important; }

        /* Choreography — keep side-text overlays (Applications / Data); the
           ≤900px rule already restacks them below the video. Just size them
           down a touch more for phones. */
        .r-stage-block h2 { font-size: clamp(22px, 6.2vw, 32px) !important; }
        .r-stage-block p { font-size: 14px !important; }
        .r-hero-text h1 { font-size: clamp(28px, 7.4vw, 40px) !important; letter-spacing: -1.1px !important; }
        .r-hero-text { padding: 0 var(--nv-gutter) !important; }

        /* Navbar matches the reference phone bar: logo, a stretched Get
           Started button, then the square menu toggle */
        .r-nav > div:last-child { flex: 1 1 auto !important; }
        .r-nav-cta { flex: 1 1 auto !important; padding: 13px 16px !important; font-size: 15px !important; }
        .r-show-mobile { width: 44px !important; height: 44px !important; border-radius: 12px !important; }
        .r-green-block { right: var(--nv-gutter) !important; left: var(--nv-gutter) !important; width: auto !important; padding: 30px 22px !important; }
        .r-green-block h2 { font-size: clamp(24px, 6.5vw, 36px) !important; }
        .r-reliable-text { left: var(--nv-gutter) !important; right: var(--nv-gutter) !important; bottom: 6% !important; }
        .r-reliable-text h2 { font-size: clamp(22px, 6vw, 32px) !important; }

        /* Capabilities */
        .r-cap-pills { padding: 0 5% !important; }
        .r-cap-card { padding: 30px 18px !important; min-height: 0 !important; border-radius: 18px !important; margin: 0 !important; }
        .r-cap-content { gap: 24px !important; }
        .r-cap-content > * { max-width: 100% !important; }
        .r-cap-meta { grid-template-columns: 1fr !important; gap: 24px !important; }
        .r-cap-meta h3 { font-size: 28px !important; }

        /* Latest bento — single column; cancel custom col-spans */
        .r-latest-grid { grid-template-columns: 1fr !important; gap: 16px !important; }
        .r-latest-grid > div { grid-column: span 1 !important; }

        /* Footer + its reveal seam */
        .r-page-edge { height: 22px; border-radius: 0 0 20px 20px; }
        .r-band { border-radius: 13px 13px 0 0; }
        .r-footer-cta { grid-template-columns: 1fr !important; gap: 40px !important; padding-bottom: 60px !important; }
        .r-footer-grid { grid-template-columns: 1fr !important; gap: 36px !important; }
        .r-footer-bottom { flex-direction: column-reverse !important; align-items: flex-start !important; gap: 22px !important; }
        .r-keycaps-wrap { height: 240px !important; }
        .r-keycaps-wrap > div { width: 96px !important; height: 96px !important; }
        .r-keycaps-wrap button { font-size: 38px !important; border-radius: 22px !important; }

        /* Cookie banner — full-width bottom bar stacks on phones */
        .r-cookie { left: 12px !important; right: 12px !important; bottom: 12px !important; width: auto !important; max-width: none !important; padding: 14px 16px !important; flex-direction: column !important; align-items: stretch !important; gap: 12px !important; min-height: auto !important; }
        .r-cookie > div:first-child { order: 1 !important; }
        .r-cookie button[aria-label="Dismiss"] { order: 2 !important; align-self: flex-start !important; margin-right: 0 !important; }
        .r-cookie > div:last-child { order: 3 !important; width: 100% !important; }
        .r-cookie > div:last-child button { width: 100% !important; flex: 1 1 auto !important; }

        /* Music toggle */
        .r-music { right: 14px !important; bottom: 14px !important; width: 44px !important; height: 44px !important; }
      }

      @media (max-width: 480px) {
        :root { --nv-gutter: 14px; }

        /* Navbar — give the logo and CTA enough room without crowding */
        .r-nav { padding: 12px 14px !important; }

        /* Hero — scale type down so it doesn't crowd the small viewport */
        .r-hero-text h1 { font-size: clamp(26px, 8.4vw, 34px) !important; letter-spacing: -0.9px !important; }
        .r-hero-text .r-hero-cta { padding: 10px 18px !important; font-size: 13px !important; }
        .r-media { border-radius: 14px !important; }
        .r-hero-scroll { width: 40px !important; height: 40px !important; right: 14px !important; bottom: 14px !important; }

        /* Stage 3 + 5 */
        .r-reliable-text h2 { font-size: clamp(20px, 6vw, 28px) !important; }
        .r-green-block { padding: 22px 16px !important; border-radius: 14px !important; }
        .r-green-block h2 { font-size: clamp(20px, 6vw, 28px) !important; }

        /* Capabilities */
        .r-cap-card { padding: 22px 10px !important; }
        .r-cap-meta h3 { font-size: 24px !important; }
        .r-cap-meta p { font-size: 15px !important; }

        /* Cookie + music toggle */
        .r-cookie { padding: 14px !important; }
        .r-music { width: 42px !important; height: 42px !important; right: 12px !important; bottom: 12px !important; }
      }

      /* Capability description sits in the second column — cap its measure so
         it doesn't run the full width of the widened meta block */
      .r-cap-meta p { max-width: 640px; }

      /* ── FOOTER REVEAL ─────────────────────────────────────────────
         The footer is fixed to the bottom of the viewport and the page
         surface above it slides up to uncover it. .r-page reserves exactly
         one footer height of scroll (var written by the Footer component) so
         the document ends with the footer fully exposed; .r-page-edge is the
         rounded seam, and the two bands hang off it, stretched by scroll
         energy (--nv-band) and springing back when the page stops. */
      .r-page {
        position: relative;
        z-index: 2;
        padding-bottom: var(--nv-footer-h, 480px);
        /* The reserved strip above the footer is empty space, not page: leave
           it transparent to clicks so the uncovered footer stays usable. */
        pointer-events: none;
      }
      .r-page > * { pointer-events: auto; }
      .r-page-edge {
        position: relative;
        height: 30px;
        background: #E7E8EE;
        border-radius: 0 0 26px 26px;
      }
      .r-band-stack {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        pointer-events: none;
      }
      .r-band {
        border-radius: 16px 16px 0 0;
        transition: none;
      }
      .r-band--a {
        width: 97%;
        height: calc(7px + var(--nv-band, 0px));
        background: #2E6F5A;
      }
      .r-band--b {
        width: 100%;
        height: calc(6px + var(--nv-band, 0px) * 0.62);
        background: #D9E2D6;
      }

      /* ── FEATURES — maroon collage ───────────────────────────────── */
      .r-features-collage { --feature-scale: 1; }

      .r-feature-slot { position: absolute; }

      .r-feature-card {
        position: relative;
        overflow: hidden;
        border-radius: 3px;
        border: 1px solid rgba(255, 236, 228, 0.1);
        box-shadow: 0 34px 70px -28px rgba(0, 0, 0, 0.78);
        transform-origin: 50% 50%;
        will-change: transform;
      }
      .r-feature-card img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        filter: saturate(0.92) contrast(1.03);
        transition: transform 1.1s cubic-bezier(0.22, 1, 0.36, 1);
      }
      /* Wine wash so the photography sits inside the section instead of on it */
      .r-feature-card::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(
          180deg,
          rgba(91, 26, 38, 0.1) 0%,
          rgba(45, 10, 18, 0.32) 100%
        );
        pointer-events: none;
      }
      .r-feature-card:hover img { transform: scale(1.06); }

      .r-feature-tag {
        position: absolute;
        left: 8px;
        bottom: 8px;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 7px;
        border-radius: 2px;
        background: rgba(18, 6, 10, 0.86);
        color: #F7EBE5;
        font-size: 9px;
        font-weight: 600;
        letter-spacing: 0.09em;
        text-transform: uppercase;
        white-space: nowrap;
      }
      .r-feature-tag::before {
        content: "◢";
        font-size: 7px;
        color: rgba(247, 235, 229, 0.6);
      }

      .r-feature-marquee { display: none; }

      @media (max-width: 1280px) { .r-features-collage { --feature-scale: 0.86; } }
      @media (max-width: 1024px) { .r-features-collage { --feature-scale: 0.72; } }

      @media (max-width: 900px) {
        /* Height stays a full stage; the collage swaps for two marquee rows */
        .r-features {
          height: auto !important;
          min-height: 100vh !important;
          padding-top: 84px !important;
          padding-bottom: 44px !important;
        }
        .r-features-collage { display: none !important; }
        .r-feature-marquee {
          display: block !important;
          overflow: hidden;
          margin-top: 28px;
          -webkit-mask-image: linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent);
          mask-image: linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent);
        }
        /* Marquee cards keep a compact, uniform height so the stage still
           fits one screen on a phone */
        .r-feature-marquee .r-feature-card {
          width: 136px !important;
          height: 172px !important;
          aspect-ratio: auto !important;
        }
        .r-feature-marquee .r-feature-tag { font-size: 8px; padding: 2px 5px; }
        .r-feature-track {
          display: flex;
          gap: 14px;
          width: max-content;
          padding: 10px 0;
          animation: nx-feature-scroll 44s linear infinite;
        }
        .r-feature-track[data-reverse="true"] {
          animation-direction: reverse;
          animation-duration: 54s;
          margin-top: 6px;
        }
        .r-feature-track figure { flex: 0 0 auto; }
        .r-feature-marquee:hover .r-feature-track { animation-play-state: paused; }
      }

      @keyframes nx-feature-scroll {
        from { transform: translate3d(0, 0, 0); }
        to { transform: translate3d(-50%, 0, 0); }
      }

      @media (prefers-reduced-motion: reduce) {
        .r-feature-track { animation: none !important; }
        .r-feature-card img { transition: none !important; }
      }
`;
