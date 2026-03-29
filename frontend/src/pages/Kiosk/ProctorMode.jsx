import { useEffect, useRef, useState, useCallback } from 'react'
import axios from 'axios'

const PROCTOR_URL   = 'http://localhost:8002'
const SCAN_INTERVAL = 1500

export default function ProctorMode({ camera }) {
  const videoRef  = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const timerRef  = useRef(null)

  const [live, setLive]   = useState(false)
  const [error, setError] = useState(null)
  const [frame, setFrame] = useState(null)

  const [stats, setStats] = useState({
    facesNow: 0, multiFace: 0, noFace: 0, phoneDetected: 0, totalViolations: 0,
  })
  const [alerts, setAlerts] = useState([])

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

  /* ── Analyze ── */
  const analyze = useCallback(async () => {
    const video  = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || video.readyState < 2) return

    canvas.width  = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    const b64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1]

    try {
      const { data } = await axios.post(`${PROCTOR_URL}/analyze`, { image: b64 })
      const faceCount     = data.face_count       ?? 0
      const violations    = data.violations        ?? []
      const phoneDetected = data.phone_detected    ?? false
      const annotated     = data.annotated_image   ?? null

      if (annotated) setFrame(`data:image/jpeg;base64,${annotated}`)

      const isViolation = violations.length > 0 || phoneDetected || faceCount !== 1

      setStats(p => ({
        facesNow:        faceCount,
        multiFace:       faceCount > 1      ? p.multiFace + 1      : p.multiFace,
        noFace:          faceCount === 0    ? p.noFace + 1         : p.noFace,
        phoneDetected:   phoneDetected      ? p.phoneDetected + 1  : p.phoneDetected,
        totalViolations: isViolation        ? p.totalViolations + 1 : p.totalViolations,
      }))

      if (violations.length > 0 || phoneDetected) {
        const msg = violations.length > 0 ? violations.join(', ') : 'Phone detected'
        setAlerts(p => [
          { msg, type: phoneDetected ? 'phone' : 'violation',
            time: new Date().toLocaleTimeString('en-IN') },
          ...p,
        ].slice(0, 15))
      }
    } catch (e) {
      console.warn('[ProctorMode] analyze error:', e.message)
    }
  }, [])

  useEffect(() => {
    if (live) timerRef.current = setInterval(analyze, SCAN_INTERVAL)
    return () => clearInterval(timerRef.current)
  }, [live, analyze])

  /* ── Reset ── */
  const resetStats = () => {
    setStats({ facesNow: 0, multiFace: 0, noFace: 0, phoneDetected: 0, totalViolations: 0 })
    setAlerts([])
  }

  /* ── Render ── */
  return (
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* Left — Feed + Stats */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-rose-300">
            🔍 Proctor — Live Monitoring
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

        {/* Camera / Annotated Frame */}
        <div className="relative rounded-2xl overflow-hidden bg-dark-100
                        border border-white/5 aspect-video">
          {error ? (
            <div className="absolute inset-0 flex items-center justify-center
                            text-rose-400 text-sm px-6 text-center">{error}</div>
          ) : frame ? (
            <img src={frame} alt="Annotated frame" className="w-full h-full object-cover" />
          ) : (
            <video ref={videoRef} autoPlay muted playsInline
                   className="w-full h-full object-cover" />
          )}
          <canvas ref={canvasRef} className="hidden" />

          {live && (
            <div className="absolute top-3 left-3 flex items-center gap-2
                            bg-dark-300/70 backdrop-blur-sm px-3 py-1.5 rounded-full
                            border border-white/5">
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
              <span className="text-xs text-rose-300 font-medium">Live · analyzing every 1.5s</span>
            </div>
          )}

          {stats.totalViolations > 0 && (
            <div className="absolute top-3 right-3 bg-rose-600/80 backdrop-blur-sm
                            px-3 py-1.5 rounded-full text-xs font-bold
                            border border-rose-500/30 animate-pulse">
              ⚠ {stats.totalViolations} Violations
            </div>
          )}
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-5 gap-2">
          {[
            { label: 'Faces Now',  value: stats.facesNow,        color: 'text-primary-400',  border: 'border-primary-500/20',  bg: 'bg-primary-500/5'  },
            { label: 'Multi-Face', value: stats.multiFace,       color: 'text-amber-400',    border: 'border-amber-500/20',    bg: 'bg-amber-500/5'    },
            { label: 'No Face',    value: stats.noFace,          color: 'text-orange-400',   border: 'border-orange-500/20',   bg: 'bg-orange-500/5'   },
            { label: 'Phone',      value: stats.phoneDetected,   color: 'text-pink-400',     border: 'border-pink-500/20',     bg: 'bg-pink-500/5'     },
            { label: 'Violations', value: stats.totalViolations, color: 'text-rose-400',     border: 'border-rose-500/20',     bg: 'bg-rose-500/5'     },
          ].map(c => (
            <div key={c.label} className={`p-3 rounded-xl border ${c.border} ${c.bg}`}>
              <p className="text-xs text-white/30 mb-1 leading-tight">{c.label}</p>
              <p className={`text-xl font-bold ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right — Alert Log */}
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-white/60">⚠ Alert Log</h3>
        <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
          {alerts.length === 0 ? (
            <div className="card p-8 text-center space-y-3">
              <p className="text-3xl">✅</p>
              <p className="text-white/40 text-sm">No violations detected</p>
              <p className="text-white/20 text-xs">Monitoring in progress...</p>
            </div>
          ) : (
            alerts.map((a, i) => (
              <div key={i} className={`p-3 rounded-xl border text-sm transition-colors ${
                a.type === 'phone'
                  ? 'bg-pink-500/5 border-pink-500/20 text-pink-300'
                  : 'bg-rose-500/5  border-rose-500/20  text-rose-300'
              }`}>
                <p className="font-medium">
                  {a.type === 'phone' ? '📱' : '⚠️'} {a.msg}
                </p>
                <p className="text-xs text-white/20 mt-1">{a.time}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
