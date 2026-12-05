// ── CALENDAR ──────────────────────────────────────────────────────────────────
// The school's terms from setup plus the exams already on the timetable.

import { useMemo } from "react";
import { Link } from "react-router-dom";

import { StatusPill } from "@/components/kit";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { ConsoleCard } from "@/components/console/ConsoleCard";
import { PageHead } from "@/components/console/PageHead";
import { buildSchoolData } from "@/lib/school-data";
import { loadOnboarding } from "@/lib/onboarding-store";
import { currentUser } from "@/lib/session";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// yyyy-mm-dd → "12 Sep 2026"; empty setup dates stay honest.
function prettyDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return "";
  const [, year, month, day] = match;
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

export function CalendarFeature() {
  const account = currentUser()?.email?.toLowerCase() ?? "";
  const data = useMemo(() => buildSchoolData(account), [account]);
  const onboarding = useMemo(() => loadOnboarding(account), [account]);
  const terms = onboarding?.terms ?? [];

  return (
    <ConsoleShell>
      <PageHead
        title="Calendar"
        description={`Terms and scheduled exams for ${data.session}. Dates come from your school setup.`}
        actions={
          <Link className="nx-btn" to="/setup">
            Edit term dates
          </Link>
        }
      />

      <div className="nx-grid2">
        <ConsoleCard title="Terms" subtitle={data.session}>
          {terms.length > 0 ? (
            <div className="nx-rows">
              {terms.map((term) => {
                const start = prettyDate(term.start);
                const end = prettyDate(term.end);
                return (
                  <div key={term.id} className="nx-row">
                    <div className="nx-row-main">
                      <div className="nx-row-title">{term.name}</div>
                      <div className="nx-row-sub">
                        {start && end ? `${start} — ${end}` : "Dates not set"}
                        {term.description ? ` · ${term.description}` : ""}
                      </div>
                    </div>
                    {term.current ? (
                      <StatusPill tone="green">Current</StatusPill>
                    ) : (
                      <StatusPill tone="violet">Term</StatusPill>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="nx-empty">No terms yet — add them in school setup.</div>
          )}
        </ConsoleCard>

        <ConsoleCard title="Upcoming exams" subtitle={data.currentTerm}>
          <div className="nx-rows">
            {data.upcoming.map((exam, index) => (
              <div key={`${exam.title}-${index}`} className="nx-row">
                <div className="nx-row-main">
                  <div className="nx-row-title">{exam.title}</div>
                  <div className="nx-row-sub">
                    {exam.klass} · {exam.day}, {exam.mon} · {exam.time}
                  </div>
                </div>
                <span className="nx-card-sub">{exam.duration}</span>
              </div>
            ))}
          </div>
        </ConsoleCard>
      </div>
    </ConsoleShell>
  );
}
