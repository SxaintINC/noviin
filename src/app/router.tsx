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

// Admin console screens — every sidebar item has one of these.
import ExamsPage from "@/app/exams/page";
import QuestionBankPage from "@/app/question-bank/page";
import StudentsPage from "@/app/students/page";
import AttendancePage from "@/app/attendance/page";
import StudentPopulationPage from "@/app/student-population/page";
import StaffAttendancePage from "@/app/staff-attendance/page";
import StaffPage from "@/app/staff/page";
import ClassesPage from "@/app/classes/page";
import FeesPage from "@/app/fees/page";
import CalendarPage from "@/app/calendar/page";
import ReportsPage from "@/app/reports/page";
import SettingsPage from "@/app/settings/page";
import BillingPage from "@/app/billing/page";
import ResultsPage from "@/app/results/page";
import ScratchCardsPage from "@/app/scratch-cards/page";

// Portals — the teacher and student workspaces, signed into from /login.
// Each portal section is its own route so the nav links are real URLs.
import TeacherPage from "@/app/teacher/page";
import TeacherResultsPage from "@/app/teacher/results/page";
import TeacherQuizzesPage from "@/app/teacher/quizzes/page";
import TeacherExamsPage from "@/app/teacher/exams/page";
import StudentPage from "@/app/student/page";
import StudentResultsPage from "@/app/student/results/page";
import StudentQuizzesPage from "@/app/student/quizzes/page";
import StudentActivityPage from "@/app/student/activity/page";
import StudentExamsPage from "@/app/student/exams/page";

// Person profiles, opened by clicking a row in the register.
import StudentProfilePage from "@/app/students/profile/page";
import StaffProfilePage from "@/app/staff/profile/page";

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
        <Route path="/exams" element={<ExamsPage />} />
        <Route path="/question-bank" element={<QuestionBankPage />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/students/:id" element={<StudentProfilePage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/student-population" element={<StudentPopulationPage />} />
        <Route path="/staff-attendance" element={<StaffAttendancePage />} />
        <Route path="/staff" element={<StaffPage />} />
        <Route path="/staff/:id" element={<StaffProfilePage />} />
        <Route path="/classes" element={<ClassesPage />} />
        <Route path="/fees" element={<FeesPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/billing" element={<BillingPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/scratch-cards" element={<ScratchCardsPage />} />
        <Route path="/teacher" element={<TeacherPage />} />
        <Route path="/teacher/results" element={<TeacherResultsPage />} />
        <Route path="/teacher/quizzes" element={<TeacherQuizzesPage />} />
        <Route path="/teacher/exams" element={<TeacherExamsPage />} />
        <Route path="/student" element={<StudentPage />} />
        <Route path="/student/results" element={<StudentResultsPage />} />
        <Route path="/student/quizzes" element={<StudentQuizzesPage />} />
        <Route path="/student/activity" element={<StudentActivityPage />} />
        <Route path="/student/exams" element={<StudentExamsPage />} />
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
