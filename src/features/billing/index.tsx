// ── BILLING & PAYMENTS ────────────────────────────────────────────────────────
// The billing hub: the accounts that pay the school's bills, the payment
// methods behind them, recent activity and credit. Mirrors a business billing
// console — section card on the left, one working panel on the right — with
// the money coming from the same fee data as the Fees screen.

import { useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  CreditCard,
  Info,
  Landmark,
  MoreHorizontal,
  Plus,
  ReceiptText,
  Search,
  SlidersHorizontal,
  Telescope,
  Wallet,
  X,
} from "lucide-react";

import { ConsoleShell } from "@/components/console/ConsoleShell";
import {
  SettingsLayout,
  SettingsPanel,
  type SettingsGroup,
} from "@/components/console/SettingsLayout";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { buildSchoolData } from "@/lib/school-data";
import { currentUser, ensureSession } from "@/lib/session";

const BILLING_NAV: SettingsGroup[] = [
  {
    key: "billing",
    label: "Billing",
    icon: Landmark,
    items: [
      { key: "accounts", label: "Accounts", icon: Landmark },
      { key: "methods", label: "Payment methods", icon: CreditCard },
    ],
  },
  {
    key: "payments",
    label: "Payments",
    icon: ReceiptText,
    items: [
      { key: "activity", label: "Payment activity", icon: ReceiptText },
      { key: "credit", label: "Credit lines", icon: Wallet },
    ],
  },
];

const money = (amount: number) =>
  `₦${Math.round(amount).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const DASH = "—";

export function BillingFeature() {
  const { push } = useToast();
  const user = ensureSession();
  const account = currentUser()?.email?.toLowerCase() ?? "";
  const data = useMemo(() => buildSchoolData(account), [account]);

  const [section, setSection] = useState("accounts");
  const [accountTab, setAccountTab] = useState("fee");
  const [activityTab, setActivityTab] = useState("fee");
  const [query, setQuery] = useState("");
  const [banner, setBanner] = useState(true);

  const school = user.school?.trim() || "Your school";
  const rate = data.collected / Math.max(1, data.expected);
  const perStudent = data.expected / Math.max(1, data.students.length);

  // One fee account per class, with the same per-class spread as the Fees page.
  const feeAccounts = data.population.map((row, index) => {
    const expected = perStudent * row.students;
    const classRate = Math.min(0.98, Math.max(0.4, rate + ((index % 5) - 2) * 0.06));
    const collected = expected * classRate;
    return {
      id: `NX-${48210 + index * 37}`,
      name: `${row.name} fees`,
      klass: row.name,
      students: row.students,
      staff: row.staff,
      expected,
      collected,
      outstanding: expected - collected,
    };
  });

  const outstandingTotal = feeAccounts.reduce((sum, entry) => sum + entry.outstanding, 0);
  const payrollTotal = data.staffCount * 145000;

  const needle = query.trim().toLowerCase();
  const visibleAccounts = feeAccounts.filter(
    (entry) => !needle || `${entry.name} ${entry.id}`.toLowerCase().includes(needle),
  );

  const informed = (title: string) =>
    push({
      tone: "info",
      title,
      message: "Billing is read-only in this build — payments wire up with the school API.",
    });

  return (
    <ConsoleShell contentClassName="nx-main--settings">
      <SettingsLayout
        title="Billing & payments"
        scope={{ name: school, sub: "School portfolio" }}
        actions={
          <Button variant="secondary" icon={<CreditCard size={15} />} onClick={() => informed("Payment settings")}>
            Payment settings
          </Button>
        }
        nav={BILLING_NAV}
        active={section}
        onSelect={setSection}
      >
        {section === "accounts" ? (
          <SettingsPanel
            title="Accounts"
            tools={
              <>
                <label className="nx-searchbox">
                  <Search size={15} aria-hidden />
                  <input
                    className="ui-input"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by name…"
                    aria-label="Search accounts"
                  />
                </label>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<SlidersHorizontal size={14} />}
                  onClick={() => informed("Account filters")}
                >
                  Filters
                </Button>
              </>
            }
            tabs={[
              { key: "fee", label: "Fee accounts" },
              { key: "payroll", label: "Payroll" },
            ]}
            tab={accountTab}
            onTab={setAccountTab}
            bodyClassName="nx-panel-body--flush"
          >
            <div className="nx-tablescroll">
              <table className="ui-table">
                <thead>
                  {accountTab === "fee" ? (
                    <tr>
                      <th>Account</th>
                      <th>Status</th>
                      <th>How you&apos;ll pay</th>
                      <th className="is-right">Outstanding balance</th>
                      <th />
                    </tr>
                  ) : (
                    <tr>
                      <th>Account</th>
                      <th>Staff</th>
                      <th>Status</th>
                      <th>How you&apos;ll pay</th>
                      <th className="is-right">Monthly payroll</th>
                    </tr>
                  )}
                </thead>
                <tbody>
                  {accountTab === "fee"
                    ? visibleAccounts.map((entry) => (
                        <tr key={entry.id}>
                          <td>
                            <div className="ui-table__identity">
                              <span className="nx-account-mark" aria-hidden>
                                <Landmark size={17} strokeWidth={1.75} />
                              </span>
                              <div style={{ minWidth: 0 }}>
                                <div className="ui-table__primary">{entry.name}</div>
                                <div className="ui-table__secondary">ID: {entry.id}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="nx-live">
                              <span className="nx-live__dot" aria-hidden />
                              Active
                            </span>
                          </td>
                          <td className="nx-muted-cell">No payment method</td>
                          <td className="is-right ui-table__primary">{money(entry.outstanding)}</td>
                          <td className="is-right">
                            <span className="nx-cell-actions">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => informed("Add a payment method")}
                              >
                                Add payment method
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                aria-label={`More options for ${entry.name}`}
                                onClick={() => informed(`${entry.name} options`)}
                              >
                                <MoreHorizontal size={16} />
                              </Button>
                            </span>
                          </td>
                        </tr>
                      ))
                    : feeAccounts.map((entry) => (
                        <tr key={`payroll-${entry.id}`}>
                          <td>
                            <div className="ui-table__identity">
                              <span className="nx-account-mark" aria-hidden>
                                <ReceiptText size={17} strokeWidth={1.75} />
                              </span>
                              <div style={{ minWidth: 0 }}>
                                <div className="ui-table__primary">{entry.klass} payroll</div>
                                <div className="ui-table__secondary">ID: PY-{entry.id.slice(3)}</div>
                              </div>
                            </div>
                          </td>
                          <td>{entry.staff}</td>
                          <td>
                            <span className="nx-live">
                              <span className="nx-live__dot" aria-hidden />
                              Active
                            </span>
                          </td>
                          <td className="nx-muted-cell">No payment method</td>
                          <td className="is-right ui-table__primary">{money(entry.staff * 145000)}</td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>

            {accountTab === "fee" && !visibleAccounts.length ? (
              <EmptyState title="No matching accounts" text="Try a different class name or account ID." />
            ) : null}

            {accountTab === "payroll" ? (
              <div className="nx-panel-foot">
                <span>
                  {data.staffCount} staff across {feeAccounts.length} classes
                </span>
                <strong>{money(payrollTotal)} a month</strong>
              </div>
            ) : null}
          </SettingsPanel>
        ) : null}

        {section === "methods" ? (
          <SettingsPanel
            title="Payment methods"
            tools={
              <Button size="sm" variant="secondary" onClick={() => informed("Manage access")}>
                Manage access
              </Button>
            }
          >
            <div className="nx-methodhead">
              <span className="nx-account-mark" aria-hidden>
                <Building2 size={18} strokeWidth={1.75} />
              </span>
              <div className="nx-methodhead__text">
                <div className="nx-methodhead__title">School portfolio: {school}</div>
                <div className="nx-methodhead__sub">
                  Payment methods available to accounts in this portfolio.{" "}
                  <button
                    type="button"
                    className="nx-linkbtn"
                    onClick={() => informed("Payment method availability")}
                  >
                    About payment method availability
                  </button>
                </div>
              </div>
              <Button
                variant="secondary"
                icon={<Plus size={15} />}
                onClick={() => informed("Add business payment method")}
              >
                Add business payment method
              </Button>
            </div>

            <div className="nx-callout">
              <Info size={17} className="nx-callout__icon" aria-hidden />
              <div className="nx-callout__body">
                <div className="nx-callout__title">Manage who can make changes to payment information</div>
                <div className="nx-callout__text">
                  To modify billing or payments information for {school}, you need to designate who
                  is allowed to manage financial information.
                </div>
                <div className="nx-callout__actions">
                  <Button size="sm" variant="secondary" onClick={() => informed("Manage access")}>
                    Manage access
                  </Button>
                </div>
              </div>
            </div>

            <EmptyState
              icon={<Telescope size={24} strokeWidth={1.6} />}
              title="No business payment methods yet"
              text="Payment methods you add here can be available to every account in this portfolio."
            />

            <div className="nx-subhead">Payment methods by account</div>
            <div className="nx-tablescroll">
              <table className="ui-table">
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>Payment method</th>
                    <th className="is-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {feeAccounts.map((entry) => (
                    <tr key={`method-${entry.id}`}>
                      <td>
                        <div className="ui-table__identity">
                          <span className="nx-account-mark" aria-hidden>
                            <Landmark size={17} strokeWidth={1.75} />
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div className="ui-table__primary">{entry.name}</div>
                            <div className="ui-table__secondary">ID: {entry.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="nx-muted-cell">No payment method</td>
                      <td className="is-right">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => informed(`Add a payment method for ${entry.name}`)}
                        >
                          Add payment method
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SettingsPanel>
        ) : null}

        {section === "activity" ? (
          <SettingsPanel
            title="Payment activity"
            tools={
              <>
                <Button size="sm" variant="secondary" onClick={() => informed("Payment settings")}>
                  Payment settings
                </Button>
                <select
                  className="ui-select nx-select-sm"
                  value={activityTab}
                  onChange={(event) => setActivityTab(event.target.value)}
                  aria-label="Account"
                >
                  <option value="fee">Fee accounts</option>
                  <option value="payroll">Payroll</option>
                </select>
              </>
            }
            tabs={[
              { key: "fee", label: "Fee accounts" },
              { key: "payroll", label: "Payroll" },
            ]}
            tab={activityTab}
            onTab={setActivityTab}
            bodyClassName="nx-panel-body--flush"
          >
            {banner ? (
              <div className="nx-panel-pad">
                <div className="nx-banner">
                  <Info size={18} className="nx-banner__icon" aria-hidden />
                  <div className="nx-banner__body">
                    <div className="nx-banner__title">Set up your account</div>
                    <div className="nx-banner__text">
                      Simply add your first payment method and billing details.
                    </div>
                    <div className="nx-banner__actions">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setSection("methods");
                          setBanner(false);
                        }}
                      >
                        Get started
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => setBanner(false)}>
                        Dismiss
                      </Button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="nx-iconbtn"
                    aria-label="Dismiss"
                    onClick={() => setBanner(false)}
                  >
                    <X size={16} strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            ) : null}

            <div className="nx-panel-pad">
              <div className="nx-activity-head">
                <div style={{ minWidth: 0 }}>
                  <div className="nx-activity-label">{activityTab === "fee" ? "Fee account" : "Payroll account"}</div>
                  <div className="nx-activity-name">
                    {school} <span className="nx-muted">({feeAccounts[0]?.id ?? DASH})</span>
                  </div>
                </div>
                <div className="nx-activity-balance">
                  <div className="nx-activity-label">
                    Outstanding balance
                    <Info size={12} aria-hidden />
                  </div>
                  <div className="nx-activity-amount">
                    {activityTab === "fee" ? money(outstandingTotal) : money(payrollTotal)}
                  </div>
                </div>
              </div>
            </div>

            <div className="ui-toolbar">
              <select className="ui-select" style={{ width: "auto" }} aria-label="Activity type">
                <option>Transactions</option>
                <option>Payments</option>
              </select>
              <label className="nx-searchbox">
                <Search size={15} aria-hidden />
                <input className="ui-input" placeholder="Search by transaction ID…" aria-label="Search by transaction ID" />
              </label>
              <label className="nx-searchbox">
                <Search size={15} aria-hidden />
                <input className="ui-input" placeholder="Reference number" aria-label="Reference number" />
              </label>
              <span className="nx-datepill">
                <CalendarDays size={14} aria-hidden />
                Nov 29, 2026 – Dec 5, 2026
              </span>
            </div>

            <EmptyState
              icon={<Telescope size={24} strokeWidth={1.6} />}
              title="No payment activity yet"
              text="Once a payment method is added, every fee payment and payout shows up here."
            />
          </SettingsPanel>
        ) : null}

        {section === "credit" ? (
          <SettingsPanel
            title="Credit lines"
            hint="Credit lets accounts keep paying when the balance runs low."
          >
            <div className="nx-credit">
              <div>
                <div className="nx-activity-label">Available credit</div>
                <div className="nx-credit-amount">{money(0)}</div>
              </div>
              <div>
                <div className="nx-activity-label">Outstanding</div>
                <div className="nx-credit-amount">{money(0)}</div>
              </div>
              <div>
                <div className="nx-activity-label">Next review</div>
                <div className="nx-credit-amount">{DASH}</div>
              </div>
            </div>

            <EmptyState
              icon={<Wallet size={24} strokeWidth={1.6} />}
              title="No credit line yet"
              text="Request a credit line once billing is set up so fee collection never stalls."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Plus size={14} />}
                  onClick={() => informed("Request a credit line")}
                >
                  Request a credit line
                </Button>
              }
            />
          </SettingsPanel>
        ) : null}
      </SettingsLayout>
    </ConsoleShell>
  );
}
