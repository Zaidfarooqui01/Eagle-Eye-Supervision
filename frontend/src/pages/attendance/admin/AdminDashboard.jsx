/**
 * Admin institute dashboard
 * KPIs, dept charts, defaulter lists, audit logs
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line, Cell
} from 'recharts'
import {
  Users, TrendingUp, AlertTriangle, CheckCircle2,
  Download, Upload, Shield, Activity, Building2,
  FileText, Eye, Bell, Search, Filter
} from 'lucide-react'
import AppShell from '../../../components/layout/AppShell'

const deptData = [
  { dept: 'CSE', attendance: 84, students: 240 },
  { dept: 'ECE', attendance: 79, students: 180 },
  { dept: 'ME', attendance: 72, students: 160 },
  { dept: 'CE', attendance: 88, students: 120 },
  { dept: 'IT', attendance: 81, students: 200 },
  { dept: 'EE', attendance: 76, students: 140 },
]

const trendData = [
  { week: 'W1', automated: 92, manual: 8 },
  { week: 'W2', automated: 89, manual: 11 },
  { week: 'W3', automated: 94, manual: 6 },
  { week: 'W4', automated: 91, manual: 9 },
  { week: 'W5', automated: 96, manual: 4 },
  { week: 'W6', automated: 95, manual: 5 },
]

const defaulters = [
  { roll: 'CS021', name: 'Rahul Kumar', dept: 'CSE', attendance: 61, subject: 'OS' },
  { roll: 'EC034', name: 'Priti Shah', dept: 'ECE', attendance: 58, subject: 'VLSI' },
  { roll: 'ME012', name: 'Ajay Thakur', dept: 'ME', attendance: 64, subject: 'Thermodynamics' },
  { roll: 'CS045', name: 'Neha Joshi', dept: 'CSE', attendance: 69, subject: 'CN' },
  { roll: 'IT023', name: 'Suresh Rao', dept: 'IT', attendance: 62, subject: 'DBMS' },
]

const auditLogs = [
  { user: 'Dr. Smith', action: 'Corrected attendance', target: 'CS021 - Rahul', time: '10:32 AM', type: 'correction' },
  { user: 'Admin', action: 'Imported roster', target: 'CSE 3A (45 students)', time: '9:15 AM', type: 'import' },
  { user: 'Dr. Patel', action: 'Cancelled class', target: 'ECE 2B - VLSI', time: '8:50 AM', type: 'cancel' },
  { user: 'System', action: 'Auto-marked absent', target: '23 students', time: '8:00 AM', type: 'auto' },
  { user: 'Dr. Khan', action: 'Started session', target: 'ME 4A - Thermo', time: '7:55 AM', type: 'session' },
]

const DEPT_COLORS = ['#6366f1', '#22d3ee', '#f59e0b', '#10b981', '#f43f5e', '#a78bfa']

const KPICard = ({ icon: Icon, label, value, sub, color, trend }) => (
  <motion.div whileHover={{ y: -2 }} className="stat-card">
    <div className="flex items-start justify-between">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color}
                      flex items-center justify-center`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      {trend && (
        <span className={`text-xs font-semibold px-2 py-1 rounded-full
          ${trend > 0
            ? 'bg-green-500/20 text-green-400'
            : 'bg-red-500/20 text-red-400'}`}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
    <p className="text-white/50 text-sm mt-3">{label}</p>
    <p className="text-white text-3xl font-bold">{value}</p>
    {sub && <p className="text-white/30 text-xs">{sub}</p>}
  </motion.div>
)

const logTypeColors = {
  correction: 'text-yellow-400 bg-yellow-500/10',
  import: 'text-blue-400 bg-blue-500/10',
  cancel: 'text-red-400 bg-red-500/10',
  auto: 'text-purple-400 bg-purple-500/10',
  session: 'text-green-400 bg-green-500/10',
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredDefaulters = defaulters.filter(d =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.roll.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <AppShell title="Admin Dashboard">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-white">Institute Overview</h3>
          <p className="text-white/40 text-sm mt-1">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
            })}
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary text-sm py-2 px-4 flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Import Roster
          </button>
          <button className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard icon={Users} label="Total Students" value="1,040"
          sub="Across all departments" color="from-primary-500 to-primary-700" trend={2} />
        <KPICard icon={TrendingUp} label="Avg Attendance" value="82%"
          sub="Institute-wide" color="from-green-500 to-emerald-600" trend={3} />
        <KPICard icon={AlertTriangle} label="Defaulters" value="47"
          sub="Below 75%" color="from-red-500 to-rose-600" trend={-5} />
        <KPICard icon={Activity} label="AI Accuracy" value="94%"
          sub="Face recognition" color="from-blue-500 to-cyan-600" trend={1} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-white/5 rounded-xl mb-6 w-fit">
        {['overview', 'defaulters', 'audit'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all
              ${activeTab === tab
                ? 'bg-primary-600 text-white shadow'
                : 'text-white/40 hover:text-white'}`}>
            {tab === 'audit' ? 'Audit Logs' : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Dept Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h4 className="text-white font-semibold mb-4">Department-wise Attendance</h4>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={deptData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="dept" stroke="rgba(255,255,255,0.1)"
                    tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} />
                  <YAxis domain={[60, 100]} stroke="rgba(255,255,255,0.1)"
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <Tooltip contentStyle={{
                    background: '#1e1e2e', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12, color: '#fff'
                  }} />
                  <Bar dataKey="attendance" radius={[6, 6, 0, 0]} name="Attendance %">
                    {deptData.map((_, i) => (
                      <Cell key={i} fill={DEPT_COLORS[i % DEPT_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Automated vs Manual */}
            <div className="card p-6">
              <h4 className="text-white font-semibold mb-4">AI vs Manual Marking Trend</h4>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="week" stroke="rgba(255,255,255,0.1)"
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
                  <YAxis stroke="rgba(255,255,255,0.1)"
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <Tooltip contentStyle={{
                    background: '#1e1e2e', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12, color: '#fff'
                  }} />
                  <Line type="monotone" dataKey="automated" stroke="#6366f1"
                    strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} name="AI Automated %" />
                  <Line type="monotone" dataKey="manual" stroke="#f59e0b"
                    strokeWidth={2} dot={{ fill: '#f59e0b', r: 4 }} name="Manual %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Dept breakdown table */}
          <div className="card p-6">
            <h4 className="text-white font-semibold mb-4">Department Summary</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    {['Department', 'Students', 'Avg Attendance', 'Defaulters', 'Status'].map(h => (
                      <th key={h} className="text-left text-white/40 font-medium py-2 px-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {deptData.map((d, i) => (
                    <tr key={d.dept} className="border-b border-white/5 hover:bg-white/2">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full"
                            style={{ background: DEPT_COLORS[i] }} />
                          <span className="text-white font-medium">{d.dept}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-white/60">{d.students}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full rounded-full"
                              style={{
                                width: `${d.attendance}%`,
                                background: d.attendance >= 75
                                  ? DEPT_COLORS[i] : '#f43f5e'
                              }} />
                          </div>
                          <span className="text-white">{d.attendance}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-red-400">
                        {Math.floor(d.students * (1 - d.attendance / 100) * 0.3)}
                      </td>
                      <td className="py-3 px-3">
                        {d.attendance >= 80
                          ? <span className="badge-present">Good</span>
                          : d.attendance >= 75
                            ? <span className="badge-late">Average</span>
                            : <span className="badge-absent">Poor</span>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DEFAULTERS TAB */}
      {activeTab === 'defaulters' && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-white font-semibold">Defaulter List (Below 75%)</h4>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2
                                   w-4 h-4 text-white/30" />
                <input
                  placeholder="Search student..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="input-field pl-9 py-2 text-sm w-48"
                />
              </div>
              <button className="btn-secondary text-sm py-2 px-3 flex items-center gap-1">
                <Download className="w-3 h-3" />
                Export
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {filteredDefaulters.map((d, i) => (
              <motion.div
                key={d.roll}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-red-500/5
                           border border-red-500/10 hover:border-red-500/20"
              >
                <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center
                                justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-medium">{d.name}</p>
                    <span className="text-white/30 text-xs">{d.roll}</span>
                  </div>
                  <p className="text-white/40 text-xs">{d.dept} • {d.subject}</p>
                </div>
                <div className="text-right">
                  <p className="text-red-400 text-xl font-bold">{d.attendance}%</p>
                  <p className="text-white/30 text-xs">
                    Need {Math.ceil((75 - d.attendance) / (100 - d.attendance) * 20)} more
                  </p>
                </div>
                <button className="btn-secondary text-xs py-1.5 px-3">
                  Notify
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* AUDIT LOGS TAB */}
      {activeTab === 'audit' && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-white font-semibold">Audit Log</h4>
            <button className="btn-secondary text-sm py-2 px-3 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              Filter
            </button>
          </div>

          <div className="space-y-3">
            {auditLogs.map((log, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-4 p-4 rounded-xl bg-white/2
                           border border-white/5 hover:border-white/10"
              >
                <div className={`px-2 py-1 rounded-lg text-xs font-semibold
                                flex-shrink-0 ${logTypeColors[log.type]}`}>
                  {log.type}
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm">
                    <span className="font-semibold">{log.user}</span>
                    {' '}<span className="text-white/60">{log.action}:</span>{' '}
                    <span className="text-primary-300">{log.target}</span>
                  </p>
                </div>
                <span className="text-white/30 text-xs flex-shrink-0">{log.time}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  )
}
