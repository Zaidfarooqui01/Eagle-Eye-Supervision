/**
 * Kiosk Mode - Public station for face attendance & exam proctoring
 * No login required — designed for dedicated screen/device
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, Monitor, BookOpen, Search, ArrowLeft } from 'lucide-react'
import CameraSelector from './CameraSelector'
import AttendanceMode from './AttendanceMode'
import ProctorMode from './ProctorMode'

export default function KioskPage() {
  const [mode, setMode]   = useState(null)      // 'attendance' | 'proctor'
  const [camera, setCamera] = useState(null)
  const [step, setStep]   = useState('menu')    // 'menu' | 'camera' | 'running'

  const handleReset = () => {
    setMode(null)
    setCamera(null)
    setStep('menu')
  }

  return (
    <div className="min-h-screen bg-dark-300 text-white flex flex-col">

      {/* ── Header ── */}
      <header className="px-8 py-5 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700
                          flex items-center justify-center">
            <Eye className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-xl">EagleEye</h1>
            <p className="text-white/40 text-xs">Kiosk Station</p>
          </div>
          {mode && (
            <span className={`ml-2 text-xs px-3 py-1 rounded-full font-medium border ${
              mode === 'attendance'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}>
              {mode === 'attendance' ? '📋 Attendance Mode' : '🔍 Proctor Mode'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          {step !== 'menu' && (
            <button
              onClick={handleReset}
              className="flex items-center gap-2 text-sm text-white/40
                         hover:text-white transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Menu
            </button>
          )}
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-white/40 text-sm">System Online</span>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 flex items-center justify-center p-6">
        <AnimatePresence mode="wait">

          {/* Step 1 — Mode Selection */}
          {step === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="text-center space-y-10 w-full max-w-2xl"
            >
              <div>
                <div className="inline-flex items-center gap-2 bg-primary-500/10 border
                                border-primary-500/20 rounded-full px-4 py-2 mb-5">
                  <Monitor className="w-4 h-4 text-primary-300" />
                  <span className="text-primary-300 text-sm font-medium">Select Operating Mode</span>
                </div>
                <h2 className="text-4xl font-bold text-white mb-3">Welcome to Kiosk</h2>
                <p className="text-white/40 text-base">Choose a mode to begin</p>
              </div>

              <div className="grid grid-cols-2 gap-5">
                {/* Attendance Card */}
                <motion.button
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { setMode('attendance'); setStep('camera') }}
                  className="card p-7 text-left hover:border-emerald-500/30
                             hover:shadow-2xl hover:shadow-emerald-500/10
                             transition-all duration-300 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600
                                  flex items-center justify-center mb-5 shadow-lg
                                  group-hover:scale-110 transition-transform duration-300">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-xl mb-2">Attendance</h3>
                  <p className="text-white/40 text-sm mb-4">
                    Mark attendance via face recognition
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {['Face Scanning', 'Auto Recognition', 'Live Feed'].map(f => (
                      <div key={f} className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-emerald-400" />
                        <span className="text-white/30 text-xs">{f}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center gap-2 text-emerald-400 text-sm
                                  font-medium group-hover:gap-3 transition-all duration-200">
                    <span>Start</span><span>→</span>
                  </div>
                </motion.button>

                {/* Proctor Card */}
                <motion.button
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { setMode('proctor'); setStep('camera') }}
                  className="card p-7 text-left hover:border-rose-500/30
                             hover:shadow-2xl hover:shadow-rose-500/10
                             transition-all duration-300 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600
                                  flex items-center justify-center mb-5 shadow-lg
                                  group-hover:scale-110 transition-transform duration-300">
                    <Search className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-xl mb-2">Proctor</h3>
                  <p className="text-white/40 text-sm mb-4">
                    Monitor exam with AI detection
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {['Multi-face Detection', 'Phone Detection', 'Violation Alerts'].map(f => (
                      <div key={f} className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-rose-400" />
                        <span className="text-white/30 text-xs">{f}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center gap-2 text-rose-400 text-sm
                                  font-medium group-hover:gap-3 transition-all duration-200">
                    <span>Start</span><span>→</span>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step 2 — Camera Selection */}
          {step === 'camera' && (
            <motion.div
              key="camera"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-md"
            >
              <CameraSelector
                mode={mode}
                onSelect={(cam) => { setCamera(cam); setStep('running') }}
              />
            </motion.div>
          )}

          {/* Step 3 — Running */}
          {step === 'running' && (
            <motion.div
              key="running"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              {mode === 'attendance' && <AttendanceMode camera={camera} />}
              {mode === 'proctor'    && <ProctorMode camera={camera} />}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 px-8 py-4 flex items-center justify-between">
        <span className="text-white/20 text-sm">© 2026 EagleEye AI System</span>
        <span className="text-white/20 text-sm">Face Recognition + YOLOv8 + DeepFace</span>
      </footer>
    </div>
  )
}
