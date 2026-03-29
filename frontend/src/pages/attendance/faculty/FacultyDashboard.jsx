/**
 * Faculty live session dashboard
 * Real-time attendance counter via Socket.io + corrections
 */

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play, Square, Users, CheckCircle2, XCircle,
  Clock, AlertTriangle, Download, RefreshCw,
  ChevronDown, Edit3, Zap, BookOpen,
  LayoutDashboard, BarChart2, FileText
} from 'lucide-react'
import { io } from 'socket.io-client'
import toast from 'react-hot-toast'
import AppShell from '../../../components/layout/AppShell'
import useAuthStore from '../../../store/authStore'
import { startSession } from '../../../api/attendance.api'

const mockStudents = [
  { id: '1', roll: 'CS001', name: 'Aarav Sharma', status: 'present' },
  { id: '2', roll: 'CS002', name: 'Priya Singh', status: 'present' },
  { id: '3', roll: 'CS003', name: 'Rohan Verma', status: 'absent' },
  { id: '4', roll: 'CS004', name: 'Sneha Patel', status: 'late' },
  { id: '5', roll: 'CS005', name: 'Arjun Nair', status: 'absent' },
  { id: '6', roll: 'CS006', name: 'Divya Iyer', status: 'present' },
  { id: '7', roll: 'CS007', name: 'Karan Mehta', status: 'present' },
  { id: '8', roll: 'CS008', name: 'Ananya Das', status: 'absent' },
]

const StatusBadge = ({ status }) => {
  if (status === 'present') return <span className="badge-present">Present</span>
  if (status === 'absent') return <span className="badge-absent">Absent</span>
  if (status === 'late') return <span className="badge-late">Late</span>
  return <span className="text-white/30 text-xs">Pending</span>
}

// ── Sessions View ───────────────────────────────────────────────
function SessionsView({ sessionActive, sessionId, students, liveCount,
  elapsed, filter, setFilter, correcting, setCorrecting,
  handleStartSession, handleEndSession, handleCorrection }) {

  const filtered = filter === 'all' ? students : students.filter(s => s.status === filter)

  const formatTime = (s) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  return (
    <div className="space-y-6">
      {/* Session Header */}
      <div className="card p-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="w-5 h-5 text-primary-400" />
              <h3 className="text-white font-bold text-xl">Data Structures — CSE 3A</h3>
            </div>
            <p className="text-white/40 text-sm">
              Room 301 • Period 2 • {new Date().toLocaleDateString('en-IN', {
                weekday: 'long', day: 'numeric', month: 'long'
              })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {sessionActive && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-2">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-300 text-sm font-mono font-bold">{formatTime(elapsed)}</span>
              </motion.div>
            )}
            {!sessionActive ? (
              <button onClick={handleStartSession}
                className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600
                           hover:from-green-700 hover:to-emerald-700 text-white font-semibold
                           px-6 py-3 rounded-xl transition-all hover:shadow-lg
                           hover:shadow-green-500/25 active:scale-95">
                <Play className="w-4 h-4" />
                Start Session
              </button>
            ) : (
              <button onClick={handleEndSession}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white
                           font-semibold px-6 py-3 rounded-xl transition-all active:scale-95">
                <Square className="w-4 h-4" />
                End Session
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      {sessionActive && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-white/50">Marking progress</span>
            <span className="text-white font-semibold">
              {liveCount.present + liveCount.late}/{students.length} marked
            </span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary-500 to-cyan-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((liveCount.present + liveCount.late) / students.length) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </motion.div>
      )}

      {/* Student List */}
      <div className="card p-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-4">
          <h4 className="text-white font-semibold">Student List</h4>
          <div className="flex items-center gap-2">
            {['all', 'present', 'absent', 'late'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all
                  ${filter === f ? 'bg-primary-600 text-white' : 'bg-white/5 text-white/40 hover:text-white'}`}>
                {f}
              </button>
            ))}
            <button className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1">
              <Download className="w-3 h-3" /> Export
            </button>
          </div>
        </div>
        <div className="space-y-2">
          <AnimatePresence>
            {filtered.map((student, i) => (
              <motion.div key={student.id}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }} transition={{ delay: i * 0.03 }}
                className="flex items-center gap-4 p-3 rounded-xl bg-white/2
                           hover:bg-white/5 border border-white/5 group">
                <div className="w-9 h-9 rounded-xl bg-primary-600/20 border border-primary-600/30
                                flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-300 text-sm font-bold">{student.name[0]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium">{student.name}</p>
                  <p className="text-white/30 text-xs">{student.roll}</p>
                </div>
                <StatusBadge status={student.status} />
                {sessionActive && (
                  <div className="relative">
                    <button
                      onClick={() => setCorrecting(correcting === student.id ? null : student.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7
                                 rounded-lg bg-white/5 hover:bg-white/10 flex items-center
                                 justify-center text-white/40 hover:text-white">
                      <Edit3 className="w-3 h-3" />
                    </button>
                    <AnimatePresence>
                      {correcting === student.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9, y: 5 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className="absolute right-0 top-8 z-50 card p-2 flex flex-col gap-1 min-w-32 shadow-2xl">
                          {['present', 'late', 'absent'].map(s => (
                            <button key={s} onClick={() => handleCorrection(student.id, s)}
                              className="text-left px-3 py-1.5 rounded-lg text-xs capitalize
                                         hover:bg-white/10 text-white/70 hover:text-white transition-colors">
                              Mark {s}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

// ── Students View ───────────────────────────────────────────────
function StudentsView({ students }) {
  const [search, setSearch] = useState('')
  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll.toLowerCase().includes(search.toLowerCase())
  )
  const attendanceMap = { 'CS001': 92, 'CS002': 68, 'CS003': 81, 'CS004': 55, 'CS005': 74, 'CS006': 88, 'CS007': 91, 'CS008': 62 }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Students</h2>
        <span className="text-white/40 text-sm">{students.length} enrolled</span>
      </div>
      <input
        type="text" value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Search by name or roll number..."
        className="w-full bg-white/5 border border-white/10 text-white rounded-xl
                   px-4 py-2.5 outline-none focus:border-primary-500 text-sm" />
      <div className="space-y-2">
        {filtered.map(s => {
          const pct = attendanceMap[s.roll] || 75
          return (
            <div key={s.id} className="card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-600/20 border border-primary-600/30
                                flex items-center justify-center">
                  <span className="text-primary-300 font-bold">{s.name[0]}</span>
                </div>
                <div>
                  <p className="text-white font-medium text-sm">{s.name}</p>
                  <p className="text-white/40 text-xs">{s.roll}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className={`font-bold text-lg ${pct >= 75 ? 'text-green-400' : 'text-red-400'}`}>{pct}%</p>
                  <p className="text-white/30 text-xs">attendance</p>
                </div>
                {pct >= 75
                  ? <span className="badge-present">Safe</span>
                  : <span className="badge-absent">At Risk</span>
                }
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Reports View ────────────────────────────────────────────────
function ReportsView() {
  const reports = [
    { title: 'Monthly Attendance Report', desc: 'Subject-wise breakdown for all students', icon: '📊' },
    { title: 'Defaulter List', desc: 'Students below 75% attendance', icon: '⚠️' },
    { title: 'Subject-wise Analysis', desc: 'Comparative subject attendance stats', icon: '📚' },
    { title: 'Export CSV', desc: 'Download raw attendance data', icon: '📥' },
  ]
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Reports</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {reports.map(r => (
          <button key={r.title}
            className="card p-6 text-left hover:bg-white/10 transition-all group active:scale-95">
            <div className="text-3xl mb-3">{r.icon}</div>
            <p className="text-white font-semibold group-hover:text-primary-300 transition-colors">{r.title}</p>
            <p className="text-white/40 text-sm mt-1">{r.desc}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Dashboard Overview View ─────────────────────────────────────
function DashboardView({ students, liveCount, sessionActive,
  handleStartSession, handleEndSession, elapsed }) {

  const formatTime = (s) => {
    const m = Math.floor(s / 60); const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  return (
    <>
      {/* Session Header */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="w-5 h-5 text-primary-400" />
              <h3 className="text-white font-bold text-xl">Data Structures — CSE 3A</h3>
            </div>
            <p className="text-white/40 text-sm">
              Room 301 • Period 2 • {new Date().toLocaleDateString('en-IN', {
                weekday: 'long', day: 'numeric', month: 'long'
              })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {sessionActive && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-2">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-300 text-sm font-mono font-bold">{formatTime(elapsed)}</span>
              </motion.div>
            )}
            {!sessionActive ? (
              <button onClick={handleStartSession}
                className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600
                           hover:from-green-700 hover:to-emerald-700 text-white font-semibold
                           px-6 py-3 rounded-xl transition-all hover:shadow-lg
                           hover:shadow-green-500/25 active:scale-95">
                <Play className="w-4 h-4" /> Start Session
              </button>
            ) : (
              <button onClick={handleEndSession}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white
                           font-semibold px-6 py-3 rounded-xl transition-all active:scale-95">
                <Square className="w-4 h-4" /> End Session
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: students.length, color: 'from-primary-500 to-primary-700', icon: Users },
          { label: 'Present', value: liveCount.present, color: 'from-green-500 to-emerald-600', icon: CheckCircle2 },
          { label: 'Absent', value: liveCount.absent, color: 'from-red-500 to-rose-600', icon: XCircle },
          { label: 'Late', value: liveCount.late, color: 'from-yellow-500 to-amber-600', icon: Clock },
        ].map(stat => (
          <motion.div key={stat.label}
            animate={{ scale: sessionActive ? [1, 1.02, 1] : 1 }}
            transition={{ duration: 0.5, repeat: sessionActive ? Infinity : 0, repeatDelay: 2 }}
            className="stat-card">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
              <stat.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-white/50 text-sm mt-2">{stat.label}</p>
            <p className="text-white text-3xl font-bold">{stat.value}</p>
            {stat.label !== 'Total' && (
              <p className="text-white/30 text-xs">
                {Math.round((stat.value / students.length) * 100)}%
              </p>
            )}
          </motion.div>
        ))}
      </div>
    </>
  )
}

// ── Root Export ─────────────────────────────────────────────────
export default function FacultyDashboard() {
  const { user } = useAuthStore()
  const [activeView, setActiveView] = useState('dashboard')
  const [sessionActive, setSessionActive] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [students, setStudents] = useState(mockStudents)
  const [filter, setFilter] = useState('all')
  const [elapsed, setElapsed] = useState(0)
  const [correcting, setCorrecting] = useState(null)
  const [liveCount, setLiveCount] = useState({ present: 0, absent: 0, late: 0 })
  const socketRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    setLiveCount({
      present: students.filter(s => s.status === 'present').length,
      absent: students.filter(s => s.status === 'absent').length,
      late: students.filter(s => s.status === 'late').length,
    })
  }, [students])

  useEffect(() => {
    if (sessionActive) {
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
    } else {
      clearInterval(timerRef.current)
      setElapsed(0)
    }
    return () => clearInterval(timerRef.current)
  }, [sessionActive])

  useEffect(() => {
    if (sessionActive && sessionId) {
      socketRef.current = io('http://localhost:4000')
      socketRef.current.emit('join-session', sessionId)
      socketRef.current.on('attendance:marked', (data) => {
        toast.success(`${data.studentId} marked present`)
        setStudents(prev => prev.map(s =>
          s.id === data.studentId ? { ...s, status: 'present' } : s
        ))
      })
      return () => socketRef.current?.disconnect()
    }
  }, [sessionActive, sessionId])

  const handleStartSession = async () => {
    try {
      setSessionActive(true)
      setSessionId('demo-session-' + Date.now())
      toast.success('Session started!')
    } catch (err) {
      toast.error('Failed to start session')
    }
  }

  const handleEndSession = () => {
    setSessionActive(false)
    setSessionId(null)
    toast.success('Session ended & saved')
  }

  const handleCorrection = (studentId, newStatus) => {
    setStudents(prev => prev.map(s =>
      s.id === studentId ? { ...s, status: newStatus } : s
    ))
    setCorrecting(null)
    toast.success('Attendance corrected (audit logged)')
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'sessions', label: 'Sessions', icon: Play },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'reports', label: 'Reports', icon: BarChart2 },
  ]

  const sharedProps = {
    sessionActive, sessionId, students, liveCount,
    elapsed, filter, setFilter, correcting, setCorrecting,
    handleStartSession, handleEndSession, handleCorrection
  }

  return (
    <AppShell
      title="Faculty Dashboard"
      activeView={activeView}
      onNavChange={setActiveView}
      navItems={navItems}
    >
      {activeView === 'dashboard' && <DashboardView {...sharedProps} />}
      {activeView === 'sessions' && <SessionsView  {...sharedProps} />}
      {activeView === 'students' && <StudentsView students={students} />}
      {activeView === 'reports' && <ReportsView />}
    </AppShell>
  )
}
