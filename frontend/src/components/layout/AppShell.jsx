/**
 * Main app shell with sidebar + topbar
 * Supports both route-based and internal view switching
 */

import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Eye, LayoutDashboard, Calendar, FileText,
  Bell, LogOut, Menu, X, ChevronRight,
  Users, Settings, Shield, BookOpen, GraduationCap, Play, BarChart2
} from 'lucide-react'
import useAuthStore from '../../store/authStore'
import toast from 'react-hot-toast'

const defaultNavItems = {
  student: [
    { id: 'dashboard',  icon: LayoutDashboard, label: 'Dashboard',     path: null },
    { id: 'attendance', icon: Calendar,         label: 'My Attendance', path: null },
    { id: 'leave',      icon: FileText,         label: 'Leave Requests',path: null },
  ],
  faculty: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard',   path: null },
    { id: 'sessions',  icon: Play,            label: 'Sessions',    path: null },
    { id: 'students',  icon: Users,           label: 'Students',    path: null },
    { id: 'reports',   icon: BarChart2,       label: 'Reports',     path: null },
    { id: 'proctor',   icon: Eye,             label: 'Proctor Mode',path: '/proctor/dashboard', special: true },
  ],
  HOD: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard',   path: null },
    { id: 'students',  icon: Users,           label: 'Department',  path: null },
    { id: 'proctor',   icon: Eye,             label: 'Proctor Mode',path: '/proctor/dashboard', special: true },
  ],
  admin: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', path: null },
    { id: 'students',  icon: Users,           label: 'Students',  path: null },
    { id: 'classes',   icon: BookOpen,        label: 'Classes',   path: null },
    { id: 'settings',  icon: Settings,        label: 'Settings',  path: null },
    { id: 'proctor',   icon: Eye,             label: 'Proctor Mode', path: '/proctor/dashboard', special: true },
  ]
}

const roleIcons = {
  student: GraduationCap,
  faculty: BookOpen,
  HOD:     Shield,
  admin:   Shield
}

const roleColors = {
  student: 'from-violet-500 to-indigo-600',
  faculty: 'from-blue-500 to-cyan-600',
  HOD:     'from-blue-500 to-cyan-600',
  admin:   'from-emerald-500 to-teal-600'
}

export default function AppShell({ children, title, activeView, onNavChange, navItems: customNavItems }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [notifOpen, setNotifOpen]     = useState(false)
  const { user, logout }              = useAuthStore()
  const navigate                      = useNavigate()
  const location                      = useLocation()

  // Use custom navItems from parent if provided, else use role-based defaults
  const items    = customNavItems || defaultNavItems[user?.role] || []
  const RoleIcon = roleIcons[user?.role] || Eye
  const color    = roleColors[user?.role] || 'from-primary-500 to-primary-700'

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  const handleNavClick = (item) => {
    if (item.special || item.path) {
      // External route navigation (e.g. Proctor Mode)
      navigate(item.path)
    } else if (onNavChange) {
      // Internal view switching
      onNavChange(item.id)
    }
  }

  const isItemActive = (item) => {
    if (item.special || item.path) {
      return location.pathname === item.path
    }
    // Internal view match
    return activeView === item.id
  }

  return (
    <div className="min-h-screen bg-dark-300 flex">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-64 min-h-screen bg-dark-100 border-r border-white/5
                       flex flex-col fixed left-0 top-0 z-40"
          >
            {/* Logo */}
            <div className="p-6 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500
                                to-primary-700 flex items-center justify-center">
                  <Eye className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-white font-bold">EagleEye</h1>
                  <p className="text-white/30 text-xs">AI Campus System</p>
                </div>
              </div>
            </div>

            {/* User profile */}
            <div className="p-4 mx-3 mt-4 rounded-xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${color}
                                flex items-center justify-center flex-shrink-0`}>
                  <RoleIcon className="w-4 h-4 text-white" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-white text-sm font-medium truncate">
                    {user?.email?.split('@')[0]}
                  </p>
                  <p className="text-white/40 text-xs capitalize">{user?.role}</p>
                </div>
              </div>
            </div>

            {/* Nav items */}
            <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
              {items.map(item => {
                const active = isItemActive(item)
                return (
                  <button
                    key={item.id || item.path}
                    onClick={() => handleNavClick(item)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                               text-sm font-medium transition-all duration-200 group
                               ${item.special
                                 ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20'
                                 : active
                                   ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20'
                                   : 'text-white/50 hover:text-white hover:bg-white/5'
                               }`}
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1 text-left">{item.label}</span>
                    {active && !item.special && <ChevronRight className="w-3 h-3" />}
                  </button>
                )
              })}
            </nav>

            {/* Logout */}
            <div className="p-3 border-t border-white/5">
              <button onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                           text-white/40 hover:text-red-400 hover:bg-red-500/10
                           text-sm font-medium transition-all duration-200">
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className={`flex-1 flex flex-col transition-all duration-300
                      ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        {/* Topbar */}
        <header className="h-16 bg-dark-100/80 backdrop-blur border-b border-white/5
                           flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(p => !p)}
              className="text-white/40 hover:text-white transition-colors">
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h2 className="text-white font-semibold text-lg">{title}</h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification bell */}
            <button onClick={() => setNotifOpen(p => !p)}
              className="relative w-9 h-9 rounded-xl bg-white/5 border border-white/10
                         flex items-center justify-center text-white/50
                         hover:text-white hover:bg-white/10 transition-all">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full
                               bg-primary-500 border border-dark-100" />
            </button>

            {/* Avatar */}
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${color}
                            flex items-center justify-center`}>
              <span className="text-white text-sm font-bold">
                {user?.email?.[0]?.toUpperCase()}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}
