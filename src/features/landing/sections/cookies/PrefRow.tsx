import { ToggleSwitch } from "@/features/landing/sections/cookies/ToggleSwitch";

export function PrefRow({
  title,
  desc,
  on,
  onChange,
  disabled,
}: {
  title: string;
  desc: string;
  on: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 16,
        padding: "14px 0",
        borderBottom: "1px solid rgba(0,0,0,0.06)",
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>
          {title}
          {disabled && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                background: "rgba(0,0,0,0.05)",
                color: "rgba(0,0,0,0.55)",
                padding: "2px 8px",
                borderRadius: 999,
                marginLeft: 8,
                letterSpacing: 0.5,
              }}
            >
              ALWAYS ON
            </span>
          )}
        </div>
        <div style={{ fontSize: 13.5, color: "rgba(0,0,0,0.55)", lineHeight: 1.5 }}>{desc}</div>
      </div>
      <ToggleSwitch on={on} onChange={onChange} disabled={disabled} />
    </div>
  );
}
