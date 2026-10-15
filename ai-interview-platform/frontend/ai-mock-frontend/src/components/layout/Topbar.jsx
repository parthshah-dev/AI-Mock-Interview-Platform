export default function Topbar({ user, onNavigate, onOpenMobile }) {
  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  const getFirstName = () => {
    if (user?.name?.trim()) {
      return user.name.trim().split(' ')[0]
    }
    if (user?.email?.trim()) {
      return user.email.trim().split('@')[0]
    }
    return 'there'
  }

  const getInitials = () => {
    if (user?.name?.trim()) {
      const parts = user.name.trim().split(' ').filter(Boolean)
      if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      }
      return parts[0].slice(0, 2).toUpperCase()
    }
    if (user?.email?.trim()) {
      return user.email.slice(0, 2).toUpperCase()
    }
    return 'PB'
  }

  const handleProfileClick = () => {
    if (onNavigate) {
      onNavigate('/settings/profile')
    } else {
      window.history.pushState({}, '', '/settings/profile')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Open navigation menu"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>{getGreeting()}, {getFirstName()}!</span>
            <span className="text-xl">👋</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Ready to ace your next interview?
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleProfileClick}
        className="flex items-center gap-3 p-1.5 sm:px-3 sm:py-2 rounded-2xl hover:bg-slate-100/80 transition-all cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        title="View Profile Settings"
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shadow-sm shrink-0">
          {getInitials()}
        </div>
        <div className="hidden sm:block text-left">
          <div className="text-sm font-semibold text-slate-900 leading-tight">
            {user?.name || 'PrepBuddy User'}
          </div>
          <div className="text-xs text-slate-500 leading-tight truncate max-w-[180px]">
            {user?.email || ''}
          </div>
        </div>
      </button>
    </header>
  )
}
