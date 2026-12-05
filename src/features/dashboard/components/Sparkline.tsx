import { C } from "@/components/kit";

export function Sparkline({
  data,
  width = 96,
  height = 34,
  tone = "green",
}: {
  data: number[];
  width?: number;
  height?: number;
  tone?: "green" | "ink";
}) {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const px = (i: number) => (i / (data.length - 1)) * (width - 2) + 1;
  const py = (v: number) => height - 3 - ((v - min) / span) * (height - 7);
  const pts = data.map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");
  const stroke = tone === "green" ? C.green : C.ink;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden>
      <polyline
        points={`1,${height} ${pts} ${width - 1},${height}`}
        fill={tone === "green" ? "rgba(90,122,63,0.10)" : "rgba(22,21,15,0.06)"}
        stroke="none"
        className="nx-fade-in"
      />
      <polyline points={pts} stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="nx-draw" style={{ animationDuration: "0.9s", animationDelay: "0.15s" }} />
      <circle cx={px(data.length - 1)} cy={py(data[data.length - 1])} r="2.4" fill={stroke} />
    </svg>
  );
}
