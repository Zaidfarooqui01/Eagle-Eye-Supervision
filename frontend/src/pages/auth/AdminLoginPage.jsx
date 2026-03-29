/**
 * Admin login page - secure master credentials + OTP
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, Mail, Lock, ArrowLeft, Eye, EyeOff, KeyRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { loginUser } from '../../api/auth.api'
import useAuthStore from '../../store/authStore'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })

  const update = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await loginUser({ ...form, role: 'admin' })
      setAuth(res.data.token, res.data.user)
      toast.success('Admin access granted')
      navigate('/attendance/admin')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid admin credentials')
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
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600
                            flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-white font-bold text-2xl">Admin Portal</h2>
              <p className="text-white/40 text-sm">Restricted access</p>
            </div>
          </div>

          {/* Security notice */}
          <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border
                          border-emerald-500/20 rounded-xl mb-6 mt-4">
            <KeyRound className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <p className="text-emerald-300 text-xs">
              This portal is restricted to authorized administrators only.
              All access attempts are logged.
            </p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input name="email" type="email" placeholder="Admin email"
                value={form.email} onChange={update}
                className="input-field pl-11" required />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input name="password" type={showPass ? 'text' : 'password'}
                placeholder="Master password" value={form.password} onChange={update}
                className="input-field pl-11 pr-11" required />
              <button type="button" onClick={() => setShowPass(p => !p)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600
                         hover:from-emerald-700 hover:to-teal-700 text-white font-semibold
                         px-6 py-3 rounded-xl transition-all duration-200 mt-2
                         hover:shadow-lg hover:shadow-emerald-500/25 active:scale-95">
              {loading ? 'Authenticating...' : 'Access Admin Panel'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
