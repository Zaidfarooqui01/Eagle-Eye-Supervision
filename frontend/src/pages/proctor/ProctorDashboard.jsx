/**
 * AI Proctor Dashboard
 * Live multi-feed grid + violation alerts + exam controls
 */

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Eye, Play, Square, AlertTriangle, Shield,
  Camera, Wifi, WifiOff, Bell, Download,
  ChevronRight, Phone, Users, Maximize2,
  Clock, FileText, Filter, ZapOff, Zap
} from 'lucide-react'
import toast from 'react-hot-toast'
import { io } from 'socket.io-client'
import AppShell from '../../components/layout/AppShell'

// Mock exam students
const examStudents = [
  { id: '1', roll: 'CS001', name: 'Aarav Sharma',    seat: 'A1', status: 'clean',    violations: 0 },
  { id: '2', roll: 'CS002', name: 'Priya Singh',     seat: 'A2', status: 'warning',  violations: 2 },
  { id: '3', roll: 'CS003', name: 'Rohan Verma',     seat: 'B1', status: 'critical', violations: 5 },
  { id: '4', roll: 'CS004', name: 'Sneha Patel',     seat: 'B2', status: 'clean',    violations: 0 },
  { id: '5', roll: 'CS005', name: 'Arjun Nair',      seat: 'C1', status: 'warning',  violations: 1 },
  { id: '6', roll: 'CS006', name: 'Divya Iyer',      seat: 'C2', status: 'clean',    violations: 0 },
  { id: '7', roll: 'CS007', name: 'Karan Mehta',     seat: 'D1', status: 'critical', violations: 4 },
  { id: '8', roll: 'CS008', name: 'Ananya Das',      seat: 'D2', status: 'clean',    violations: 0 },
  { id: '9', roll: 'CS009', name: 'Vikas Gupta',     seat: 'E1', status: 'warning',  violations: 3 },
  { id: '10', roll: 'CS010', name: 'Meera Reddy',    seat: 'E2', status: 'clean',    violations: 0 },
  { id: '11', roll: 'CS011', name: 'Sahil Verma',    seat: 'F1', status: 'clean',    violations: 0 },
  { id: '12', roll: 'CS012', name: 'Pooja Sharma',   seat: 'F2', status: 'warning',  violations: 2 },
]

const mockAlerts = [
  { id: 1, student: 'Rohan Verma',  roll: 'CS003', type: 'phone',          severity: 'high',   time: '10:32:45' },
  { id: 2, student: 'Karan Mehta',  roll: 'CS007', type: 'gaze_deviation', severity: 'medium', time: '10:31:12' },
  { id: 3, student: 'Priya Singh',  roll: 'CS002', type: 'lip_movement',   severity: 'low',    time: '10:29:58' },
  { id: 4, student: 'Rohan Verma',  roll: 'CS003', type: 'multiple_faces', severity: 'high',   time: '10:28:30' },
  { id: 5, student: 'Vikas Gupta',  roll: 'CS009', type: 'phone',          severity: 'high',   time: '10:27:11' },
  { id: 6, student: 'Karan Mehta',  roll: 'CS007', type: 'left_desk',      severity: 'high',   time: '10:25:44' },
]

const violationMeta = {
  phone:          { label: 'Phone Detected',   color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20',    icon: Phone },
  gaze_deviation: { label: 'Gaze Deviation',   color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20', icon: Eye },
  multiple_faces: { label: 'Multiple Faces',   color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20',    icon: Users },
  lip_movement:   { label: 'Lip Movement',     color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20', icon: ZapOff },
  left_desk:      { label: 'Left Desk',        color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20',    icon: AlertTriangle },
}

const statusMeta = {
  clean:    { color: 'border-green-500/30  bg-green-500/5',  dot: 'bg-green-400',  label: 'Clean'    },
  warning:  { color: 'border-yellow-500/30 bg-yellow-500/5', dot: 'bg-yellow-400', label: 'Warning'  },
  critical: { color: 'border-red-500/40    bg-red-500/10',   dot: 'bg-red-400',    label: 'Critical' },
}

export default function ProctorDashboard() {
  const [examActive, setExamActive]     = useState(false)
  const [elapsed, setElapsed]           = useState(0)
  const [alerts, setAlerts]             = useState(mockAlerts)
  const [students, setStudents]         = useState(examStudents)
  const [selectedStudent, setSelected]  = useState(null)
  const [activeTab, setActiveTab]       = useState('grid')
  const [severityFilter, setFilter]     = useState('all')
  const [aiEnabled, setAiEnabled]       = useState(true)
  const socketRef = useRef(null)
  const timerRef  = useRef(null)

  // Timer
  useEffect(() => {
    if (examActive) {
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
    } else {
      clearInterval(timerRef.current)
      setElapsed(0)
    }
    return () => clearInterval(timerRef.current)
  }, [examActive])

  // Simulate live alert stream
  useEffect(() => {
    if (!examActive || !aiEnabled) return
    const interval = setInterval(() => {
      const student = students[Math.floor(Math.random() * students.length)]
      const types   = Object.keys(violationMeta)
      const type    = types[Math.floor(Math.random() * types.length)]
      const severities = ['low', 'medium', 'high']
      const severity = severities[Math.floor(Math.random() * severities.length)]

      const newAlert = {
        id: Date.now(),
        student: student.name,
        roll: student.roll,
        type,
        severity,
        time: new Date().toLocaleTimeString('en-IN', { hour12: false })
      }

      setAlerts(prev => [newAlert, ...prev].slice(0, 50))

      // Update student status
      setStudents(prev => prev.map(s => {
        if (s.id !== student.id) return s
        const newViolations = s.violations + 1
        return {
          ...s,
          violations: newViolations,
          status: newViolations >= 4 ? 'critical' : newViolations >= 1 ? 'warning' : 'clean'
        }
      }))

      if (severity === 'high') {
        toast.error(`🚨 ${student.name}: ${violationMeta[type]?.label}`, { duration: 3000 })
      }
    }, 6000)

    return () => clearInterval(interval)
  }, [examActive, aiEnabled])

  const formatTime = (s) => {
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = s % 60
    return h > 0
      ? `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
      : `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
  }

  const counts = {
    clean:    students.filter(s => s.status === 'clean').length,
    warning:  students.filter(s => s.status === 'warning').length,
    critical: students.filter(s => s.status === 'critical').length,
  }

  const filteredAlerts = severityFilter === 'all'
    ? alerts
    : alerts.filter(a => a.severity === severityFilter)

  return (
    <AppShell title="Proctor Dashboard">

      {/* Exam Control Bar */}
      <div className="card p-5 mb-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center
                        justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Eye className="w-5 h-5 text-rose-400" />
              <h3 className="text-white font-bold text-xl">
                Data Structures — End Semester Exam
              </h3>
              <span className="bg-rose-500/20 border border-rose-500/30
                               text-rose-300 text-xs font-semibold px-2 py-0.5 rounded-full">
                Proctor Mode
              </span>
            </div>
            <p className="text-white/40 text-sm">
              Room 301 • {students.length} Students • Seat Plan Loaded
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* AI Toggle */}
            <button onClick={() => setAiEnabled(p => !p)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm
                          font-medium border transition-all
                          ${aiEnabled
                            ? 'bg-primary-600/20 border-primary-500/30 text-primary-300'
                            : 'bg-white/5 border-white/10 text-white/40'}`}>
              {aiEnabled ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
              AI {aiEnabled ? 'ON' : 'OFF'}
            </button>

            {/* Timer */}
            {examActive && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 bg-rose-500/10 border
                           border-rose-500/20 rounded-xl px-4 py-2">
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                <Clock className="w-4 h-4 text-rose-300" />
                <span className="text-rose-300 font-mono font-bold">
                  {formatTime(elapsed)}
                </span>
              </motion.div>
            )}

            {!examActive ? (
              <button onClick={() => { setExamActive(true); toast.success('Exam session started!') }}
                className="flex items-center gap-2 bg-gradient-to-r from-rose-600
                           to-pink-600 hover:from-rose-700 hover:to-pink-700
                           text-white font-semibold px-6 py-2.5 rounded-xl
                           transition-all hover:shadow-lg hover:shadow-rose-500/25
                           active:scale-95">
                <Play className="w-4 h-4" />
                Start Exam
              </button>
            ) : (
              <button onClick={() => { setExamActive(false); toast.success('Exam ended & report saved') }}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700
                           text-white font-semibold px-6 py-2.5 rounded-xl
                           transition-all active:scale-95">
                <Square className="w-4 h-4" />
                End Exam
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live KPI Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total',    value: students.length, color: 'from-primary-500 to-primary-700', icon: Camera },
          { label: 'Clean',    value: counts.clean,    color: 'from-green-500 to-emerald-600',   icon: Shield },
          { label: 'Warning',  value: counts.warning,  color: 'from-yellow-500 to-amber-600',    icon: AlertTriangle },
          { label: 'Critical', value: counts.critical, color: 'from-red-500 to-rose-600',        icon: Eye },
        ].map(stat => (
          <motion.div
            key={stat.label}
            animate={stat.label === 'Critical' && counts.critical > 0
              ? { scale: [1, 1.03, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="stat-card"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color}
                            flex items-center justify-center`}>
              <stat.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-white/50 text-sm mt-2">{stat.label}</p>
            <p className="text-white text-3xl font-bold">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-white/5 rounded-xl mb-6 w-fit">
        {[
          { key: 'grid',   label: 'Camera Grid' },
          { key: 'alerts', label: `Live Alerts ${alerts.length > 0 ? `(${alerts.length})` : ''}` },
          { key: 'report', label: 'Exam Report' },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${activeTab === tab.key
                ? 'bg-rose-600 text-white shadow'
                : 'text-white/40 hover:text-white'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* CAMERA GRID TAB */}
      {activeTab === 'grid' && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {students.map((student, i) => {
            const meta = statusMeta[student.status]
            return (
              <motion.div
                key={student.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => setSelected(student)}
                className={`rounded-2xl border ${meta.color} overflow-hidden
                            cursor-pointer hover:scale-[1.02] transition-transform`}
              >
                {/* Camera Feed Placeholder */}
                <div className="relative bg-black/40 aspect-video flex items-center
                                justify-center overflow-hidden">
                  {/* Simulated camera feed */}
                  <div className="w-full h-full bg-gradient-to-br from-dark-200 to-dark-300
                                  flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-12 h-12 rounded-full bg-white/10 flex items-center
                                      justify-center mx-auto mb-1">
                        <span className="text-white/60 font-bold text-lg">
                          {student.name[0]}
                        </span>
                      </div>
                      <Camera className="w-4 h-4 text-white/20 mx-auto" />
                    </div>
                  </div>

                  {/* Status dot */}
                  <div className="absolute top-2 left-2 flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${meta.dot}
                      ${examActive ? 'animate-pulse' : ''}`} />
                    {examActive && (
                      <span className="text-white/60 text-xs">LIVE</span>
                    )}
                  </div>

                  {/* Seat */}
                  <div className="absolute top-2 right-2 bg-black/50 rounded-lg
                                  px-2 py-0.5 text-white/60 text-xs font-mono">
                    {student.seat}
                  </div>

                  {/* Critical overlay */}
                  {student.status === 'critical' && (
                    <motion.div
                      animate={{ opacity: [0.3, 0.7, 0.3] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className="absolute inset-0 border-2 border-red-500 rounded-t-xl
                                 pointer-events-none"
                    />
                  )}
                </div>

                {/* Student info */}
                <div className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white text-sm font-medium truncate">
                        {student.name}
                      </p>
                      <p className="text-white/40 text-xs">{student.roll}</p>
                    </div>
                    {student.violations > 0 && (
                      <div className="bg-red-500/20 border border-red-500/30
                                      rounded-lg px-2 py-1 text-center">
                        <p className="text-red-400 text-sm font-bold">
                          {student.violations}
                        </p>
                        <p className="text-red-400/60 text-xs leading-none">alerts</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* ALERTS TAB */}
      {activeTab === 'alerts' && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-white font-semibold">Live Violation Feed</h4>
            <div className="flex items-center gap-2">
              {['all', 'high', 'medium', 'low'].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize
                              transition-all ${severityFilter === f
                    ? 'bg-rose-600 text-white'
                    : 'bg-white/5 text-white/40 hover:text-white'}`}>
                  {f}
                </button>
              ))}
              <button className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1">
                <Download className="w-3 h-3" />
                Export
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            <AnimatePresence>
              {filteredAlerts.map((alert, i) => {
                const meta = violationMeta[alert.type] || violationMeta.phone
                const Icon = meta.icon
                return (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: i < 5 ? i * 0.05 : 0 }}
                    className={`flex items-center gap-4 p-4 rounded-xl border
                                ${meta.bg} transition-all`}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center
                                    flex-shrink-0 ${meta.bg}`}>
                      <Icon className={`w-4 h-4 ${meta.color}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-white text-sm font-medium">{alert.student}</p>
                        <span className="text-white/30 text-xs">{alert.roll}</span>
                      </div>
                      <p className={`text-xs ${meta.color}`}>{meta.label}</p>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full
                        ${alert.severity === 'high'
                          ? 'bg-red-500/20 text-red-400'
                          : alert.severity === 'medium'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-green-500/20 text-green-400'}`}>
                        {alert.severity}
                      </span>
                      <span className="text-white/30 text-xs font-mono">{alert.time}</span>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* EXAM REPORT TAB */}
      {activeTab === 'report' && (
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-semibold">Student Violation Summary</h4>
              <button className="btn-secondary text-sm py-2 px-4 flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export PDF Report
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    {['Student', 'Roll', 'Seat', 'Violations', 'Severity', 'Action'].map(h => (
                      <th key={h}
                        className="text-left text-white/40 font-medium py-2 px-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...students]
                    .sort((a, b) => b.violations - a.violations)
                    .map(s => (
                      <tr key={s.id}
                        className="border-b border-white/5 hover:bg-white/2">
                        <td className="py-3 px-3 text-white font-medium">{s.name}</td>
                        <td className="py-3 px-3 text-white/60">{s.roll}</td>
                        <td className="py-3 px-3 text-white/60 font-mono">{s.seat}</td>
                        <td className="py-3 px-3">
                          <span className={`font-bold ${s.violations === 0
                            ? 'text-green-400'
                            : s.violations < 3
                              ? 'text-yellow-400'
                              : 'text-red-400'}`}>
                            {s.violations}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {s.status === 'clean'
                            ? <span className="badge-present">Clean</span>
                            : s.status === 'warning'
                              ? <span className="badge-late">Warning</span>
                              : <span className="badge-absent">Critical</span>}
                        </td>
                        <td className="py-3 px-3">
                          {s.violations >= 4
                            ? <button className="text-xs bg-red-500/20 text-red-400
                                                  border border-red-500/30 px-3 py-1
                                                  rounded-lg hover:bg-red-500/30 transition-all">
                                Flag for Review
                              </button>
                            : <span className="text-white/20 text-xs">—</span>}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Student Detail Modal */}
      <AnimatePresence>
        {selectedStudent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 bg-black/70 z-50 flex items-center
                       justify-center p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="card p-6 w-full max-w-md"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary-600/20 border
                                border-primary-600/30 flex items-center justify-center">
                  <span className="text-primary-300 font-bold text-xl">
                    {selectedStudent.name[0]}
                  </span>
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">{selectedStudent.name}</h3>
                  <p className="text-white/40 text-sm">
                    {selectedStudent.roll} • Seat {selectedStudent.seat}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-white/5 rounded-xl p-3 text-center">
                  <p className="text-red-400 text-2xl font-bold">
                    {selectedStudent.violations}
                  </p>
                  <p className="text-white/40 text-xs">Violations</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3 text-center">
                  <p className="text-white text-lg font-bold capitalize">
                    {selectedStudent.status}
                  </p>
                  <p className="text-white/40 text-xs">Status</p>
                </div>
              </div>

              <div className="space-y-2">
                {alerts.filter(a => a.roll === selectedStudent.roll).slice(0, 4).map(a => {
                  const meta = violationMeta[a.type] || violationMeta.phone
                  return (
                    <div key={a.id}
                      className={`flex items-center gap-3 p-2 rounded-lg border ${meta.bg}`}>
                      <span className={`text-xs font-medium ${meta.color}`}>
                        {meta.label}
                      </span>
                      <span className="text-white/30 text-xs ml-auto font-mono">
                        {a.time}
                      </span>
                    </div>
                  )
                })}
                {alerts.filter(a => a.roll === selectedStudent.roll).length === 0 && (
                  <p className="text-white/30 text-sm text-center py-4">
                    No violations recorded
                  </p>
                )}
              </div>

              <button onClick={() => setSelected(null)}
                className="btn-secondary w-full mt-4 text-sm">
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  )
}
