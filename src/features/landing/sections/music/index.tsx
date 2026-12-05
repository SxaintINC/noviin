import { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward } from "@phosphor-icons/react";
import { gsap } from "@/features/landing/lib/gsap";

// ── MUSIC TOGGLE ──────────────────────────────────────────────────────────────

const MUSIC_TRACKS = [
  "/music/sound1.mp3",
  "/music/sound2.mp3",
  "/music/sound3.mp3",
  "/music/sound4.mp3",
];

export function MusicToggle() {
  const audio = useRef<HTMLAudioElement>(null);
  const path = useRef<SVGPathElement>(null);
  const amp = useRef({ v: 0 }); // current wave amplitude (0 = flat line)
  const phase = useRef({ v: 0 });
  const rafId = useRef<number | null>(null);
  const trackIdx = useRef(-1);
  const [playing, setPlaying] = useState(false);
  const [trackLabel, setTrackLabel] = useState("");
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const labelFor = (i: number) => {
    const file = MUSIC_TRACKS[i] || "";
    const base = file.split("/").pop() || file;
    return base.replace(/\.[^.]+$/, "");
  };

  // Pick a starting track at random on mount
  useEffect(() => {
    if (!audio.current) return;
    trackIdx.current = Math.floor(Math.random() * MUSIC_TRACKS.length);
    audio.current.src = MUSIC_TRACKS[trackIdx.current];
    audio.current.volume = 0.18;
    setTrackLabel(labelFor(trackIdx.current));
  }, []);

  // Cross-fade helper: fade current out, swap src, fade back in (if playing).
  const switchTrack = (next: number) => {
    const el = audio.current;
    if (!el) return;
    trackIdx.current = next;
    setTrackLabel(labelFor(next));
    gsap.killTweensOf(el, "volume");
    const load = () => {
      el.src = MUSIC_TRACKS[next];
      if (playing) {
        el.volume = 0;
        el.play()
          .then(() => gsap.to(el, { volume: 0.18, duration: 0.5, ease: "power2.out" }))
          .catch(() => {});
      } else {
        el.volume = 0.18;
      }
    };
    if (playing && !el.paused) {
      gsap.to(el, { volume: 0, duration: 0.3, ease: "power2.in", onComplete: load });
    } else {
      load();
    }
  };

  const nextTrack = () => {
    if (MUSIC_TRACKS.length === 0) return;
    let n = trackIdx.current;
    if (MUSIC_TRACKS.length > 1) {
      n = (trackIdx.current + 1) % MUSIC_TRACKS.length;
    }
    switchTrack(n);
  };

  const prevTrack = () => {
    if (MUSIC_TRACKS.length === 0) return;
    let n = trackIdx.current;
    if (MUSIC_TRACKS.length > 1) {
      n = (trackIdx.current - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    }
    switchTrack(n);
  };

  // On track end, advance to the next track (loop) and keep playing if active
  const onEnded = () => {
    if (!audio.current || MUSIC_TRACKS.length === 0) return;
    const next = (trackIdx.current + 1) % MUSIC_TRACKS.length;
    trackIdx.current = next;
    setTrackLabel(labelFor(next));
    audio.current.src = MUSIC_TRACKS[next];
    audio.current.volume = 0.18;
    if (playing) audio.current.play().catch(() => {});
  };

  // Close menu on outside click / Escape
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    const onScroll = () => setMenu(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [menu]);

  // Continuously render the SVG path based on amp + phase. amp animates between
  // 0 (paused = flat line) and the active value (playing = sine wave).
  useEffect(() => {
    const W = 22;
    const H = 14;
    const POINTS = 26;
    const render = () => {
      const a = amp.current.v;
      const p = phase.current.v;
      let d = `M 0 ${(H / 2).toFixed(2)}`;
      for (let i = 1; i <= POINTS; i++) {
        const t = i / POINTS;
        const x = t * W;
        const y = H / 2 + Math.sin(t * Math.PI * 2 + p) * a;
        d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
      }
      path.current?.setAttribute("d", d);
      rafId.current = requestAnimationFrame(render);
    };
    render();
    return () => {
      if (rafId.current !== null) cancelAnimationFrame(rafId.current);
    };
  }, []);

  // Phase keeps advancing whether playing or not — the wave is invisible at
  // amp=0 anyway, so this just guarantees the *fade-out* motion looks like
  // the wave is still moving as it flattens.
  useEffect(() => {
    const tween = gsap.to(phase.current, {
      v: "+=6.28318",
      duration: 1.4,
      ease: "none",
      repeat: -1,
    });
    return () => {
      tween.kill();
    };
  }, []);

  // Amplitude eases between wave height and flat line over ~0.8s.
  useEffect(() => {
    gsap.to(amp.current, {
      v: playing ? 4.5 : 0,
      duration: 0.8,
      ease: "power2.out",
    });
  }, [playing]);

  const TARGET_VOL = 0.18;
  const FADE = 0.8;

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    // Kill any in-flight volume tween so rapid toggles don't pile up
    gsap.killTweensOf(el, "volume");

    if (playing) {
      // Fade volume to 0, then actually pause
      gsap.to(el, {
        volume: 0,
        duration: FADE,
        ease: "power2.in",
        onComplete: () => {
          el.pause();
        },
      });
      setPlaying(false);
    } else {
      el.volume = 0;
      el.play()
        .then(() => {
          gsap.to(el, { volume: TARGET_VOL, duration: FADE, ease: "power2.out" });
          setPlaying(true);
        })
        .catch(() => {});
    }
  };

  const openMenuAt = (clientX: number, clientY: number) => {
    const MENU_W = 200;
    const MENU_H = 188;
    const PAD = 8;
    const x = Math.min(clientX, window.innerWidth - MENU_W - PAD);
    const y = Math.min(clientY, window.innerHeight - MENU_H - PAD);
    setMenu({ x: Math.max(PAD, x), y: Math.max(PAD, y) });
  };

  return (
    <>
      <audio ref={audio} onEnded={onEnded} preload="auto" />
      <button
        className="r-music"
        onClick={toggle}
        onContextMenu={(e) => {
          e.preventDefault();
          openMenuAt(e.clientX, e.clientY);
        }}
        aria-label={playing ? "Pause music" : "Play music"}
        style={{
          position: "fixed",
          bottom: 28,
          right: 28,
          width: 52,
          height: 52,
          borderRadius: "50%",
          background: "rgba(232,234,240,0.92)",
          border: "1px solid rgba(0,0,0,0.06)",
          boxShadow: "0 6px 18px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.12)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1100,
          padding: 0,
          backdropFilter: "blur(10px)",
          transition: "transform 0.2s ease, background 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.06)";
          e.currentTarget.style.background = "rgba(244,245,250,0.98)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.background = "rgba(232,234,240,0.92)";
        }}
      >
        <svg width="26" height="14" viewBox="0 0 22 14" overflow="visible">
          <path
            ref={path}
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {menu && (
        <div
          ref={menuRef}
          role="menu"
          onContextMenu={(e) => e.preventDefault()}
          style={{
            position: "fixed",
            left: menu.x,
            top: menu.y,
            width: 200,
            background: "rgba(20,21,25,0.96)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 12,
            boxShadow: "0 20px 48px rgba(0,0,0,0.45), 0 6px 16px rgba(0,0,0,0.3)",
            backdropFilter: "blur(14px)",
            padding: 6,
            zIndex: 1200,
            color: "#F2F2EF",
            fontFamily: "inherit",
            fontSize: 13,
            userSelect: "none",
          }}
        >
          <div
            style={{
              padding: "8px 12px 10px",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
              marginBottom: 4,
            }}
          >
            <div
              style={{
                fontSize: 10,
                letterSpacing: 1.5,
                fontWeight: 600,
                color: "rgba(255,255,255,0.45)",
                marginBottom: 4,
                textTransform: "uppercase",
              }}
            >
              Now playing
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: "#F2F2EF",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {trackLabel || "—"}
            </div>
          </div>
          <MenuItem
            label={playing ? "Pause" : "Play"}
            icon={playing ? <PauseIcon /> : <PlayIcon />}
            onClick={() => {
              toggle();
              setMenu(null);
            }}
          />
          <MenuItem
            label="Next track"
            icon={<NextIcon />}
            onClick={() => {
              nextTrack();
              setMenu(null);
            }}
          />
          <MenuItem
            label="Previous track"
            icon={<PrevIcon />}
            onClick={() => {
              prevTrack();
              setMenu(null);
            }}
          />
        </div>
      )}
    </>
  );
}

function MenuItem({
  label,
  icon,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  const [hover, setHover] = useState(false);
  return (
    <button
      role="menuitem"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        padding: "9px 12px",
        background: hover ? "rgba(255,255,255,0.08)" : "transparent",
        border: "none",
        borderRadius: 8,
        color: "#F2F2EF",
        fontSize: 13,
        fontWeight: 500,
        fontFamily: "inherit",
        cursor: "pointer",
        textAlign: "left",
        transition: "background 0.12s ease",
      }}
    >
      <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 16, height: 16, color: "rgba(255,255,255,0.85)" }}>
        {icon}
      </span>
      {label}
    </button>
  );
}

function PlayIcon() {
  return <Play size={14} weight="fill" />;
}
function PauseIcon() {
  return <Pause size={14} weight="fill" />;
}
function NextIcon() {
  return <SkipForward size={14} weight="fill" />;
}
function PrevIcon() {
  return <SkipBack size={14} weight="fill" />;
}
