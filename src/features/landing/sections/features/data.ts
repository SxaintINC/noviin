// ── FEATURES ──────────────────────────────────────────────────────────────────
// One full-viewport maroon stage: a centred serif headline over a field of
// tilted school photography. Cards settle in on scroll, then drift on a slow
// float with a light scroll parallax. On phones the field becomes a marquee.

export const BURGUNDY = "#5B1A26";
export const FEATURE_CREAM = "#F7EBE5";
export const FEATURE_SERIF =
  "'Source Serif 4', 'Iowan Old Style', Georgia, 'Times New Roman', serif";

export type FeatureTile = {
  src: string;
  tag?: string;
  /** centre position inside the collage, in % */
  x: number;
  y: number;
  /** width in px at full scale, and width / height ratio */
  w: number;
  ar: number;
  rot: number;
  /** parallax + float strength */
  depth: number;
};

export const FEATURE_TILES: FeatureTile[] = [
  {
    src: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80",
    x: 7,
    y: 40,
    w: 172,
    ar: 0.74,
    rot: -6,
    depth: 1.2,
  },
  {
    src: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=800&q=80",
    tag: "UTME 05",
    x: 18,
    y: 72,
    w: 196,
    ar: 1.34,
    rot: 4,
    depth: 0.8,
  },
  {
    src: "https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=800&q=80",
    x: 33,
    y: 44,
    w: 218,
    ar: 0.88,
    rot: 3,
    depth: 1,
  },
  {
    src: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80",
    tag: "CBT",
    x: 50,
    y: 66,
    w: 252,
    ar: 1.26,
    rot: -2,
    depth: 0.7,
  },
  {
    src: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80",
    x: 66,
    y: 29,
    w: 202,
    ar: 0.76,
    rot: 5,
    depth: 1.3,
  },
  {
    src: "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=800&q=80",
    tag: "WAEC",
    x: 79,
    y: 68,
    w: 214,
    ar: 1.02,
    rot: -4,
    depth: 0.9,
  },
  {
    src: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80",
    tag: "JAMB",
    x: 94,
    y: 37,
    w: 204,
    ar: 0.7,
    rot: 7,
    depth: 1.1,
  },
];
