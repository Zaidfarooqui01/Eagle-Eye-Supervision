/**
 * Shared utility functions used across all dashboards
 */

// Format seconds → MM:SS or HH:MM:SS
export const formatDuration = (seconds) => {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return h > 0
    ? `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
    : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

// Format date → "Monday, 16 March 2026"
export const formatDate = (date = new Date()) =>
  date.toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric',
    month: 'long', year: 'numeric'
  })

// Format time → "10:32 AM"
export const formatTime = (date = new Date()) =>
  date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

// Calculate attendance percentage
export const calcPercent = (present, total) =>
  total === 0 ? 0 : Math.round((present / total) * 100)

// Classes needed to reach target %
export const classesNeeded = (present, total, target = 75) => {
  const needed = Math.ceil((target * total - 100 * present) / (100 - target))
  return Math.max(0, needed)
}

// Attendance status label
export const attendanceStatus = (percent) => {
  if (percent >= 85) return { label: 'Excellent', color: 'text-green-400' }
  if (percent >= 75) return { label: 'Safe',      color: 'text-blue-400'  }
  if (percent >= 65) return { label: 'Warning',   color: 'text-yellow-400'}
  return               { label: 'Critical',  color: 'text-red-400'   }
}

// Truncate long strings
export const truncate = (str, len = 20) =>
  str?.length > len ? str.slice(0, len) + '...' : str
