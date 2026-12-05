import { C } from "@/components/kit";

// Labelled 0–100 meter used on the profile screens for a score or attendance.
export function ProfileMeter({
  label,
  value,
  note,
  color = C.green,
}: {
  label: string;
  value: number;
  note?: string;
  color?: string;
}) {
  const width = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="nx-profile-meter">
      <div className="nx-profile-meter-top">
        <span>{label}</span>
        {note ? <span className="nx-card-sub">{note}</span> : null}
        <b style={{ marginLeft: "auto" }}>{width}%</b>
      </div>
      <div className="nx-meter">
        <span style={{ width: `${width}%`, background: color }} />
      </div>
    </div>
  );
}
