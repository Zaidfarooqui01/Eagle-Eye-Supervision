import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Camera } from 'lucide-react'

export default function CameraSelector({ mode, onSelect }) {
  const [cameras, setCameras]   = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  useEffect(() => {
    const detect = async () => {
      try {
        await navigator.mediaDevices.getUserMedia({ video: true })
        const devices = await navigator.mediaDevices.enumerateDevices()
        const video   = devices.filter(d => d.kind === 'videoinput')
        setCameras(video)
        if (video.length > 0) setSelected(video[0].deviceId)
      } catch (err) {
        setError('Camera permission denied or no camera detected.')
      } finally {
        setLoading(false)
      }
    }
    detect()
  }, [])

  const accentColor = mode === 'attendance'
    ? { border: 'border-emerald-500', bg: 'bg-emerald-500/10', text: 'text-emerald-300', btn: 'bg-emerald-600 hover:bg-emerald-500' }
    : { border: 'border-rose-500',    bg: 'bg-rose-500/10',    text: 'text-rose-300',    btn: 'bg-rose-600 hover:bg-rose-500'    }

  if (loading) return (
    <div className="text-center space-y-4 py-16">
      <div className="w-14 h-14 rounded-full border-2 border-primary-500/30
                      border-t-primary-500 animate-spin mx-auto" />
      <p className="text-white/40 text-sm">Detecting cameras...</p>
    </div>
  )

  if (error) return (
    <div className="card p-8 text-center space-y-3">
      <p className="text-4xl">⚠️</p>
      <p className="text-white font-medium">Camera Error</p>
      <p className="text-white/40 text-sm">{error}</p>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-1">Select Camera</h2>
        <p className="text-white/40 text-sm">
          {cameras.length} device{cameras.length !== 1 ? 's' : ''} found
        </p>
      </div>

      <div className="space-y-3">
        {cameras.map((cam, i) => (
          <motion.button
            key={cam.deviceId}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelected(cam.deviceId)}
            className={`w-full p-4 rounded-xl border text-left transition-all duration-200 ${
              selected === cam.deviceId
                ? `${accentColor.border} ${accentColor.bg}`
                : 'border-white/5 bg-dark-100 hover:border-white/10'
            }`}
          >
            <div className="flex items-center gap-3">
              <Camera className={`w-5 h-5 shrink-0 ${
                selected === cam.deviceId ? accentColor.text : 'text-white/30'
              }`} />
              <div className="flex-1 min-w-0">
                <p className={`font-medium truncate text-sm ${
                  selected === cam.deviceId ? 'text-white' : 'text-white/60'
                }`}>
                  {cam.label || `Camera ${i + 1}`}
                </p>
                <p className="text-xs text-white/20 mt-0.5 truncate">
                  ID: {cam.deviceId.slice(0, 32)}...
                </p>
              </div>
              {selected === cam.deviceId && (
                <span className={`font-bold text-sm ${accentColor.text}`}>✓</span>
              )}
            </div>
          </motion.button>
        ))}
      </div>

      <button
        onClick={() => onSelect(selected)}
        disabled={!selected}
        className={`w-full py-3 rounded-xl font-semibold transition-all duration-200
                    disabled:opacity-30 disabled:cursor-not-allowed text-white
                    ${accentColor.btn}`}
      >
        Continue →
      </button>
    </div>
  )
}
