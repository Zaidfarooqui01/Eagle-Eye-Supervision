/**
 * Root app component with role-based routing
 * Splits attendance and proctor systems completely
 */

import { Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'

// Auth pages
import LandingPage from './pages/LandingPage'
import StudentLoginPage from './pages/auth/StudentLoginPage'
import FacultyLoginPage from './pages/auth/FacultyLoginPage'
import AdminLoginPage from './pages/auth/AdminLoginPage'

// Attendance pages
import StudentDashboard from './pages/attendance/student/StudentDashboard'
import FacultyDashboard from './pages/attendance/faculty/FacultyDashboard'
import AdminDashboard from './pages/attendance/admin/AdminDashboard'

// Proctor pages
import ProctorDashboard from './pages/proctor/ProctorDashboard'
// Kiosk page
import KioskPage from './pages/kiosk/KioskPage'

// Route guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, user } = useAuthStore()
  if (!token) return <Navigate to="/" replace />
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />
  }
  return children
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth/student" element={<StudentLoginPage />} />
      <Route path="/auth/faculty" element={<FacultyLoginPage />} />
      <Route path="/auth/admin" element={<AdminLoginPage />} />

      {/* Attendance - Student */}
      <Route path="/attendance/student" element={
        <ProtectedRoute allowedRoles={['student']}>
          <StudentDashboard />
        </ProtectedRoute>
      } />

      {/* Attendance - Faculty */}
      <Route path="/attendance/faculty" element={
        <ProtectedRoute allowedRoles={['faculty', 'HOD']}>
          <FacultyDashboard />
        </ProtectedRoute>
      } />

      {/* Attendance - Admin */}
      <Route path="/attendance/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />

      {/* Proctor - Separate System */}
      <Route path="/proctor/dashboard" element={
        <ProtectedRoute allowedRoles={['faculty', 'HOD', 'admin']}>
          <ProctorDashboard />
        </ProtectedRoute>
      } />

      <Route path="/kiosk" element={<KioskPage />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
