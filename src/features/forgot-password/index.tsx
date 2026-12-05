import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { EnvelopeSimple, CheckCircle } from "@phosphor-icons/react";

import {
  AuthShell,
  Card,
  FormTitle,
  TextField,
  PrimaryButton,
  StatusPill,
  C,
  APP_NAME,
} from "@/components/kit";
import { authErrorMessage, supabase, supabaseReady } from "@/lib/supabase";

type Mode = "request" | "update" | "sent" | "done";

export function ForgotPasswordFeature() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("request");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  // A recovery link lands back here (or on /login?reset=1) with a session
  // already created by supabase-js. If so, skip the email step and ask for the
  // new password — this is how a teacher accepts their invitation.
  useEffect(() => {
    if (!supabaseReady) return;
    const hash = window.location.hash;
    const isRecovery =
      hash.includes("type=recovery") || window.location.search.includes("reset=1");

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setMode("update");
    });

    if (isRecovery) {
      void supabase.auth.getSession().then(({ data }) => {
        if (data.session) setMode("update");
      });
    }

    return () => listener.subscription.unsubscribe();
  }, []);

  const request = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError(undefined);
    setLoading(true);
    if (!supabaseReady) {
      window.setTimeout(() => {
        setLoading(false);
        setMode("sent");
      }, 900);
      return;
    }
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/forgot-password?reset=1`,
    });
    setLoading(false);
    if (err) {
      setError(authErrorMessage(err));
      return;
    }
    setMode("sent");
  };

  const update = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setError(undefined);
    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) {
      setError(authErrorMessage(err));
      return;
    }
    await supabase.auth.signOut().catch(() => {});
    setMode("done");
  };

  return (
    <AuthShell>
      <div style={{ maxWidth: 560, margin: "0 auto", paddingTop: 8 }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
          <StatusPill tone="amber">
            {mode === "update" ? "Set a new password" : "Password recovery"}
          </StatusPill>
        </div>

        <Card>
          {mode === "request" && (
            <>
              <FormTitle
                subtitle={`Enter the email tied to your ${APP_NAME} workspace and we'll send you a secure link to choose a new password.`}
              >
                Reset your password
              </FormTitle>

              <form onSubmit={request} noValidate>
                <TextField
                  label="Email address"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(value) => {
                    setEmail(value);
                    if (error) setError(undefined);
                  }}
                  placeholder="you@school.edu.ng"
                  autoComplete="email"
                  error={error}
                />
                <div style={{ marginTop: 22 }}>
                  <PrimaryButton type="submit" full loading={loading}>
                    {loading ? "Sending link…" : "Send reset link"}
                  </PrimaryButton>
                </div>
              </form>

              <p
                style={{
                  textAlign: "center",
                  fontSize: 13.5,
                  color: C.faint,
                  marginTop: 22,
                  marginBottom: 0,
                }}
              >
                Remembered it after all?{" "}
                <Link to="/login" style={{ color: C.green, fontWeight: 600, textDecoration: "none" }}>
                  Back to sign in
                </Link>
              </p>
            </>
          )}

          {mode === "update" && (
            <>
              <FormTitle subtitle="Choose a password for your account. You can sign in with it straight away.">
                Set your password
              </FormTitle>

              <form onSubmit={update} noValidate>
                <div style={{ display: "grid", gap: 16 }}>
                  <TextField
                    label="New password"
                    name="password"
                    type="password"
                    value={password}
                    onChange={(value) => {
                      setPassword(value);
                      if (error) setError(undefined);
                    }}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                  />
                  <TextField
                    label="Confirm password"
                    name="confirm"
                    type="password"
                    value={confirm}
                    onChange={(value) => {
                      setConfirm(value);
                      if (error) setError(undefined);
                    }}
                    placeholder="Repeat the password"
                    autoComplete="new-password"
                    error={error}
                  />
                </div>
                <div style={{ marginTop: 22 }}>
                  <PrimaryButton type="submit" full loading={loading}>
                    {loading ? "Saving…" : "Save password"}
                  </PrimaryButton>
                </div>
              </form>
            </>
          )}

          {mode === "sent" && (
            <div style={{ textAlign: "center", padding: "8px 0 4px" }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  background: C.greenWash,
                  color: "#4E6B38",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 20px",
                }}
              >
                <EnvelopeSimple size={26} weight="regular" />
              </div>

              <FormTitle>Check your inbox</FormTitle>

              <p style={{ fontSize: 14.5, color: C.muted, margin: "-10px auto 20px", maxWidth: 360, lineHeight: 1.6 }}>
                We sent a reset link to <strong style={{ color: C.ink }}>{email}</strong>. It expires in 30
                minutes — check your spam folder if it hasn't arrived.
              </p>

              <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
                <StatusPill tone="green">Link sent</StatusPill>
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <Link
                  to="/login"
                  style={{
                    background: C.ink,
                    border: `1px solid ${C.ink}`,
                    borderRadius: 999,
                    padding: "14px 26px",
                    color: C.paper,
                    fontSize: 14,
                    fontWeight: 700,
                    letterSpacing: "0.4px",
                    textTransform: "uppercase",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                >
                  Back to sign in
                </Link>
                <PrimaryButton
                  onClick={() => {
                    setMode("request");
                    setEmail("");
                  }}
                >
                  Use a different email
                </PrimaryButton>
              </div>
            </div>
          )}

          {mode === "done" && (
            <div style={{ textAlign: "center", padding: "8px 0 4px" }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  background: C.greenWash,
                  color: "#4E6B38",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 20px",
                }}
              >
                <CheckCircle size={28} />
              </div>
              <FormTitle subtitle="Your password has been updated.">All set</FormTitle>
              <PrimaryButton onClick={() => navigate("/login")}>Go to sign in</PrimaryButton>
            </div>
          )}
        </Card>
      </div>
    </AuthShell>
  );
}
