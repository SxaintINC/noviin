import { useIsMobile } from "@/features/landing/lib/use-is-mobile";
import { useRef } from "react";
import SpotlightFrames from "@/components/originkit/ui/SpotlightFrames";

function TestimonialStack() {
  const isMobile = useIsMobile(768);
  const portraitImages = [
    "https://images.unsplash.com/photo-1654944989879-b3ef6a3f69a3?w=900&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1777146464379-c527ae8c92f0?w=900&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1600711151461-05abd927b281?w=900&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1485178575877-1a13bf489dfe?w=900&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1665699954779-5d391413aaff?w=900&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1662311516094-fdb7c2c1aa34?w=900&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1512061649570-b858b7f60d32?w=900&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1748485559590-06fa4035b322?w=900&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1637028357803-78764289ffe5?w=900&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1638305607135-3e555310c69c?w=900&auto=format&fit=crop&q=85",
  ];

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <div style={{ height: "100%" }}>
        <SpotlightFrames
          images={portraitImages.map((image) => ({
            image,
            offsetY: 0,
          }))}
          startIndex={3}
          background="#18253A"
          track={{
            collapsedWidth: isMobile ? 42 : 72,
            expandedWidth: isMobile ? 280 : 430,
            gap: isMobile ? 4 : 6,
          }}
          panel={{ height: isMobile ? 360 : 520, radius: 0, dim: 5 }}
          selector={{ box: true, lines: true, lineLength: 110, thickness: 2, color: "#F5F5F2" }}
          entrance={{ animate: true, duration: 0.8, stagger: 0.04 }}
          trigger="auto"
        />
      </div>
    </div>
  );
}

export function Latest() {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <section
      ref={ref}
      style={{
        background: "#18253A",
        height: "min(620px, 68vw)",
        minHeight: 420,
        padding: 0,
        color: "#F2F2EF",
        overflow: "hidden",
      }}
    >
      <div data-reveal="fade" style={{ width: "100%", height: "100%" }}>
        <TestimonialStack />
      </div>
    </section>
  );
}
