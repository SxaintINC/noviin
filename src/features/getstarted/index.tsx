import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, User, Users } from "@phosphor-icons/react";

import {
  AuthShell,
  Card,
  NoviinMark,
  PrimaryButton,
  C,
  APP_NAME,
} from "@/components/kit";
import { setCurrentUser } from "@/lib/session";
import { postAuthDestination } from "@/lib/onboarding-store";

type Step = "welcome" | "school" | "name" | "photo" | "done";

const STEPS: { id: Step; label: string }[] = [
  { id: "welcome", label: "Welcome" },
  { id: "school", label: "School" },
  { id: "name", label: "You" },
  { id: "photo", label: "Photo" },
];

export function GetstartedFeature() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("welcome");
  const [schoolName, setSchoolName] = useState("");
  const [userName, setUserName] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [creating, setCreating] = useState(false);

  const currentIndex = STEPS.findIndex((s) => s.id === step);

  const next = useCallback(() => {
    const i = STEPS.findIndex((s) => s.id === step);
    if (i < STEPS.length - 1) {
      setStep(STEPS[i + 1].id);
    }
  }, [step]);

  const back = useCallback(() => {
    const i = STEPS.findIndex((s) => s.id === step);
    if (i > 0) {
      setStep(STEPS[i - 1].id);
    }
  }, [step]);

  const finish = async () => {
    setCreating(true);
    try {
      setCurrentUser({
        name: userName,
        email: "",
        school: schoolName,
        role: "Super Administrator",
      });
      await new Promise((r) => setTimeout(r, 600));
      navigate(postAuthDestination(""), { replace: true });
    } catch {
      /* fall back to dashboard */
      navigate("/home", { replace: true });
    } finally {
      setCreating(false);
    }
  };

  return (
    <AuthShell>
      <div
        className="getstarted-root"
        style={{
          minHeight: "100dvh",
          background: "#F3F4F6",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {/* Decorative glow behind the card */}
        <div
          className="getstarted-glow"
          style={{
            position: "absolute",
            width: 560,
            height: 560,
            borderRadius: "50%",
            background: "#DDE7DE",
            filter: "blur(80px)",
            top: "-120px",
            left: "-120px",
            opacity: 0.6,
            pointerEvents: "none",
          }}
        />
        <div
          className="getstarted-glow"
          style={{
            position: "absolute",
            width: 560,
            height: 560,
            borderRadius: "50%",
            background: "#CDE8CA",
            filter: "blur(80px)",
            bottom: "-120px",
            right: "-120px",
            opacity: 0.6,
            pointerEvents: "none",
          }}
        />

        {/* ── CENTERED CARD ── */}
        <Card
          style={{
            maxWidth: 960,
            width: "92vw",
            minHeight: 640,
            background: C.white,
            position: "relative",
            overflow: "hidden",
            boxShadow:
              "0 24px 60px rgba(30, 35, 20, 0.10), 0 8px 24px rgba(30, 35, 20, 0.06)",
          }}
        >
          {/* Left: step content */}
          <div
            className="getstarted-pane"
            style={{
              padding: "40px 48px 40px 40px",
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Progress dots */}
            <div
              style={{
                display: "flex",
                gap: 6,
                marginBottom: 32,
              }}
            >
              {STEPS.map((s, i) => (
                <div
                  key={s.id}
                  style={{
                    width: i <= currentIndex ? 24 : 8,
                    height: 8,
                    borderRadius: 4,
                    background:
                      i <= currentIndex ? C.green : "#E7E5E0",
                    flexShrink: 0,
                    transition: "all 0.3s ease",
                  }}
                />
              ))}
            </div>

            {/* Step content */}
            {step === "welcome" && (
              <WelcomeStep
                agreeTerms={agreeTerms}
                setAgreeTerms={setAgreeTerms}
                onNext={next}
              />
            )}
            {step === "school" && (
              <SchoolStep
                value={schoolName}
                onChange={setSchoolName}
                onBack={back}
                onNext={() => {
                  if (!schoolName.trim()) return;
                  next();
                }}
                disabled={!schoolName.trim()}
              />
            )}
            {step === "name" && (
              <NameStep
                value={userName}
                onChange={setUserName}
                onBack={back}
                onNext={() => {
                  if (!userName.trim()) return;
                  next();
                }}
                disabled={!userName.trim()}
              />
            )}
            {step === "photo" && (
              <PhotoStep
                photoUrl={photoUrl}
                onChange={setPhotoUrl}
                onBack={back}
                onNext={finish}
                creating={creating}
              />
            )}
          </div>

          {/* Right: workspace preview */}
          <div
            className="getstarted-preview"
            style={{
              width: 320,
              borderLeft: `1px solid ${C.lineSoft}`,
              background: "#FAF9F5",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ padding: "24px 28px 16px" }}>
              <NoviinMark size={28} />
              <div style={{ marginTop: 8, fontSize: 18, fontWeight: 700, color: C.ink, letterSpacing: "-0.4px" }}>
                {schoolName || "Noviin"}
              </div>
              <div style={{ marginTop: 4, fontSize: 13, color: C.muted }}>
                {userName || "Your new school workspace"}
              </div>
            </div>
            <div style={{ padding: 0, flex: 1, overflow: "hidden", position: "relative" }}>
              {/* Preview sidebar */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: "flex",
                  flexDirection: "column",
                  padding: "14px 10px",
                  gap: 8,
                  fontSize: 13,
                  color: "#6B6558",
                  fontWeight: 500,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.ink, fontWeight: 600 }}>
                  <Users size={14} />
                  People
                </div>
                <div style={{ opacity: 0.6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.green }} />
                    <span>darlingtonaj8 — you</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ opacity: 0.5 }}>&gt;</span>
                    <span>Your teammate</span>
                  </div>
                </div>
                <div style={{ marginTop: 10, borderTop: `1px solid ${C.lineSoft}`, paddingTop: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.ink, fontWeight: 600 }}>
                    Channels
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
                    <span style={{ width: 12, height: 12, borderRadius: 2, background: "#E7E5E0" }} />
                    <span style={{ opacity: 0.6 }}>General</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                    <span style={{ width: 12, height: 12, borderRadius: 2, background: "#E7E5E0" }} />
                    <span style={{ opacity: 0.6 }}>Announcements</span>
                  </div>
                </div>
              </div>
              {/* Preview content area */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: "#FAF9F5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#B0A99C",
                  fontSize: 15,
                  fontWeight: 500,
                }}
              >
                Workspace preview
              </div>
            </div>
          </div>
        </Card>
      </div>
    </AuthShell>
  );
}

// ── STEP: WELCOME ──
function WelcomeStep({
  agreeTerms,
  setAgreeTerms,
  onNext,
}: {
  agreeTerms: boolean;
  setAgreeTerms: (v: boolean) => void;
  onNext: () => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, flex: 1 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 8,
        }}
      >
        <NoviinMark size={40} />
        <span style={{ fontSize: 34, fontWeight: 800, color: C.ink, letterSpacing: "-1px", lineHeight: 1.1 }}>
          Create your school
        </span>
      </div>
      <p style={{ fontSize: 17, color: C.muted, lineHeight: 1.6, margin: 0 }}>
        Set up {APP_NAME} for your school — name your workspace, add your
        details, and you&rsquo;re ready to go.
      </p>
      <div style={{ marginTop: 28 }}>
        <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", fontSize: 15, color: C.ink, fontWeight: 500, lineHeight: 1.6 }}>
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            style={{
              width: 18,
              height: 18,
              accentColor: C.green,
              marginTop: 2,
            }}
          />
          <span>
            I agree to the <span style={{ textDecoration: "underline", fontWeight: 600, color: C.ink }}>Terms of Service</span> and{" "}
            <span style={{ textDecoration: "underline", fontWeight: 600, color: C.ink }}>Privacy Policy</span>.
          </span>
        </label>
      </div>
      <div style={{ marginTop: 6, fontSize: 12.5, color: C.faint }}>
        You can update your school details anytime from Settings.
      </div>

      <div style={{ marginTop: 40 }}>
        <PrimaryButton
          full
          disabled={!agreeTerms}
          onClick={onNext}
          style={{
            background: C.green,
            padding: "14px 28px",
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          Create workspace
          <ArrowRight size={16} weight="bold" style={{ marginLeft: 8 }} />
        </PrimaryButton>
      </div>
    </div>
  );
}

// ── STEP: SCHOOL NAME ──
function SchoolStep({
  value,
  onChange,
  onBack,
  onNext,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  onBack: () => void;
  onNext: () => void;
  disabled: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
      <div style={{ fontSize: 34, fontWeight: 800, color: C.ink, letterSpacing: "-1px", lineHeight: 1.1 }}>
        Name your school
      </div>
      <p style={{ fontSize: 17, color: C.muted, lineHeight: 1.6, margin: 0 }}>
        Choose something your teachers and students will recognize — like
        &ldquo;Day Waterman College&rdquo;.
      </p>
      <div style={{ marginTop: 28 }}>
        <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>
          School name
        </label>
        <input
          autoFocus
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. Day Waterman College"
          style={{
            width: "100%",
            padding: "14px 16px",
            fontSize: 17,
            borderRadius: "var(--radius-control)",
            border: `1.5px solid ${disabled || value ? C.green : C.line}`,
            background: C.white,
            fontFamily: "inherit",
            outline: "none",
            boxShadow: value ? `0 0 0 3px rgba(31, 77, 62, 0.10)` : "none",
            transition: "all 0.2s ease",
          }}
        />
      </div>
      <div style={{ marginTop: 8, fontSize: 12.5, color: C.faint }}>
        You can change this later in Settings.
      </div>

      <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <button
          type="button"
          onClick={onBack}
          style={{
            background: "none",
            border: "none",
            color: C.faint,
            fontSize: 14,
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          <ArrowRight size={14} weight="bold" style={{ transform: "rotate(180deg)", marginRight: 6 }} />
          Back
        </button>
        <PrimaryButton
          onClick={onNext}
          disabled={disabled}
          style={{
            background: disabled ? "#C7C4BA" : C.green,
            padding: "12px 24px",
            fontSize: 15,
            fontWeight: 600,
          }}
        >
          Next
          <ArrowRight size={16} weight="bold" style={{ marginLeft: 8 }} />
        </PrimaryButton>
      </div>
    </div>
  );
}

// ── STEP: YOUR NAME ──
function NameStep({
  value,
  onChange,
  onBack,
  onNext,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  onBack: () => void;
  onNext: () => void;
  disabled: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
      <div style={{ fontSize: 34, fontWeight: 800, color: C.ink, letterSpacing: "-1px", lineHeight: 1.1 }}>
        What&rsquo;s your name?
      </div>
      <p style={{ fontSize: 17, color: C.muted, lineHeight: 1.6, margin: 0 }}>
        Adding your name and profile photo helps people recognize and connect
        with you more easily.
      </p>
      <div style={{ marginTop: 28 }}>
        <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>
          Your name
        </label>
        <input
          autoFocus
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. Darlington Ajaezo"
          style={{
            width: "100%",
            padding: "14px 16px",
            fontSize: 17,
            borderRadius: "var(--radius-control)",
            border: `1.5px solid ${disabled || value ? C.green : C.line}`,
            background: C.white,
            fontFamily: "inherit",
            outline: "none",
            boxShadow: value ? `0 0 0 3px rgba(31, 77, 62, 0.10)` : "none",
            transition: "all 0.2s ease",
          }}
        />
      </div>
      <div style={{ marginTop: 8, fontSize: 12.5, color: C.faint }}>
        This will appear on your profile and in messages.
      </div>

      <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <button
          type="button"
          onClick={onBack}
          style={{
            background: "none",
            border: "none",
            color: C.faint,
            fontSize: 14,
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          <ArrowRight size={14} weight="bold" style={{ transform: "rotate(180deg)", marginRight: 6 }} />
          Back
        </button>
        <PrimaryButton
          onClick={onNext}
          disabled={disabled}
          style={{
            background: disabled ? "#C7C4BA" : C.green,
            padding: "12px 24px",
            fontSize: 15,
            fontWeight: 600,
          }}
        >
          Next
          <ArrowRight size={16} weight="bold" style={{ marginLeft: 8 }} />
        </PrimaryButton>
      </div>
    </div>
  );
}

// ── STEP: PHOTO ──
function PhotoStep({
  photoUrl,
  onChange,
  onBack,
  onNext,
  creating,
}: {
  photoUrl: string;
  onChange: (v: string) => void;
  onBack: () => void;
  onNext: () => void;
  creating: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
      <div style={{ fontSize: 34, fontWeight: 800, color: C.ink, letterSpacing: "-1px", lineHeight: 1.1 }}>
        Add a profile photo
      </div>
      <p style={{ fontSize: 17, color: C.muted, lineHeight: 1.6, margin: 0 }}>
        Pick a photo so people know it&rsquo;s you. You can skip this and add
        one later.
      </p>
      <div style={{ marginTop: 24, flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: "50%",
            background: "#E7E5E0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
            border: `2px solid ${photoUrl ? C.green : "transparent"}`,
          }}
        >
          {photoUrl ? (
            <img src={photoUrl} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <User size={48} style={{ color: "#9A9488" }} />
          )}
        </div>
        <button
          type="button"
          onChange={undefined as any}
          onClick={() => {
            const input = document.getElementById("photo-input") as HTMLInputElement | undefined;
            input?.click();
          }}
          style={{
            background: C.white,
            border: `1px solid ${C.line}`,
            borderRadius: "var(--radius-control)",
            padding: "8px 16px",
            fontSize: 13.5,
            fontWeight: 500,
            color: C.ink,
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
        >
          Upload photo
        </button>
        <input
          id="photo-input"
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
              onChange(ev.target?.result as string);
            };
            reader.readAsDataURL(file);
          }}
        />
        <p style={{ fontSize: 12.5, color: C.faint, margin: 0 }}>
          Optional — skip to continue.
        </p>
      </div>

      <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <button
          type="button"
          onClick={onBack}
          style={{
            background: "none",
            border: "none",
            color: C.faint,
            fontSize: 14,
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          <ArrowRight size={14} weight="bold" style={{ transform: "rotate(180deg)", marginRight: 6 }} />
          Back
        </button>
        <PrimaryButton
          onClick={onNext}
          disabled={creating}
          style={{
            background: C.green,
            padding: "12px 24px",
            fontSize: 15,
            fontWeight: 600,
          }}
        >
          {creating ? "Setting up…" : "Finish setup"}
          <ArrowRight size={16} weight="bold" style={{ marginLeft: 8 }} />
        </PrimaryButton>
      </div>
    </div>
  );
}
