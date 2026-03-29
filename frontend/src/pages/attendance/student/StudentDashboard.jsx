/**
 * Student ERP Dashboard
 * Attendance charts, risk prediction, leave requests
 */

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts'
import {
  CheckCircle2, XCircle, Clock, TrendingUp,
  AlertTriangle, FileText, Download, Calendar,
  LayoutDashboard
} from 'lucide-react'
import AppShell from '../../../components/layout/AppShell'
import useAuthStore from '../../../store/authStore'

const subjectData = [
  { subject: 'Data Structures', present: 38, total: 45, percent: 84 },
  { subject: 'OS', present: 30, total: 45, percent: 67 },
  { subject: 'DBMS', present: 40, total: 45, percent: 89 },
  { subject: 'CN', present: 28, total: 40, percent: 70 },
  { subject: 'SE', present: 35, total: 40, percent: 88 },
]

const weeklyData = [
  { day: 'Mon', present: 4, absent: 1 },
  { day: 'Tue', present: 5, absent: 0 },
  { day: 'Wed', present: 3, absent: 2 },
  { day: 'Thu', present: 5, absent: 0 },
  { day: 'Fri', present: 4, absent: 1 },
  { day: 'Sat', present: 2, absent: 0 },
]

const trendData = [
  { month: 'Aug', percent: 92 },
  { month: 'Sep', percent: 88 },
  { month: 'Oct', percent: 76 },
  { month: 'Nov', percent: 72 },
  { month: 'Dec', percent: 68 },
  { month: 'Jan', percent: 74 },
]

const COLORS = ['#6366f1', '#22d3ee', '#f59e0b', '#10b981', '#f43f5e']

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <motion.div whileHover={{ y: -2 }} className="stat-card">
    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <p className="text-white/50 text-sm mt-2">{label}</p>
    <p className="text-white text-3xl font-bold">{value}</p>
    {sub && <p className="text-white/30 text-xs">{sub}</p>}
  </motion.div>
)

// ── My Attendance View ──────────────────────────────────────────
function MyAttendanceView() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">My Attendance</h2>

      {/* Subject Cards */}
      <div className="space-y-3">
        {subjectData.map((s, i) => (
          <div key={s.subject} className="card p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ background: COLORS[i % COLORS.length] }} />
              <div>
                <p className="text-white font-medium">{s.subject}</p>
                <p className="text-white/40 text-xs">{s.present} / {s.total} classes attended</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${s.percent}%`,
                    background: s.percent >= 75 ? '#6366f1' : '#f43f5e'
                  }} />
              </div>
              <span className={`text-lg font-bold w-12 text-right ${s.percent >= 75 ? 'text-green-400' : 'text-red-400'}`}>
                {s.percent}%
              </span>
              {s.percent >= 75
                ? <span className="badge-present">Safe</span>
                : <span className="badge-absent">At Risk</span>
              }
            </div>
          </div>
        ))}
      </div>

      {/* Monthly Breakdown Table */}
      <div className="card p-6">
        <h4 className="text-white font-semibold mb-4">Monthly Breakdown</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                {['Subject', 'Present', 'Total', 'Percentage', 'Status'].map(h => (
                  <th key={h} className="text-left text-white/40 font-medium py-2 px-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subjectData.map(s => (
                <tr key={s.subject} className="border-b border-white/5 hover:bg-white/2">
                  <td className="py-3 px-3 text-white font-medium">{s.subject}</td>
                  <td className="py-3 px-3 text-white/70">{s.present}</td>
                  <td className="py-3 px-3 text-white/70">{s.total}</td>
                  <td className="py-3 px-3">
                    <span className={s.percent >= 75 ? 'text-white' : 'text-red-400'}>
                      {s.percent}%
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    {s.percent >= 75
                      ? <span className="badge-present">Safe</span>
                      : <span className="badge-absent">At Risk</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Leave Requests View ─────────────────────────────────────────
function LeaveRequestsView() {
  const [reason, setReason] = useState('')
  const [fromDate, setFrom] = useState('')
  const [toDate, setTo] = useState('')
  const [submitted, setSubmit] = useState(false)
  const [requests, setRequests] = useState([
    { id: 1, from: '2026-01-10', to: '2026-01-12', reason: 'Medical', status: 'approved' },
    { id: 2, from: '2026-02-05', to: '2026-02-05', reason: 'Family function', status: 'pending' },
    { id: 3, from: '2026-02-20', to: '2026-02-21', reason: 'Hackathon', status: 'rejected' },
  ])

  const handleSubmit = (e) => {
    e.preventDefault()
    const newReq = {
      id: requests.length + 1,
      from: fromDate,
      to: toDate,
      reason,
      status: 'pending'
    }
    setRequests(prev => [newReq, ...prev])
    setSubmit(true)
    setReason(''); setFrom(''); setTo('')
    setTimeout(() => setSubmit(false), 3000)
  }

  const statusColor = {
    approved: 'text-green-400 bg-green-500/10',
    pending: 'text-yellow-400 bg-yellow-500/10',
    rejected: 'text-red-400 bg-red-500/10',
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">Leave Requests</h2>

      {/* Submit Form */}
      <div className="card p-6">
        <h4 className="text-white font-semibold mb-4">Apply for Leave</h4>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-white/40 text-xs mb-1 block">From Date</label>
              <input type="date" value={fromDate} onChange={e => setFrom(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 outline-none focus:border-primary-500"
                required />
            </div>
            <div>
              <label className="text-white/40 text-xs mb-1 block">To Date</label>
              <input type="date" value={toDate} onChange={e => setTo(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 outline-none focus:border-primary-500"
                required />
            </div>
          </div>
          <div>
            <label className="text-white/40 text-xs mb-1 block">Reason</label>
            <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3}
              placeholder="Briefly describe your reason..."
              className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 outline-none focus:border-primary-500 resize-none"
              required />
          </div>
          <button type="submit"
            className="w-full bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white font-semibold py-2.5 rounded-xl transition-all active:scale-95">
            {submitted ? '✅ Request Submitted!' : 'Submit Leave Request'}
          </button>
        </form>
      </div>

      {/* Past Requests */}
      <div className="card p-6">
        <h4 className="text-white font-semibold mb-4">Past Requests</h4>
        <div className="space-y-3">
          {requests.map(r => (
            <div key={r.id} className="flex items-center justify-between p-3 bg-white/3 rounded-xl border border-white/5">
              <div>
                <p className="text-white text-sm font-medium">{r.reason}</p>
                <p className="text-white/40 text-xs">{r.from} → {r.to}</p>
              </div>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${statusColor[r.status]}`}>
                {r.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Main Dashboard View ─────────────────────────────────────────
function DashboardView({ user }) {
  const overall = Math.round(subjectData.reduce((a, s) => a + s.percent, 0) / subjectData.length)
  const atRisk = subjectData.filter(s => s.percent < 75)

  return (
    <>
      {/* Welcome */}
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-white">
          Hello, {user?.email?.split('@')[0]} 👋
        </h3>
        <p className="text-white/40 text-sm mt-1">
          Here's your attendance overview for this semester
        </p>
      </div>

      {/* Today's status */}
      <div className="card p-4 mb-6 flex items-center gap-4 border-l-4 border-l-green-500">
        <CheckCircle2 className="w-8 h-8 text-green-400 flex-shrink-0" />
        <div>
          <p className="text-white font-semibold">Today's Status: Present</p>
          <p className="text-white/40 text-sm">Last marked: Data Structures — 9:00 AM</p>
        </div>
        <div className="ml-auto">
          <span className="badge-present">✓ Present</span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={TrendingUp} label="Overall" value={`${overall}%`}
          sub="All subjects" color="from-primary-500 to-primary-700" />
        <StatCard icon={CheckCircle2} label="Present" value="175"
          sub="This semester" color="from-green-500 to-emerald-600" />
        <StatCard icon={XCircle} label="Absent" value="23"
          sub="This semester" color="from-red-500 to-rose-600" />
        <StatCard icon={AlertTriangle} label="At Risk" value={`${atRisk.length}`}
          sub="Below 75%" color="from-yellow-500 to-amber-600" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h4 className="text-white font-semibold mb-4">Subject-wise Attendance</h4>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie data={subjectData} cx="50%" cy="50%"
                  innerRadius={50} outerRadius={80}
                  dataKey="percent" paddingAngle={3}>
                  {subjectData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2">
              {subjectData.map((s, i) => (
                <div key={s.subject} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-white/60 text-xs">{s.subject}</span>
                  <span className="text-white text-xs font-semibold ml-auto">{s.percent}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h4 className="text-white font-semibold mb-4">This Week</h4>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyData} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)"
                tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
              <YAxis stroke="rgba(255,255,255,0.1)"
                tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
              <Tooltip contentStyle={{
                background: '#1e1e2e', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12, color: '#fff'
              }} />
              <Bar dataKey="present" fill="#6366f1" radius={[4, 4, 0, 0]} name="Present" />
              <Bar dataKey="absent" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Absent" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h4 className="text-white font-semibold mb-4">Semester Trend</h4>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.1)"
                tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
              <YAxis domain={[60, 100]} stroke="rgba(255,255,255,0.1)"
                tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
              <Tooltip contentStyle={{
                background: '#1e1e2e', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12, color: '#fff'
              }} />
              <Line type="monotone" dataKey="percent" stroke="#6366f1"
                strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} name="Attendance %" />
              <Line type="monotone" dataKey={() => 75} stroke="#f43f5e"
                strokeDasharray="5 5" strokeWidth={1} dot={false} name="75% Threshold" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6 border border-yellow-500/20 bg-yellow-500/5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <h4 className="text-yellow-300 font-semibold">⚠️ Attendance Alert</h4>
              <p className="text-white/60 text-sm mt-1">
                Your <strong className="text-white">OS</strong> attendance is at 67%.
                Attend <strong className="text-yellow-300">3 more classes</strong> to reach 75%.
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {atRisk.map(s => (
              <div key={s.subject}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white/60">{s.subject}</span>
                  <span className={s.percent < 75 ? 'text-red-400' : 'text-green-400'}>{s.percent}%</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${s.percent}%`, background: s.percent < 75 ? '#f43f5e' : '#6366f1' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Subject Table */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-white font-semibold">Subject-wise Details</h4>
          <button className="btn-secondary text-sm py-2 px-4 flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                {['Subject', 'Present', 'Total', 'Percentage', 'Status'].map(h => (
                  <th key={h} className="text-left text-white/40 font-medium py-2 px-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subjectData.map(s => (
                <tr key={s.subject} className="border-b border-white/5 hover:bg-white/2">
                  <td className="py-3 px-3 text-white font-medium">{s.subject}</td>
                  <td className="py-3 px-3 text-white/70">{s.present}</td>
                  <td className="py-3 px-3 text-white/70">{s.total}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full rounded-full"
                          style={{ width: `${s.percent}%`, background: s.percent >= 75 ? '#6366f1' : '#f43f5e' }} />
                      </div>
                      <span className={s.percent >= 75 ? 'text-white' : 'text-red-400'}>{s.percent}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    {s.percent >= 75
                      ? <span className="badge-present">Safe</span>
                      : <span className="badge-absent">At Risk</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

// ── Root Export ─────────────────────────────────────────────────
export default function StudentDashboard() {
  const { user } = useAuthStore()
  const [activeView, setActiveView] = useState('dashboard')

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'attendance', label: 'My Attendance', icon: Calendar },
    { id: 'leave', label: 'Leave Requests', icon: FileText },
  ]

  return (
    <AppShell
      title="Student Dashboard"
      activeView={activeView}
      onNavChange={setActiveView}
      customNavItems={navItems}
    >
      {activeView === 'dashboard' && <DashboardView user={user} />}
      {activeView === 'attendance' && <MyAttendanceView />}
      {activeView === 'leave' && <LeaveRequestsView />}
    </AppShell>
  )
}
