import { useEffect, useRef, useState, useCallback } from 'react'
import axios from 'axios'

const FACE_URL      = 'http://localhost:8001'
const SCAN_INTERVAL = 2000

export default function AttendanceMode({ camera }) {
  const videoRef  = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const timerRef  = useRef(null)

  const [live, setLive]   = useState(false)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState({ detected: 0, recognized: 0, unrecognized: 0 })
  const [feed, setFeed]   = useState([])

  /* ── Start Camera ── */
  useEffect(() => {
    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: camera ? { exact: camera } : undefined, width: 640, height: 480 }
        })
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
        setLive(true)
      } catch (e) {
        setError('Camera error: ' + e.message)
      }
    }
    start()
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop())
      clearInterval(timerRef.current)
    }
  }, [camera])

  /* ── Recognize ── */
  const recognize = useCallback(async () => {
    const video  = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || video.readyState < 2) return

    canvas.width  = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    const b64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1]

    try {
      const { data } = await axios.post(`${FACE_URL}/recognize`, { image: b64 })
      const faces      = data.faces              ?? []
      const recognized = data.recognized         ?? []
      const unrecog    = data.unrecognized_count  ?? 0

      setStats(p => ({
        detected:     p.detected + faces.length,
        recognized:   p.recognized + recognized.length,
        unrecognized: p.unrecognized + unrecog,
      }))

      if (recognized.length > 0) {
        const now = new Date().toLocaleTimeString('en-IN')
        setFeed(p => [
          ...recognized.map(r => ({ name: r.name, roll: r.roll ?? '—', time: now })),
          ...p,
        ].slice(0, 12))
      }
    } catch (e) {
      console.warn('[AttendanceMode] recognize error:', e.message)
    }
  }, [])

  useEffect(() => {
    if (live) timerRef.current = setInterval(recognize, SCAN_INTERVAL)
    return () => clearInterval(timerRef.current)
  }, [live, recognize])

  /* ── Reset Stats ── */
  const resetStats = () => {
    setStats({ detected: 0, recognized: 0, unrecognized: 0 })
    setFeed([])
  }

  /* ── Render ── */
  return (
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* Left — Camera + Stats */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-emerald-300">
            📋 Attendance — Live Feed
          </h2>
          <button
            onClick={resetStats}
            className="text-xs text-white/30 hover:text-white/60
                       transition-colors duration-200 border border-white/10
                       px-3 py-1.5 rounded-lg hover:border-white/20"
          >
            Reset Stats
          </button>
        </div>

        {/* Camera Box */}
        <div className="relative rounded-2xl overflow-hidden bg-dark-100
                        border border-white/5 aspect-video">
          {error ? (
            <div className="absolute inset-0 flex items-center justify-center
                            text-rose-400 text-sm px-6 text-center">{error}</div>
          ) : (
            <video ref={videoRef} autoPlay muted playsInline
                   className="w-full h-full object-cover" />
          )}
          <canvas ref={canvasRef} className="hidden" />

          {live && (
            <div className="absolute top-3 left-3 flex items-center gap-2
                            bg-dark-300/70 backdrop-blur-sm px-3 py-1.5 rounded-full
                            border border-white/5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-300 font-medium">Live · scanning every 2s</span>
            </div>
          )}
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total Detected',  value: stats.detected,     color: 'text-primary-400', border: 'border-primary-500/20', bg: 'bg-primary-500/5'  },
            { label: 'Recognized',      value: stats.recognized,   color: 'text-emerald-400', border: 'border-emerald-500/20', bg: 'bg-emerald-500/5' },
            { label: 'Unrecognized',    value: stats.unrecognized, color: 'text-rose-400',    border: 'border-rose-500/20',    bg: 'bg-rose-500/5'    },
          ].map(c => (
            <div key={c.label} className={`p-4 rounded-xl border ${c.border} ${c.bg}`}>
              <p className="text-xs text-white/30 mb-2">{c.label}</p>
              <p className={`text-3xl font-bold ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right — Activity */}
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-white/60">Recent Recognitions</h3>
        <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1
                        scrollbar-thin scrollbar-thumb-white/10">
          {feed.length === 0 ? (
            <div className="card p-8 text-center space-y-3">
              <p className="text-3xl">👤</p>
              <p className="text-white/40 text-sm">Waiting for faces...</p>
              <p className="text-white/20 text-xs">
                Stand in front of the camera
              </p>
            </div>
          ) : (
            feed.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl
                                      bg-dark-100 border border-white/5
                                      hover:border-white/10 transition-colors">
                <div className="w-9 h-9 rounded-full bg-emerald-600/30 border
                                border-emerald-500/30 flex items-center justify-center
                                text-sm font-bold text-emerald-300 shrink-0">
                  {item.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{item.name}</p>
                  <p className="text-xs text-white/30">{item.roll} · {item.time}</p>
                </div>
                <span className="text-emerald-400 text-base">✓</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
