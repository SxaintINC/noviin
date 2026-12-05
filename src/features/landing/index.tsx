import { useEffect, useState } from "react";
import { NoviinIntro } from "@/components/NoviinIntro";
import { BLACK, OFF_WHITE } from "@/features/landing/lib/palette";
import { LANDING_CSS } from "@/features/landing/styles/landing-styles";
import { useSectionReveal } from "@/features/landing/lib/use-section-reveal";
import { useSmoothScroll } from "@/features/landing/lib/use-smooth-scroll";
import { EdgeFilterDefs } from "@/features/landing/sections/hero/EdgeFilterDefs";
import { Navbar } from "@/features/landing/sections/nav/Navbar";
import { Choreography } from "@/features/landing/sections/hero";
import { Capabilities } from "@/features/landing/sections/capabilities";
import { Features } from "@/features/landing/sections/features";
import { Latest } from "@/features/landing/sections/latest";
import { Footer, FooterCta } from "@/features/landing/sections/footer";
import { MusicToggle } from "@/features/landing/sections/music";
import { CookieBanner } from "@/features/landing/sections/cookies";

// The marketing page is a stack of self-contained sections. Each one owns its
// folder under `sections/`; this file only injects the page stylesheet, layers
// the fixed UI (nav, music, cookies) and decides the scroll order.
export function LandingFeature() {
  const [intro, setIntro] = useState(true);

  // Shared afternow-style scroll reveals for every section below the hero.
  useSectionReveal();

  // Eased wheel scrolling so the long page never lurches between notches.
  useSmoothScroll();

  useEffect(() => {
    const link = document.createElement("link");
    link.href =
      "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,500;8..60,600;8..60,700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);

    const style = document.createElement("style");
    style.textContent = LANDING_CSS;
    document.head.appendChild(style);

    return () => {
      link.remove();
      style.remove();
    };
  }, []);

  return (
    <div
      style={{
        background: BLACK,
        minHeight: "100vh",
        color: OFF_WHITE,
        overflowX: "hidden",
        fontFamily:
          "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <EdgeFilterDefs />
      <Navbar />
      {/* The page surface slides over the fixed footer; the wrapper carries the
          one-footer scroll reserve and the rounded seam the footer is revealed
          from, plus the two bands that stretch while the page is moving. */}
      <div className="r-page">
        <Choreography />
        <Capabilities />
        <Features />
        <Latest />
        <FooterCta />
        <div className="r-page-edge" aria-hidden>
          <div className="r-band-stack">
            <div className="r-band r-band--a" />
            <div className="r-band r-band--b" />
          </div>
        </div>
      </div>
      <Footer />
      <MusicToggle />
      <CookieBanner />
      {intro && <NoviinIntro onDone={() => setIntro(false)} />}
    </div>
  );
}
