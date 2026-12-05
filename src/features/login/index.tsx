import { postAuthDestination } from "@/lib/onboarding-store";
import { setCurrentUser } from "@/lib/session";

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  AuthShell,
  Logo,
  TextField,
  PrimaryButton,
  AuthLoader,
  AuthFormSkeleton,
  Spinner,
  C,
  APP_NAME,
} from "@/components/kit";
import { CaretLeft, GoogleLogo, AppleLogo } from "@phosphor-icons/react";
import { loginEmailFor } from "@/lib/academics";
import {
  authErrorMessage,
  OAUTH_PROVIDERS,
  oauthRedirect,
  supabase,
  supabaseReady,
} from "@/lib/supabase";

// ── NOTION-STYLE LOGIN ────────────────────────────────────────────────────────
// One identifier field that accepts a school email OR a student reg number.
// School emails on an SSO domain flip the button to "Continue with SSO" and
// hand off to the school's identity provider (staff route). Everyone else
// continues to a password step, verified against Supabase Auth. Social tiles
// start the real OAuth flow. Every button carries a loading state, and any
// operation that drags escalates to the full-page loader.

type Step = "identifier" | "password";
// Which workspace the credentials belong to. Admins keep the existing
// setup-aware routing; teachers and students land in their own portals.
type SignInRole = "admin" | "teacher" | "student";

// Domains configured for SAML SSO in the demo. Replace with a real lookup.
const SSO_DOMAINS = ["school.edu.ng", "staff.school.edu.ng"];
// The one domain the demo IdP actually accepts; others show the
// "not configured" error from the reference.
const SSO_ACTIVE = "school.edu.ng";

const EMAIL_RE = /^\S+@\S+\.\S+$/;
// Reg numbers like "NEX/2024/0134", "SC2024-0134", "24987" — 4+ chars with a digit.
const REG_RE = /^(?=[\w/-]{4,}$)(?=.*\d)[\w/-]+$/;

const ssoDomainOf = (id: string) => {
  if (!EMAIL_RE.test(id)) return null;
  const domain = id.split("@")[1]?.toLowerCase() ?? "";
  return SSO_DOMAINS.includes(domain) ? domain : null;
};

export function LoginFeature() {
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("identifier");
  const [signInRole, setSignInRole] = useState<SignInRole>("admin");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [identifierBusy, setIdentifierBusy] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [providerBusy, setProviderBusy] = useState<string | null>(null);

  // Simulated latency only for the fake SSO demo path; real Supabase calls
  // need none. In dev you can append ?slow=<ms> to preview the loaders.
  const SIM_MS = import.meta.env.DEV
    ? Math.min(Number(new URLSearchParams(window.location.search).get("slow")) || 700, 30000)
    : 700;

  // Slow-watch: escalate to the full-page loader if an operation drags on.
  // Once shown, the loader stays visible for at least 2 seconds so it never
  // flashes and disappears instantly.
  const [slow, setSlow] = useState(false);
  const slowTimer = useRef<number | undefined>(undefined);
  const slowStartTime = useRef<number | null>(null);

  // Page-load loader: shown for at least 2 seconds on mount so the form never
  // flashes in before the hero is ready. It hands over to a form skeleton, so
  // the real fields only appear once the page has genuinely settled.
  const [pageLoading, setPageLoading] = useState(true);
  const [skeleton, setSkeleton] = useState(true);
  useEffect(() => {
    const loader = window.setTimeout(() => setPageLoading(false), 2000);
    const skel = window.setTimeout(() => setSkeleton(false), 2700);
    return () => {
      window.clearTimeout(loader);
      window.clearTimeout(skel);
    };
  }, []);

  const beginSlowWatch = () => {
    setSlow(false);
    slowStartTime.current = null;
    window.clearTimeout(slowTimer.current);
    slowTimer.current = window.setTimeout(() => {
      slowStartTime.current = Date.now();
      setSlow(true);
    }, 5000);
  };
  const endSlowWatch = () => {
    window.clearTimeout(slowTimer.current);
    if (!slow) return;
    if (!slowStartTime.current) {
      setSlow(false);
      return;
    }
    const elapsed = Date.now() - slowStartTime.current;
    const remaining = Math.max(0, 2000 - elapsed);
    if (remaining === 0) {
      setSlow(false);
    } else {
      slowTimer.current = window.setTimeout(() => setSlow(false), remaining);
    }
  };
  // Clear the slow-watch timer if the component unmounts mid-flight.
  useEffect(() => () => window.clearTimeout(slowTimer.current), []);

  const busy = identifierBusy || passwordBusy || providerBusy != null;

  const [navigating, setNavigating] = useState(false);

  const finish = (who?: { name?: string; email?: string }) => {
    setNavigating(true);
    const roleLabel =
      signInRole === "student" ? "Student" : signInRole === "teacher" ? "Teacher" : "Administrator";
    window.setTimeout(() => {
      setCurrentUser({
        name: who?.name ?? "",
        email: who?.email ?? "",
        school: "",
        role: roleLabel,
      });
      endSlowWatch();
      setIdentifierBusy(false);
      setPasswordBusy(false);
      setProviderBusy(null);
      const account = (who?.email ?? identifier).toLowerCase();
      // Teachers and students own dedicated portals; admins route by THIS
      // account's setup state (wizard first, then the console).
      if (signInRole === "teacher") navigate("/teacher");
      else if (signInRole === "student") navigate("/student");
      else navigate(postAuthDestination(account));
    }, 800);
  };

  const submitIdentifier = () => {
    const id = identifier.trim();
    if (!id) {
      setError("Enter your school email or registration number.");
      return;
    }
    if (!EMAIL_RE.test(id) && !REG_RE.test(id)) {
      setError("That doesn't look like an email or a reg number.");
      return;
    }
    setError(undefined);
    setIdentifierBusy(true);
    const domain = ssoDomainOf(id);
    if (domain) {
      beginSlowWatch();
      window.setTimeout(() => {
        endSlowWatch();
        setIdentifierBusy(false);
        // TODO: hand off to the school's SAML/OIDC provider.
        if (domain === SSO_ACTIVE) {
          finish({ email: id });
        } else {
          setError("This email is not configured for SSO. Please contact your administrator.");
        }
      }, SIM_MS);
      return;
    }
    // Plain email/reg number → password step (no network needed to show it).
    setIdentifierBusy(false);
    setStep("password");
  };

  const submitPassword = async () => {
    if (password.length < 6) {
      setError("Passwords are at least 6 characters.");
      return;
    }
    setError(undefined);
    setPasswordBusy(true);
    beginSlowWatch();
    if (!supabaseReady) {
      // No credentials configured — demo fallback so the flow still completes.
      window.setTimeout(() => finish({ email: identifier }), SIM_MS);
      return;
    }
    // Students type their registration number; auth needs the address tied to
    // it, so resolve it on the server first (portal_login_email).
    let email = identifier.trim();
    if (!EMAIL_RE.test(email)) {
      const resolved = await loginEmailFor(email);
      if (!resolved) {
        endSlowWatch();
        setPasswordBusy(false);
        setError(
          "No account found for that registration number. Check it with the school office, or sign in with your email.",
        );
        return;
      }
      email = resolved;
    }

    const { data, error: err } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (err) {
      endSlowWatch();
      setPasswordBusy(false);
      setError(authErrorMessage(err));
      return;
    }
    const meta = data.user?.user_metadata ?? {};
    finish({
      name: (meta.full_name as string) || (meta.name as string) || "",
      email: data.user?.email ?? email,
    });
  };

  const connectWithProvider = async (provider: string) => {
    if (busy) return;
    setError(undefined);
    setProviderBusy(provider);
    beginSlowWatch();
    const known = OAUTH_PROVIDERS.find((p) => p.id === provider);
    if (!supabaseReady || !known) {
      // Demo fallback when Supabase isn't configured yet.
      window.setTimeout(() => finish(), SIM_MS);
      return;
    }
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: known.id,
      options: { redirectTo: oauthRedirect() },
    });
    if (err) {
      endSlowWatch();
      setProviderBusy(null);
      setError(authErrorMessage(err));
    }
    // On success the browser redirects to the provider — nothing else to do.
  };

  const at = (s: Step) => step === s;

  return (
    <AuthShell
      footer={
        <p style={{ margin: 0, textAlign: "center", fontSize: 13, color: C.muted, lineHeight: 1.6 }}>
          New to {APP_NAME}?{" "}
          <br />
          <Link to="/signup" style={{ color: "#1264A3", fontWeight: 500, textDecoration: "none" }}>
            Create an account
          </Link>
        </p>
      }
    >
      {pageLoading || slow || passwordBusy || identifierBusy || providerBusy != null || navigating ? (
        <AuthLoader />
      ) : skeleton ? (
        <AuthFormSkeleton />
      ) : (
        <div style={{ maxWidth: 460, margin: "0 auto", paddingTop: "9vh" }}>
        {/* Centered brand + headline, Notion-style */}
        <div className="nx-fade-up" style={{ display: "flex", justifyContent: "center", marginBottom: 26 }}>
          <Logo size={26} />
        </div>
        <h1
          className="nx-fade-up"
          style={{ textAlign: "center", fontSize: 27, fontWeight: 700, margin: 0, letterSpacing: "-0.4px", animationDelay: "60ms" }}
        >
          Enter your email to sign in
        </h1>
        <p
          className="nx-fade-up"
          style={{ textAlign: "center", fontSize: 22, fontWeight: 600, color: C.muted, margin: "4px 0 34px", animationDelay: "120ms" }}
        >
          Or choose another way to sign in.
        </p>

        {/* ── ROLE: which workspace these credentials open ─────────────── */}
        <div
          className="nx-fade-up"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 4,
            background: C.blob,
            borderRadius: "var(--radius-control)",
            padding: 4,
            marginBottom: 26,
            animationDelay: "150ms",
          }}
        >
          {(
            [
              { key: "admin" as SignInRole, label: "School admin" },
              { key: "teacher" as SignInRole, label: "Teacher" },
              { key: "student" as SignInRole, label: "Student" },
            ]
          ).map((option) => {
            const active = signInRole === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSignInRole(option.key);
                  setError(undefined);
                }}
                style={{
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontSize: 12.5,
                  fontWeight: active ? 650 : 500,
                  color: active ? C.ink : C.muted,
                  background: active ? C.white : "transparent",
                  borderRadius: "var(--radius-control)",
                  padding: "9px 8px",
                  boxShadow: active ? "0 2px 8px rgba(30,35,20,0.10)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* ── STEP: IDENTIFIER (email / reg number / SSO) ──────────────── */}
        {at("identifier") && (
          <form
            key="identifier"
            className="nx-fade-up"
            onSubmit={(e) => {
              e.preventDefault();
              submitIdentifier();
            }}
            noValidate
          >
            <div style={{ marginBottom: 24 }}>
              <TextField
                label="Email or Reg number"
                name="identifier"
                value={identifier}
                onChange={(v) => {
                  setIdentifier(v);
                  if (error) setError(undefined);
                }}
                placeholder="name@work-email.com"
                autoComplete="username"
                error={error}
                clearable
              />
            </div>
            <PrimaryButton type="submit" full loading={identifierBusy}>
              {identifierBusy
                ? ssoDomainOf(identifier)
                  ? "Connecting…"
                  : "Checking…"
                : ssoDomainOf(identifier)
                  ? "Continue with SSO"
                  : "Sign in with email"}
            </PrimaryButton>

            <Divider />

            <GoogleAppleTiles
              busy={providerBusy}
              disabled={busy}
              onProvider={connectWithProvider}
            />
          </form>
        )}

        {/* ── STEP: PASSWORD ───────────────────────────────────────────── */}
        {at("password") && (
          <form
            key="password"
            className="nx-fade-up"
            onSubmit={(e) => {
              e.preventDefault();
              submitPassword();
            }}
            noValidate
          >
            <div style={{ marginBottom: 20 }}>
              <TextField
                label="Email or Reg number"
                name="identifier"
                value={identifier}
                onChange={(v) => setIdentifier(v)}
                autoComplete="username"
                clearable
              />
            </div>
            <div style={{ height: 14 }} />
            <div style={{ marginBottom: 20 }}>
              <TextField
                label="Password"
                name="password"
                type="password"
                value={password}
                onChange={(v) => {
                  setPassword(v);
                  if (error) setError(undefined);
                }}
                placeholder="Enter your password"
                autoComplete="current-password"
                error={error}
              />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                margin: "10px 2px 22px",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setError(undefined);
                  setPassword("");
                  setStep("identifier");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: C.faint,
                  fontSize: 13.5,
                  fontWeight: 500,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: 0,
                }}
              >
                <CaretLeft size={14} weight="bold" />
                Back
              </button>
              <Link
                to="/forgot-password"
                style={{ fontSize: 13.5, fontWeight: 500, color: C.green, textDecoration: "none" }}
              >
                Forgot password?
              </Link>
            </div>
            <PrimaryButton type="submit" full loading={passwordBusy}>
              {passwordBusy ? "Signing in…" : "Continue"}
            </PrimaryButton>
          </form>
        )}


      </div>
      )}
    </AuthShell>
  );
}

function GoogleAppleTiles({
  busy,
  disabled,
  onProvider,
}: {
  busy: string | null;
  disabled: boolean;
  onProvider: (provider: string, label: string) => void;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {[
        { id: "google", label: "Google", icon: <GoogleLogo size={17} /> },
        { id: "apple", label: "Apple", icon: <AppleLogo size={17} /> },
      ].map((provider) => (
        <button
          key={provider.id}
          type="button"
          disabled={disabled}
          onClick={() => onProvider(provider.id, provider.label)}
          style={{
            height: 44,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 9,
            background: C.white,
            border: `1px solid ${C.line}`,
            borderRadius: "var(--radius-control)",
            color: C.ink,
            fontSize: 13.5,
            fontWeight: 600,
            fontFamily: "inherit",
            cursor: disabled ? "not-allowed" : "pointer",
            opacity: disabled ? 0.6 : 1,
          }}
        >
          {busy === provider.id ? <Spinner size={16} color={C.green} /> : provider.icon}
          {provider.label}
        </button>
      ))}
    </div>
  );
}

function Divider() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        color: C.faint,
        fontSize: 12.5,
        margin: "24px 0 20px",
      }}
    >
      <span style={{ flex: 1, height: 1, background: C.lineSoft }} />
      or continue with
      <span style={{ flex: 1, height: 1, background: C.lineSoft }} />
    </div>
  );
}

