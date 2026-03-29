/**
 * Reusable loading spinner
 * Used during API calls across all dashboards
 */

export default function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className={`${sizes[size]} rounded-full border-2 border-white/10
                      border-t-primary-500 animate-spin`} />
      {text && <p className="text-white/40 text-sm">{text}</p>}
    </div>
  )
}
