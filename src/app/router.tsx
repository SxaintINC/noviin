// ── APP ROUTER ────────────────────────────────────────────────────────────────
// The only place that maps URLs to pages. Each route renders a thin
// app/<page>/page.tsx, which renders exactly one feature component.

import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

import LandingPage from "@/app/landing/page";
import AboutPage from "@/app/about/page";
import HomePage from "@/app/home/page";
import GetstartedPage from "@/app/getstarted/page";
import LoginPage from "@/app/login/page";
import SignupPage from "@/app/signup/page";
import ForgotPasswordPage from "@/app/forgot-password/page";
import SetupPage from "@/app/setup/page";

// School setup is its own app: on setup.noviin.com the root IS the setup
// console, so `/` redirects there instead of showing the marketing landing.
const SETUP_HOST = typeof window !== "undefined" && /^setup\./i.test(window.location.hostname);

// Every route change mounts a fresh wrapper with a soft fade — pages keep
// their own staggered entrances on top of this base transition.
function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname} className="route-fade">
      <Routes location={location}>
        <Route path="/" element={SETUP_HOST ? <Navigate to="/setup" replace /> : <LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/getstarted" element={<GetstartedPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/setup" element={<SetupPage />} />
        {/* Old URL, kept so bookmarks and already-sent links still work. */}
        <Route path="/onboarding" element={<Navigate to="/setup" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}
