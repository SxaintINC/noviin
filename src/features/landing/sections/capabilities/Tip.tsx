import { useEffect, useRef, useState } from "react";

// Inline tooltip: dotted-underlined keyword + floating card on hover/tap
export function Tip({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span
      ref={wrap}
      style={{ position: "relative", display: "inline" }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <span
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        style={{
          borderBottom: "1px dotted currentColor",
          paddingBottom: 1,
          cursor: "help",
        }}
      >
        {children}
      </span>
      {open && (
        <span
          role="tooltip"
          style={{
            position: "absolute",
            top: "calc(100% + 12px)",
            left: "50%",
            transform: "translateX(-50%)",
            width: "min(300px, 80vw)",
            padding: "18px 22px",
            background: "#16171C",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 16,
            boxShadow: "0 18px 38px rgba(0,0,0,0.5)",
            color: "#F2F2EF",
            zIndex: 50,
            fontFamily: "inherit",
            textAlign: "left",
            pointerEvents: "auto",
          }}
        >
          <span
            style={{
              display: "block",
              fontSize: 17,
              fontWeight: 600,
              marginBottom: 8,
              fontFamily: "'Source Serif 4', 'Iowan Old Style', Georgia, serif",
              letterSpacing: "-0.3px",
              lineHeight: 1.25,
              color: "#F2F2EF",
            }}
          >
            {title}
          </span>
          <span
            style={{
              display: "block",
              fontSize: 14,
              lineHeight: 1.55,
              fontWeight: 400,
              color: "rgba(255,255,255,0.65)",
            }}
          >
            {body}
          </span>
        </span>
      )}
    </span>
  );
}
