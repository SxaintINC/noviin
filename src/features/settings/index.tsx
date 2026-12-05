// ── SETTINGS ──────────────────────────────────────────────────────────────────
// The school portfolio: profile values from setup, who can reach the console,
// the services it connects to and the sign-in rules — laid out like a business
// settings hub, with a section card on the left and one panel on the right.
// Billing & payments is its own screen at /billing.

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom/client";
import {
  Banknote,
  Building2,
  Database,
  ExternalLink,
  Info,
  Plug,
  Plus,
  Search,
  Send,
  ShieldCheck,
  MoreHorizontal,
  Users,
} from "lucide-react";

import { ConsoleShell } from "@/components/console/ConsoleShell";
import {
  SettingsLayout,
  SettingsPanel,
  type SettingsGroup,
} from "@/components/console/SettingsLayout";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusPill } from "@/components/ui/StatusPill";
import { useToast } from "@/components/ui/Toast";
import { buildSchoolData } from "@/lib/school-data";
import { loadOnboarding } from "@/lib/onboarding-store";
import { currentUser, ensureSession } from "@/lib/session";
import { supabaseReady } from "@/lib/supabase";

const NAV: SettingsGroup[] = [
  {
    key: "school",
    label: "School",
    icon: Building2,
    items: [
      { key: "profile", label: "School profile", icon: Building2 },
      { key: "integrations", label: "Integrations", icon: Plug },
      { key: "billing", label: "Billing & payments", icon: ExternalLink, to: "/billing" },
    ],
    
  },


  {
    key: "users",
    label: "Users",
    icon: Users,
    items: [
      { key: "people", label: "People & access", icon: Users },
      { key: "security", label: "Security", icon: ShieldCheck },
    ],
  },
];

const initialsOf = (name: string) =>
  name
    .replace(/^(dr|mr|mrs|ms|prof)\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .map((word) => word[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase() || "NV";

const LAST_SEEN = [
  "Today · 3:12 PM",
  "Today · 11:40 AM",
  "Yesterday · 4:05 PM",
  "Dec 3, 2026",
  "Dec 2, 2026",
  "Nov 30, 2026",
  "Nov 27, 2026",
  "Nov 21, 2026",
];

type Person = {
  id: string;
  name: string;
  email: string;
  access: "Full access" | "Teacher portal";
  note: string;
  lastActive: string;
};

const AVATAR_VARIANTS = ["", "is-success", "is-warning", "is-danger", "is-info", "is-neutral"];

function avatarVariant(index: number) {
  return AVATAR_VARIANTS[index % AVATAR_VARIANTS.length];
}

/* Self-managed dropdown menu rendered in a portal so it can't be clipped by
   the scrolling panel body. Used for toolbar Filters / Actions menus. */
function MenuDropdown({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (open && ref.current) {
      setRect(ref.current.getBoundingClientRect());
    }
  }, [open]);

  // Close when clicking outside the button or menu.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const el = event.target as Element | null;
      if (ref.current && !ref.current.contains(el)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <>
      <button
        ref={ref}
        type="button"
        className="ui-btn ui-btn--ghost ui-btn--sm"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {label}
      </button>
      {open && rect ? (
        createPortal(
          <ul
            className="ui-menu"
            style={{
              position: "fixed",
              left: rect.left,
              top: rect.bottom + 8,
              minWidth: "max-content",
            }}
          >
            {children}
          </ul>,
          document.body
        )
      ) : null}
    </>
  );
}

function PeopleTable({
  rows,
  onAction,
}: {
  rows: Person[];
  onAction?: (action: string, person: Person) => void;
}) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  // Close any open menu when clicking outside of it.
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const el = event.target as Element | null;
      if (!el?.closest("[data-kebab]") && !el?.closest("[data-menu]")) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [openMenu]);

  const handleMenuAction = (action: string, person: Person) => {
    setOpenMenu(null);
    onAction?.(action, person);
  };

  return (
    <div className="ui-table-scroll">
      <table className="ui-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>School access</th>
            <th>Last active</th>
            <th className="ui-table-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((person, index) => (
            <tr key={person.id}>
              <td>
                <div className="ui-table__identity">
                  <span
                    className={`ui-avatar ${avatarVariant(index)}`}
                    aria-hidden
                  >
                    {initialsOf(person.name)}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className="ui-table__primary">{person.name}</div>
                    <div className="ui-table__secondary">{person.email}</div>
                  </div>
                </div>
              </td>
              <td>
                <div className="ui-table__primary">{person.access}</div>
                <div className="ui-table__secondary">{person.note}</div>
              </td>
              <td>{person.lastActive}</td>
              <td className="ui-table-actions">
                <div
                  style={{
                    position: "relative",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <a
                    href="#"
                    className="ui-table-actions__link"
                    onClick={(event) => {
                      event.preventDefault();
                      handleMenuAction("view", person);
                    }}
                  >
                    Details
                  </a>
                  <button
                    data-kebab
                    type="button"
                    className="ui-btn ui-btn--kebab"
                    aria-label="More actions"
                    onClick={() =>
                      setOpenMenu(openMenu === person.id ? null : person.id)
                    }
                  >
                    <MoreHorizontal size={14} aria-hidden />
                  </button>
                  {openMenu === person.id && (
                    <ul data-menu className="ui-menu">
                      <li>
                        <button
                          className="ui-menu-item"
                          onClick={() => handleMenuAction("view", person)}
                        >
                          View details
                        </button>
                      </li>
                      <li>
                        <button
                          className="ui-menu-item"
                          onClick={() => handleMenuAction("edit", person)}
                        >
                          Edit info
                        </button>
                      </li>
                      <li>
                        <button
                          className="ui-menu-item"
                          onClick={() => handleMenuAction("access", person)}
                        >
                          Edit school access
                        </button>
                      </li>
                      <li className="ui-menu-divider" />
                      <li>
                        <button
                          className="ui-menu-item is-danger"
                          onClick={() => handleMenuAction("remove", person)}
                        >
                          Remove from school
                        </button>
                      </li>
                    </ul>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SettingsFeature() {
  const { push } = useToast();
  const user = ensureSession();
  const account = currentUser()?.email?.toLowerCase() ?? "";
  const data = useMemo(() => buildSchoolData(account), [account]);
  const onboarding = useMemo(() => loadOnboarding(account), [account]);

  const [section, setSection] = useState("profile");
  const [peopleTab, setPeopleTab] = useState("people");
  const [query, setQuery] = useState("");
  const [access, setAccess] = useState("all");

  const school = user.school?.trim() || "Your school";
  const domain = (user.email.split("@")[1] ?? "school.edu.ng").toLowerCase();

  const informed = (title: string) =>
    push({
      tone: "info",
      title,
      message: "Settings are read-only in this build — changes land with the school API.",
    });

  const handlePersonAction = (action: string, person: Person) => {
    const labels: Record<string, string> = {
      view: `Opened details for ${person.name}`,
      edit: `Edited info for ${person.name}`,
      access: `Changed access for ${person.name}`,
      remove: `Removed ${person.name} from the school`,
    };
    push({
      tone: action === "remove" ? "danger" : "info",
      title: labels[action] || `Action: ${action}`,
      message: "Settings are read-only in this build — changes land with the school API.",
    });
  };

  const people = useMemo<Person[]>(() => {
    const owner: Person = {
      id: "owner",
      name: user.name?.trim() || "Administrator",
      email: user.email || "No email on this session",
      access: "Full access",
      note: "Everything",
      lastActive: "Just now",
    };
    const staff: Person[] = data.staff.slice(0, 8).map((member, index) => ({
      id: member.id,
      name: member.name,
      email: `${member.name
        .replace(/^(dr|mr|mrs|ms|prof)\.?\s+/i, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ".")
        .replace(/^\.|\.$/g, "")}@${domain}`,
      access: "Teacher portal",
      note: `${member.role} · ${member.klass}`,
      lastActive: LAST_SEEN[index] ?? "Nov 2026",
    }));
    return [owner, ...staff];
  }, [data.staff, domain, user.email, user.name]);

  const filteredPeople = people.filter((person) => {
    const matchesAccess = access === "all" || person.access === access;
    const needle = query.trim().toLowerCase();
    const matchesQuery =
      !needle || `${person.name} ${person.email}`.toLowerCase().includes(needle);
    return matchesAccess && matchesQuery;
  });

  const facts = [
    { label: "School", value: school },
    { label: "Administrator", value: user.name?.trim() || "Not set" },
    { label: "Email", value: user.email || "Not set" },
    { label: "Role", value: user.role?.trim() || "Administrator" },
    { label: "Session", value: data.session },
    { label: "Current term", value: data.currentTerm },
    { label: "Classes", value: `${onboarding?.classes.length ?? data.classes.length} configured` },
    { label: "Subjects", value: `${onboarding?.subjects.length ?? data.subjects.length} configured` },
    { label: "Grading bands", value: `${onboarding?.grading.length ?? data.grading.length} bands` },
    { label: "Fee items", value: `${onboarding?.fees.length ?? 0} on the schedule` },
  ];

  const integrations = [
    {
      name: "Supabase",
      description: "Accounts, staff records and student data.",
      icon: Database,
      connected: supabaseReady,
    },
    {
      name: "Email invitations",
      description: "Sends the set-your-password link to new staff.",
      icon: Send,
      connected: false,
    },
    {
      name: "Fee collection",
      description: "Takes card and transfer payments for school fees.",
      icon: Banknote,
      connected: false,
    },
  ];

  return (
    <ConsoleShell contentClassName="nx-main--settings">
      <SettingsLayout
        title="Settings"
        scope={{ name: school, sub: "School portfolio" }}
        actions={
          <ButtonLink to="/setup" variant="secondary" icon={<Building2 size={15} />}>
            School setup
          </ButtonLink>
        }
        nav={NAV}
        active={section}
        onSelect={setSection}
      >
        {section === "profile" ? (
          <SettingsPanel
            title="School profile"
            hint="These values come from school setup and drive every screen."
            tools={
              <ButtonLink to="/setup" variant="secondary" size="sm">
                Edit in setup
              </ButtonLink>
            }
          >
            <dl className="nx-facts">
              {facts.map((fact) => (
                <div className="nx-fact" key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>

            <div className="nx-callout">
              <Info size={17} className="nx-callout__icon" aria-hidden />
              <div className="nx-callout__body">
                <div className="nx-callout__title">Profile changes happen in school setup</div>
                <div className="nx-callout__text">
                  Classes, subjects, grading bands and the fee schedule are edited there so the
                  console stays in step with what the school actually runs.
                </div>
                <div className="nx-callout__actions">
                  <ButtonLink to="/setup" variant="secondary" size="sm">
                    Open school setup
                  </ButtonLink>
                </div>
              </div>
            </div>
          </SettingsPanel>
        ) : null}

        {section === "people" ? (
          <SettingsPanel
            title="People"
            hint="Everyone with a login to this school portfolio."
            tools={
              <>
                <label className="nx-searchbox">
                  <Search size={15} aria-hidden />
                  <input
                    className="ui-input"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search for people by name or email"
                    aria-label="Search people"
                  />
                </label>
                <MenuDropdown label="Filters">
                  <li>
                    <button
                      className="ui-menu-item"
                      onClick={() => setAccess("all")}
                    >
                      All access
                    </button>
                  </li>
                  <li>
                    <button
                      className="ui-menu-item"
                      onClick={() => setAccess("Full access")}
                    >
                      Full access
                    </button>
                  </li>
                  <li>
                    <button
                      className="ui-menu-item"
                      onClick={() => setAccess("Teacher portal")}
                    >
                      Teacher portal
                    </button>
                  </li>
                </MenuDropdown>
                <MenuDropdown label="Actions">
                  <li>
                    <button
                      className="ui-menu-item"
                      onClick={() =>
                        push({
                          tone: "info",
                          title: "Export",
                          message: "People export is not available in this build.",
                        })
                      }
                    >
                      Export
                    </button>
                  </li>
                  <li className="ui-menu-divider" />
                  <li>
                    <button
                      className="ui-menu-item is-danger"
                      onClick={() =>
                        push({
                          tone: "danger",
                          title: "Danger zone",
                          message: "Bulk actions are not available in this build.",
                        })
                      }
                    >
                      Danger zone
                    </button>
                  </li>
                </MenuDropdown>
                <ButtonLink
                  to="/staff"
                  variant="primary"
                  size="sm"
                  icon={<Plus size={14} />}
                >
                  Invite people
                </ButtonLink>
              </>
            }
            tabs={[
              { key: "people", label: "People" },
              { key: "invites", label: "Pending invites" },
            ]}
            tab={peopleTab}
            onTab={setPeopleTab}
            bodyClassName="nx-panel-body--flush"
          >
            {peopleTab === "invites" ? (
              <EmptyState
                title="No pending invitations"
                text="Invitations sent from the staff register appear here until the person sets a password."
                action={
                  <ButtonLink to="/staff" variant="secondary" size="sm">
                    Open staff register
                  </ButtonLink>
                }
              />
            ) : filteredPeople.length ? (
              <PeopleTable rows={filteredPeople} onAction={handlePersonAction} />
            ) : (
              <EmptyState
                title="No matching people"
                text="Try a different name, email or access level."
              />
            )}
          </SettingsPanel>
        ) : null}

        {section === "integrations" ? (
          <SettingsPanel
            title="Integrations"
            hint="Services this console reads and writes through."
          >
            <div className="nx-integrations">
              {integrations.map((entry) => {
                const Icon = entry.icon;
                return (
                  <div className="nx-introw" key={entry.name}>
                    <span className="nx-introw__icon" aria-hidden>
                      <Icon size={18} strokeWidth={1.75} />
                    </span>
                    <div className="nx-introw__text">
                      <div className="nx-introw__title">{entry.name}</div>
                      <div className="nx-introw__sub">{entry.description}</div>
                    </div>
                    <StatusPill tone={entry.connected ? "success" : "neutral"}>
                      {entry.connected ? "Connected" : "Not connected"}
                    </StatusPill>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        informed(entry.connected ? `${entry.name} is managed in your project` : `Connect ${entry.name}`)
                      }
                    >
                      {entry.connected ? "Manage" : "Connect"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </SettingsPanel>
        ) : null}

        {section === "security" ? (
          <SettingsPanel
            title="Security"
            hint="How administrators and teachers sign in to this school."
          >
            <div className="nx-setrows">
              <div className="nx-setrow">
                <div className="nx-setrow__text">
                  <div className="nx-setrow__title">
                    Two-factor authentication
                    <StatusPill tone="warning">Not enabled</StatusPill>
                  </div>
                  <div className="nx-setrow__sub">
                    Ask for a one-time code after the password on every administrator login.
                  </div>
                </div>
                <div className="nx-setrow__action">
                  <Button size="sm" variant="secondary" onClick={() => informed("Two-factor authentication")}>
                    Enable
                  </Button>
                </div>
              </div>

              <div className="nx-setrow">
                <div className="nx-setrow__text">
                  <div className="nx-setrow__title">
                    Session timeout
                    <StatusPill tone="neutral" dot={false}>
                      12 hours
                    </StatusPill>
                  </div>
                  <div className="nx-setrow__sub">
                    Anyone idle for longer is signed out and has to log in again.
                  </div>
                </div>
                <div className="nx-setrow__action">
                  <Button size="sm" variant="secondary" onClick={() => informed("Session timeout")}>
                    Change
                  </Button>
                </div>
              </div>

              <div className="nx-setrow">
                <div className="nx-setrow__text">
                  <div className="nx-setrow__title">
                    Allowed email domains
                    <StatusPill tone="success" dot={false}>
                      {domain}
                    </StatusPill>
                  </div>
                  <div className="nx-setrow__sub">
                    Only addresses on the school domain can be invited to this portfolio.
                  </div>
                </div>
                <div className="nx-setrow__action">
                  <Button size="sm" variant="secondary" onClick={() => informed("Allowed email domains")}>
                    Manage
                  </Button>
                </div>
              </div>

              <div className="nx-setrow">
                <div className="nx-setrow__text">
                  <div className="nx-setrow__title">Active sessions</div>
                  <div className="nx-setrow__sub">1 device signed in — this browser.</div>
                </div>
                <div className="nx-setrow__action">
                  <Button size="sm" variant="danger" onClick={() => informed("Sign out all devices")}>
                    Sign out all
                  </Button>
                </div>
              </div>
            </div>
          </SettingsPanel>
        ) : null}
      </SettingsLayout>
    </ConsoleShell>
  );
}
