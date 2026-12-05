// ── EDGE-DETECT SVG FILTER ────────────────────────────────────────────────────
// Real-time outline extraction: a duplicate <video> is run through this SVG
// filter (Laplacian convolution → luminance-to-alpha → white-tint), then
// composited over the original with `mix-blend-mode: screen`, producing the
// live "skeleton" effect that traces whatever is in the underlying footage.

export function EdgeFilterDefs() {
  return (
    <svg
      aria-hidden
      style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
    >
      <defs>
        <filter
          id="edge-detect"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          {/* desaturate to luminance */}
          <feColorMatrix type="saturate" values="0" />
          {/* boost contrast so edges pop */}
          <feComponentTransfer>
            <feFuncR type="gamma" amplitude="1" exponent="0.5" offset="0" />
            <feFuncG type="gamma" amplitude="1" exponent="0.5" offset="0" />
            <feFuncB type="gamma" amplitude="1" exponent="0.5" offset="0" />
          </feComponentTransfer>
          {/* Laplacian — fires on high-contrast neighbourhoods */}
          <feConvolveMatrix
            order="3"
            kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1"
            preserveAlpha="false"
            result="edges"
          />
          {/* Thicken the edges with a mild blur */}
          <feGaussianBlur in="edges" stdDeviation="1.5" result="thick" />
          {/* Restore sharp contrast after blur */}
          <feComponentTransfer in="thick">
            <feFuncA type="gamma" amplitude="1" exponent="0.55" offset="0" />
          </feComponentTransfer>
          {/* Force RGB to white, alpha = amplified edge intensity */}
          <feColorMatrix
            type="matrix"
            values="
              0 0 0 0 1
              0 0 0 0 1
              0 0 0 0 1
              3.5 3.5 3.5 0 0"
          />
        </filter>
      </defs>
    </svg>
  );
}
