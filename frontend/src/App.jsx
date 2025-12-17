import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SelectedStudentProvider } from "./context/SelectedStudentContext";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import HostelsPage from "./pages/HostelsPage";
import RoomsPage from "./pages/RoomsPage";
import StudentsPage from "./pages/StudentsPage";
import RoomAllocationPage from "./pages/RoomAllocationPage";
import AttendancePage from "./pages/AttendancePage";
import ComplaintsPage from "./pages/ComplaintsPage";
import StudentDashboard from "./pages/StudentDashboard";

function DefaultRedirect() {
  const user = JSON.parse(localStorage.getItem("user"));
  return user?.role === "ADMIN" ? (
    <Navigate to="/hostels" replace />
  ) : (
    <Navigate to="/dashboard" replace />
  );
}

function AppContent() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        background: "linear-gradient(to bottom, #f3f4f6, #e5e7eb)",
      }}
    >
      <Sidebar />
      <main
        style={{
          flex: 1,
          marginLeft: "260px",
          padding: "24px",
          overflowX: "hidden",
        }}
      >
        <Routes>
          {/* Admin Routes */}
          <Route
            path="/hostels"
            element={
              <ProtectedRoute requireAdmin>
                <HostelsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/rooms"
            element={
              <ProtectedRoute requireAdmin>
                <RoomsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/students"
            element={
              <ProtectedRoute requireAdmin>
                <StudentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/room-allocation"
            element={
              <ProtectedRoute requireAdmin>
                <RoomAllocationPage />
              </ProtectedRoute>
            }
          />

          {/* Shared Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/attendance"
            element={
              <ProtectedRoute>
                <AttendancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaints"
            element={
              <ProtectedRoute>
                <ComplaintsPage />
              </ProtectedRoute>
            }
          />

          {/* Default redirects */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DefaultRedirect />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <SelectedStudentProvider>
        <AppContent />
      </SelectedStudentProvider>
    </AuthProvider>
  );
}

export default App;
