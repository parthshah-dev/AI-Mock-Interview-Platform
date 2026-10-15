export default function StatCard({ title, value, icon, colorScheme = 'orange', isLoading = false }) {
  const colorStyles = {
    orange: {
      bg: 'bg-orange-50 text-orange-500',
    },
    emerald: {
      bg: 'bg-emerald-50 text-emerald-500',
    },
    blue: {
      bg: 'bg-blue-50 text-blue-500',
    },
    purple: {
      bg: 'bg-purple-50 text-purple-500',
    },
  }

  const currentTheme = colorStyles[colorScheme] || colorStyles.orange

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] flex items-center gap-4 transition-all hover:shadow-md">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${currentTheme.bg}`}>
        {icon}
      </div>

      <div className="flex-1 min-w-0">
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-6 w-12 bg-slate-200 rounded animate-pulse" />
            <div className="h-3.5 w-24 bg-slate-100 rounded animate-pulse" />
          </div>
        ) : (
          <>
            <div className="text-2xl font-bold text-slate-900 tracking-tight leading-none mb-1 truncate">
              {value !== undefined && value !== null ? value : '—'}
            </div>
            <div className="text-xs font-medium text-slate-500 truncate">
              {title}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
