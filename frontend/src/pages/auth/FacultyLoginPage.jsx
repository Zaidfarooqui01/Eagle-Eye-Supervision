/**
 * Faculty/HOD login and registration page
 * Department code + admin approval flow
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Mail, Lock, User, Building2, ArrowLeft, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { loginUser, registerUser } from '../../api/auth.api'
import useAuthStore from '../../store/authStore'

const departments = ['CSE', 'ECE', 'ME', 'CE', 'EE', 'IT', 'MBA', 'MCA']

export default function FacultyLoginPage() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    dept: 'CSE', role: 'faculty'
  })

  const update = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await loginUser({
        email: form.email,
        password: form.password,
        role: form.role
      })
      setAuth(res.data.token, res.data.user)
      toast.success(`Welcome, ${res.data.user.email}!`)
      navigate('/attendance/faculty')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed')
    } finally { setLoading(false) }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await registerUser({ ...form })
      toast.success('Registered! Await admin approval.')
      setMode('login')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-dark-300 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <button onClick={() => navigate('/')}
          className="flex items-center gap-2 text-white/40 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-8"
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600
                            flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-white font-bold text-2xl">Faculty Portal</h2>
              <p className="text-white/40 text-sm">
                {mode === 'login' ? 'Sign in to manage sessions' : 'Register faculty account'}
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {mode === 'login' ? (
              <motion.form key="login"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }} onSubmit={handleLogin}
                className="flex flex-col gap-4"
              >
                {/* Role toggle */}
                <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
                  {['faculty', 'HOD'].map(r => (
                    <button key={r} type="button"
                      onClick={() => setForm(p => ({ ...p, role: r }))}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all
                        ${form.role === r
                          ? 'bg-blue-600 text-white shadow'
                          : 'text-white/40 hover:text-white'}`}>
                      {r === 'HOD' ? 'HOD' : 'Faculty'}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input name="email" type="email" placeholder="University email"
                    value={form.email} onChange={update}
                    className="input-field pl-11" required />
                </div>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input name="password" type={showPass ? 'text' : 'password'}
                    placeholder="Password" value={form.password} onChange={update}
                    className="input-field pl-11 pr-11" required />
                  <button type="button" onClick={() => setShowPass(p => !p)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600
                             hover:from-blue-700 hover:to-cyan-700 text-white font-semibold
                             px-6 py-3 rounded-xl transition-all duration-200 mt-2
                             hover:shadow-lg hover:shadow-blue-500/25 active:scale-95">
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>

                <p className="text-center text-white/40 text-sm">
                  New faculty?{' '}
                  <button type="button" onClick={() => setMode('register')}
                    className="text-blue-400 hover:text-blue-300 font-medium">
                    Register here
                  </button>
                </p>
              </motion.form>
            ) : (
              <motion.form key="register"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }} onSubmit={handleRegister}
                className="flex flex-col gap-4"
              >
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input name="name" placeholder="Full Name"
                    value={form.name} onChange={update}
                    className="input-field pl-11" required />
                </div>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input name="email" type="email" placeholder="University email"
                    value={form.email} onChange={update}
                    className="input-field pl-11" required />
                </div>

                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <select name="dept" value={form.dept} onChange={update}
                    className="input-field pl-11 appearance-none">
                    {departments.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                {/* Role toggle */}
                <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
                  {['faculty', 'HOD'].map(r => (
                    <button key={r} type="button"
                      onClick={() => setForm(p => ({ ...p, role: r }))}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all
                        ${form.role === r
                          ? 'bg-blue-600 text-white shadow'
                          : 'text-white/40 hover:text-white'}`}>
                      {r === 'HOD' ? 'HOD' : 'Faculty'}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input name="password" type="password" placeholder="Create password"
                    value={form.password} onChange={update}
                    className="input-field pl-11" required />
                </div>

                <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                  <p className="text-yellow-400 text-xs">
                    ⚠️ Faculty accounts require admin approval before login.
                  </p>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600
                             hover:from-blue-700 hover:to-cyan-700 text-white font-semibold
                             px-6 py-3 rounded-xl transition-all duration-200
                             hover:shadow-lg hover:shadow-blue-500/25 active:scale-95">
                  {loading ? 'Registering...' : 'Register Account'}
                </button>

                <p className="text-center text-white/40 text-sm">
                  Already registered?{' '}
                  <button type="button" onClick={() => setMode('login')}
                    className="text-blue-400 hover:text-blue-300 font-medium">
                    Sign in
                  </button>
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}
