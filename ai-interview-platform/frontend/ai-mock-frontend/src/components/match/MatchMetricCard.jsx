export default function MatchMetricCard({ type, count, label }) {
  const getTheme = () => {
    switch (type) {
      case 'matching':
        return {
          bg: 'bg-emerald-50/70',
          border: 'border-emerald-100',
          text: 'text-emerald-600',
          iconBg: 'bg-emerald-100/80 text-emerald-600',
          icon: (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ),
        }
      case 'missing':
        return {
          bg: 'bg-rose-50/70',
          border: 'border-rose-100',
          text: 'text-rose-600',
          iconBg: 'bg-rose-100/80 text-rose-600',
          icon: (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ),
        }
      case 'weak':
        return {
          bg: 'bg-amber-50/70',
          border: 'border-amber-100',
          text: 'text-amber-600',
          iconBg: 'bg-amber-100/80 text-amber-600',
          icon: (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          ),
        }
      case 'topics':
      default:
        return {
          bg: 'bg-violet-50/70',
          border: 'border-violet-100',
          text: 'text-violet-600',
          iconBg: 'bg-violet-100/80 text-violet-600',
          icon: (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          ),
        }
    }
  }

  const theme = getTheme()

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex items-center gap-4 transition-all hover:border-slate-200">
      <div className={`w-12 h-12 rounded-2xl ${theme.iconBg} flex items-center justify-center shrink-0`}>
        {theme.icon}
      </div>
      <div>
        <div className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none mb-1">
          {count ?? 0}
        </div>
        <div className="text-xs font-semibold text-slate-500">
          {label}
        </div>
      </div>
    </div>
  )
}
