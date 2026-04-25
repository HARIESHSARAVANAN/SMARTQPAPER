import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

// Contexts & Global UI
import { AnnouncementProvider } from "./contexts/AnnouncementContext";
import { LoadingProvider } from "./contexts/LoadingContext";
import GlobalAnnouncementBanner from "./components/GlobalAnnouncementBanner";
import Loader from "./components/Loader";
import { Toaster } from "react-hot-toast";

import Subjects from "./pages/Subjects";
import SubjectDetail from "./pages/SubjectDetail";
import SubjectBuilder from "./pages/SubjectBuilder";
import QuestionBankView from "./pages/QuestionBankView";

import StudentDashboard from "./pages/StudentDashboard";
import StudentExams from "./pages/StudentExams";
import StudentExamAttempt from "./pages/StudentExamAttempt";

import AIGenerate from "./pages/AIGenerate";

import ExamOverview from "./pages/ExamOverview";
import ExamBuilder from "./pages/ExamBuilder";
import ExamDetail from "./pages/ExamDetail";
import ExamPreview from "./pages/ExamPreview";

import EvaluationOverview from "./pages/EvaluationOverview";
import EvaluationDetail from "./pages/EvaluationDetail";

import StudentResults from "./pages/StudentResults";
import ResultDetail from "./pages/ResultDetail";

import SidebarLayout from "./layouts/SidebarLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleGuard from "./components/RoleGuard";
import AIResultChat from "./pages/AIResultChat";

// ADMIN PAGES
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminSubjects from "./pages/AdminSubjects";
import AdminExams from "./pages/AdminExams";
import AdminResults from "./pages/AdminResults";
import AdminAnnouncements from "./pages/AdminAnnouncements";
import AnnouncementsPage from "./pages/AnnouncementsPage";
import LandingPage from "./pages/LandingPage";

export default function App() {
  return (
    <Router>
      <AnnouncementProvider>
        <LoadingProvider>
          <Toaster position="top-right" />
          <div style={appContainer}>
            <GlobalAnnouncementBanner />

            {/* ================= COLLEGE HEADER ================= */}

        <div style={collegeHeader}>
          <img
            src="https://th.bing.com/th/id/OIP.yQ_4XhNvic0kZnUGD0DT2wHaJf?w=128&h=180&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3"
            alt="SRM Logo"
            style={{ height: "55px" }}
          />

          <div style={collegeTitle}>
            SRM Valliammai Engineering College
          </div>

          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOu02tpOgiqJuDTvYSYXKO1LR5C4cTg7xVb4rX3Cu7oLiiBQ4Kvi3tUCukT79hZPgy8sI"
            alt="Valliammai Logo"
            style={{ height: "55px" }}
          />
        </div>

        {/* ================= MAIN ROUTES ================= */}

        <div style={{ flex: 1 }}>

          <Routes>

            {/* PUBLIC */}

            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* PROTECTED WRAPPER */}

            <Route
              element={
                <ProtectedRoute>
                  <SidebarLayout />
                </ProtectedRoute>
              }
            >

              {/* COMMON */}

              <Route path="/dashboard" element={<Dashboard />} />

              {/* STUDENT */}

              <Route
                path="/student/dashboard"
                element={
                  <RoleGuard allowedRoles={["student"]}>
                    <StudentDashboard />
                  </RoleGuard>
                }
              />

              <Route
                path="/student/exams"
                element={
                  <RoleGuard allowedRoles={["student"]}>
                    <StudentExams />
                  </RoleGuard>
                }
              />

              <Route
                path="/student/exam/:id"
                element={
                  <RoleGuard allowedRoles={["student"]}>
                    <StudentExamAttempt />
                  </RoleGuard>
                }
              />

              <Route
                path="/ai-result/:examId"
                element={
                  <RoleGuard allowedRoles={["student"]}>
                    <AIResultChat />
                  </RoleGuard>
                }
              />

              {/* ANNOUNCEMENTS */}
              <Route
                path="/announcements"
                element={
                  <RoleGuard allowedRoles={["student", "teacher", "admin"]}>
                    <AnnouncementsPage />
                  </RoleGuard>
                }
              />

              {/* STUDENT RESULTS */}

              <Route
                path="/results"
                element={
                  <RoleGuard allowedRoles={["student"]}>
                    <StudentResults />
                  </RoleGuard>
                }
              />

              <Route
                path="/results/:examId"
                element={
                  <RoleGuard allowedRoles={["student"]}>
                    <ResultDetail />
                  </RoleGuard>
                }
              />

              {/* SUBJECT LEARNING */}

              <Route
                path="/subjects"
                element={
                  <RoleGuard allowedRoles={["teacher", "student"]}>
                    <Subjects />
                  </RoleGuard>
                }
              />

              <Route
                path="/subjects/:id"
                element={
                  <RoleGuard allowedRoles={["teacher", "student"]}>
                    <SubjectDetail />
                  </RoleGuard>
                }
              />

              <Route
                path="/question-bank/topic/:topicId"
                element={
                  <RoleGuard allowedRoles={["teacher", "student"]}>
                    <QuestionBankView />
                  </RoleGuard>
                }
              />

              {/* SUBJECT CREATION */}

              <Route
                path="/subjects/new"
                element={
                  <RoleGuard allowedRoles={["teacher"]}>
                    <SubjectBuilder />
                  </RoleGuard>
                }
              />

              {/* EXAMS */}

              <Route
                path="/exams"
                element={
                  <RoleGuard allowedRoles={["teacher"]}>
                    <ExamOverview />
                  </RoleGuard>
                }
              />

              <Route
                path="/exams/new"
                element={
                  <RoleGuard allowedRoles={["teacher"]}>
                    <ExamBuilder />
                  </RoleGuard>
                }
              />

              <Route
                path="/exams/:id"
                element={
                  <RoleGuard allowedRoles={["teacher"]}>
                    <ExamDetail />
                  </RoleGuard>
                }
              />

              <Route
                path="/exams/:id/preview"
                element={
                  <RoleGuard allowedRoles={["teacher"]}>
                    <ExamPreview />
                  </RoleGuard>
                }
              />

              {/* EVALUATION */}

              <Route
                path="/evaluation"
                element={
                  <RoleGuard allowedRoles={["teacher"]}>
                    <EvaluationOverview />
                  </RoleGuard>
                }
              />

              <Route
                path="/evaluation/:examId"
                element={
                  <RoleGuard allowedRoles={["teacher"]}>
                    <EvaluationDetail />
                  </RoleGuard>
                }
              />

              {/* ADMIN */}

              <Route
                path="/admin/dashboard"
                element={<RoleGuard allowedRoles={["admin"]}><AdminDashboard /></RoleGuard>}
              />
              <Route
                path="/admin/users"
                element={<RoleGuard allowedRoles={["admin"]}><AdminUsers /></RoleGuard>}
              />
              <Route
                path="/admin/subjects"
                element={<RoleGuard allowedRoles={["admin"]}><AdminSubjects /></RoleGuard>}
              />
              <Route
                path="/admin/exams"
                element={<RoleGuard allowedRoles={["admin"]}><AdminExams /></RoleGuard>}
              />
              <Route
                path="/admin/results"
                element={<RoleGuard allowedRoles={["admin"]}><AdminResults /></RoleGuard>}
              />
              <Route
                path="/admin/announcements"
                element={<RoleGuard allowedRoles={["admin"]}><AdminAnnouncements /></RoleGuard>}
              />
              <Route
                path="/admin/ai-generate"
                element={<RoleGuard allowedRoles={["admin"]}><AIGenerate /></RoleGuard>}
              />

            </Route>

          </Routes>

        </div>

        {/* ================= FOOTER ================= */}

        <footer style={footerStyle}>
          <div style={{ fontWeight: 500 }}>
            SmartQPaper System
          </div>

          <div>
            Developed by <b>Vijay R S</b> · <b>Varma N</b> · <b>Hariesh S,</b> <b>Dept of Artifical Intelligence & Data Science, SRM Valliammai Engineering College</b>
          </div>
        </footer>

        <Loader />
      </div>
      </LoadingProvider>
      </AnnouncementProvider>
    </Router>
  );
}

/* ================= APP CONTAINER ================= */

const appContainer: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  minHeight: "100vh",
  background: "var(--bg-primary)" // Deep black background
};

/* ================= HEADER ================= */

const collegeHeader: React.CSSProperties = {
  height: "80px",
  background: "var(--bg-card)", // Dark gray surface
  borderBottom: "1px solid var(--border-color)", // Subtle dark border
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0 40px",
  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.5)",
  zIndex: 10
};

const collegeTitle: React.CSSProperties = {
  fontSize: "22px",
  fontWeight: 700,
  color: "var(--text-primary)", // White text
  textAlign: "center",
};

/* ================= FOOTER ================= */

const footerStyle: React.CSSProperties = {
  padding: "12px 0",
  textAlign: "center",
  fontSize: "13px",
  color: "var(--text-secondary)", // Light gray
  background: "var(--bg-card)", // Dark gray surface
  borderTop: "1px solid var(--border-color)" // Subtle dark border
};