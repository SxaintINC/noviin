
// ── KEYCAP (floating 3D button) + GRADE BURST ───────────────────────────────

// Lazy-init AudioContext so we don't violate browser autoplay policies — the
// first click is the user gesture that unlocks audio.
let audioCtx: AudioContext | null = null;

export function ensureAudioCtx(): AudioContext | null {
  try {
    if (!audioCtx) {
      const Ctor =
        (window as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
          .AudioContext ||
        (window as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      audioCtx = new Ctor();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

// Play one short "pop" at the given fundamental pitch. Called once per
// particle as it emerges, so the audio is tied to what you see on screen.
export function playPop(pitch: number) {
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  const t = ctx.currentTime;
  const dur = 0.055 + Math.random() * 0.025;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(pitch, t);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, t + dur);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.16, t + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.005);

  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.01);
}

// Each grade has its own pop pitch — top grades = brighter, lower = darker.
export const WAEC_GRADES: { label: string; color: string; pitch: number }[] = [
  { label: "A1", color: "#10B981", pitch: 1380 },
  { label: "B2", color: "#22C55E", pitch: 1240 },
  { label: "B3", color: "#65A30D", pitch: 1100 },
  { label: "C4", color: "#CA8A04", pitch: 960 },
  { label: "C5", color: "#D97706", pitch: 860 },
  { label: "C6", color: "#EA580C", pitch: 760 },
  { label: "D7", color: "#DC2626", pitch: 660 },
  { label: "E8", color: "#B91C1C", pitch: 580 },
  { label: "F9", color: "#7F1D1D", pitch: 500 },
];
