/**
 * Student login/register page
 * Email + password + OTP verification flow
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { GraduationCap, Mail, Lock, User, Hash, ArrowLeft, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { loginUser, registerUser, verifyOTP } from '../../api/auth.api'
import useAuthStore from '../../store/authStore'

export default function StudentLoginPage() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [mode, setMode] = useState('login') // login | register | otp
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [otpValue, setOtpValue] = useState('')
  const [pendingUserId, setPendingUserId] = useState(null)

  const [form, setForm] = useState({
    name: '', email: '', password: '',
    rollNumber: '', section: '', branch: '', year: 3
  })

  const update = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await loginUser({ email: form.email, password: form.password, role: 'student' })
      setAuth(res.data.token, res.data.user)
      toast.success('Welcome back!')
      navigate('/attendance/student')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed')
    } finally { setLoading(false) }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await registerUser({ ...form, role: 'student' })
      setPendingUserId(res.data.userId)
      toast.success('OTP sent to email!')
      setMode('otp')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally { setLoading(false) }
  }

  const handleOTP = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await verifyOTP({ email: form.email, otp: otpValue })
      toast.success('Verified! Please login.')
      setMode('login')
    } catch (err) {
      toast.error('OTP verification failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-dark-300 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Back button */}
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
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-white font-bold text-2xl">Student Portal</h2>
              <p className="text-white/40 text-sm">
                {mode === 'login' ? 'Sign in to your account' :
                 mode === 'register' ? 'Create new account' : 'Verify your email'}
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {/* LOGIN FORM */}
            {mode === 'login' && (
              <motion.form key="login"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }} onSubmit={handleLogin}
                className="flex flex-col gap-4"
              >
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input name="email" type="email" placeholder="Email address"
                    value={form.email} onChange={update}
                    className="input-field pl-11" required />
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input name="password" type={showPass ? 'text' : 'password'} placeholder="Password"
                    value={form.password} onChange={update}
                    className="input-field pl-11 pr-11" required />
                  <button type="button" onClick={() => setShowPass(p => !p)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <button type="submit" disabled={loading} className="btn-primary mt-2">
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
                <p className="text-center text-white/40 text-sm">
                  No account?{' '}
                  <button type="button" onClick={() => setMode('register')}
                    className="text-primary-400 hover:text-primary-300 font-medium">
                    Register here
                  </button>
                </p>
              </motion.form>
            )}

            {/* REGISTER FORM */}
            {mode === 'register' && (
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
                  <input name="email" type="email" placeholder="Email address"
                    value={form.email} onChange={update}
                    className="input-field pl-11" required />
                </div>
                <div className="relative">
                  <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input name="rollNumber" placeholder="Roll Number"
                    value={form.rollNumber} onChange={update}
                    className="input-field pl-11" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input name="section" placeholder="Section (A/B)"
                    value={form.section} onChange={update}
                    className="input-field" required />
                  <input name="branch" placeholder="Branch (CSE)"
                    value={form.branch} onChange={update}
                    className="input-field" required />
                </div>
                <select name="year" value={form.year} onChange={update}
                  className="input-field appearance-none">
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                  <option value={3}>3rd Year</option>
                  <option value={4}>4th Year</option>
                </select>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input name="password" type="password" placeholder="Create password"
                    value={form.password} onChange={update}
                    className="input-field pl-11" required />
                </div>
                <button type="submit" disabled={loading} className="btn-primary mt-2">
                  {loading ? 'Registering...' : 'Create Account'}
                </button>
                <p className="text-center text-white/40 text-sm">
                  Have an account?{' '}
                  <button type="button" onClick={() => setMode('login')}
                    className="text-primary-400 hover:text-primary-300 font-medium">
                    Sign in
                  </button>
                </p>
              </motion.form>
            )}

            {/* OTP FORM */}
            {mode === 'otp' && (
              <motion.form key="otp"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }} onSubmit={handleOTP}
                className="flex flex-col gap-4"
              >
                <div className="text-center mb-4">
                  <div className="w-16 h-16 rounded-full bg-primary-500/20 flex items-center
                                  justify-center mx-auto mb-4">
                    <Mail className="w-8 h-8 text-primary-400" />
                  </div>
                  <p className="text-white/60 text-sm">OTP sent to <strong className="text-white">{form.email}</strong></p>
                </div>
                <input
                  type="text" placeholder="Enter 6-digit OTP"
                  value={otpValue} onChange={e => setOtpValue(e.target.value)}
                  className="input-field text-center text-2xl tracking-widest" maxLength={6} required
                />
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}

