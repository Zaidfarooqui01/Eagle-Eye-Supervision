/**
 * Landing page - role selection cards
 * Entry point for all users
 */

import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { GraduationCap, BookOpen, Shield, Eye, Monitor } from 'lucide-react'
import useAuthStore from '../store/authStore'
import { useEffect } from 'react'

const roles = [
  {
    title: 'Student',
    subtitle: 'View attendance, ERP analytics & leave requests',
    icon: GraduationCap,
    color: 'from-violet-500 to-indigo-600',
    shadow: 'hover:shadow-violet-500/25',
    path: '/auth/student',
    stats: ['Attendance Charts', 'Leave Requests', 'Risk Alerts']
  },
  {
    title: 'Faculty',
    subtitle: 'Manage sessions, mark attendance & view reports',
    icon: BookOpen,
    color: 'from-blue-500 to-cyan-600',
    shadow: 'hover:shadow-blue-500/25',
    path: '/auth/faculty',
    stats: ['Live Sessions', 'Quick Corrections', 'Export Reports']
  },
  {
    title: 'Admin / HOD',
    subtitle: 'Institute KPIs, defaulter lists & audit logs',
    icon: Shield,
    color: 'from-emerald-500 to-teal-600',
    shadow: 'hover:shadow-emerald-500/25',
    path: '/auth/admin',
    stats: ['Institute KPIs', 'Dept Analytics', 'Audit Logs']
  },
  {
    title: 'Invigilator',
    subtitle: 'Monitor exams with AI proctoring & violation alerts',
    icon: Eye,
    color: 'from-rose-500 to-pink-600',
    shadow: 'hover:shadow-rose-500/25',
    path: '/auth/faculty',
    stats: ['Live Monitoring', 'Violation Alerts', 'Exam Reports'],
    badge: 'Proctor Mode'
  }
]

export default function LandingPage() {
  const navigate = useNavigate()
  const { token, user } = useAuthStore()

  // Auto-redirect if already logged in
  useEffect(() => {
    if (token && user) {
      if (user.role === 'student') navigate('/attendance/student')
      else if (user.role === 'faculty' || user.role === 'HOD') navigate('/attendance/faculty')
      else if (user.role === 'admin') navigate('/attendance/admin')
    }
  }, [token])

  return (
    <div className="min-h-screen bg-dark-300 flex flex-col">
      {/* Header */}
      <header className="px-8 py-6 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
            <Eye className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-xl">EagleEye</h1>
            <p className="text-white/40 text-xs">AI Attendance & Proctoring</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-white/40 text-sm">System Online</span>
        </div>
      </header>

      {/* Hero */}
      <div className="flex flex-col items-center justify-center pt-16 pb-8 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/20 rounded-full px-4 py-2 mb-6">
            <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
            <span className="text-primary-300 text-sm font-medium">AI-Powered Smart Campus System</span>
          </div>
          <h2 className="text-5xl font-bold text-white mb-4">
            Smart Attendance &<br />
            <span className="bg-gradient-to-r from-primary-400 to-cyan-400 bg-clip-text text-transparent">
              Exam Proctoring
            </span>
          </h2>
          <p className="text-white/50 text-lg max-w-xl mx-auto">
            Face recognition attendance, real-time analytics, and AI-powered exam supervision — all in one platform.
          </p>
        </motion.div>
      </div>

      {/* Role Cards */}
      <div className="flex-1 px-4 pb-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {roles.map((role, i) => (
            <motion.div
              key={role.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              onClick={() => navigate(role.path)}
              className={`card p-6 cursor-pointer hover:border-white/20 hover:shadow-2xl ${role.shadow}
                         transition-all duration-300 hover:-translate-y-1 group relative overflow-hidden`}
            >
              {/* Badge */}
              {role.badge && (
                <div className="absolute top-4 right-4 bg-rose-500/20 border border-rose-500/30
                                text-rose-300 text-xs font-semibold px-2 py-1 rounded-full">
                  {role.badge}
                </div>
              )}

              {/* Icon */}
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${role.color}
                               flex items-center justify-center mb-4 shadow-lg
                               group-hover:scale-110 transition-transform duration-300`}>
                <role.icon className="w-6 h-6 text-white" />
              </div>

              <h3 className="text-white font-bold text-xl mb-1">{role.title}</h3>
              <p className="text-white/50 text-sm mb-4">{role.subtitle}</p>

              {/* Feature pills */}
              <div className="flex flex-col gap-1">
                {role.stats.map(stat => (
                  <div key={stat} className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-primary-400" />
                    <span className="text-white/40 text-xs">{stat}</span>
                  </div>
                ))}
              </div>

              {/* Arrow */}
              <div className="mt-6 flex items-center gap-2 text-primary-400 text-sm font-medium
                              group-hover:gap-3 transition-all duration-200">
                <span>Sign In</span>
                <span>→</span>
              </div>
            </motion.div>
          ))}
        </div>
        {/* Kiosk Mode Banner */}
        <div className="max-w-6xl mx-auto mt-4 mb-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            onClick={() => navigate('/kiosk')}
            className="card p-5 cursor-pointer hover:border-white/20 hover:shadow-2xl
               hover:shadow-primary-500/10 transition-all duration-300
               hover:-translate-y-0.5 group flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600
                      flex items-center justify-center shadow-lg
                      group-hover:scale-110 transition-transform duration-300">
                <Monitor className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-0.5">
                  <h3 className="text-white font-bold text-lg">Kiosk Mode</h3>
                  <span className="bg-amber-500/20 border border-amber-500/30 text-amber-300
                           text-xs font-semibold px-2 py-0.5 rounded-full">
                    No Login Required
                  </span>
                </div>
                <p className="text-white/40 text-sm">
                  Dedicated station for face-based attendance marking and live exam monitoring
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex gap-4">
                {['Face Scanning', 'Live Detection', 'Violation Alerts'].map(f => (
                  <div key={f} className="flex items-center gap-1.5">
                    <div className="w-1 h-1 rounded-full bg-amber-400" />
                    <span className="text-white/30 text-xs">{f}</span>
                  </div>
                ))}
              </div>
              <span className="text-primary-400 text-lg group-hover:translate-x-1 transition-transform duration-200">→</span>
            </div>
          </motion.div>
        </div>

      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 px-8 py-4 flex items-center justify-between">
        <span className="text-white/20 text-sm">© 2026 EagleEye AI System</span>
        <span className="text-white/20 text-sm">Face Recognition + YOLOv8 + DeepFace</span>
      </footer>
    </div>
  )
}
