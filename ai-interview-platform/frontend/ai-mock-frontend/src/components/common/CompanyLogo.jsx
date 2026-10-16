export default function CompanyLogo({ company, className = 'w-10 h-10', textClassName = 'text-sm font-bold' }) {
  const normalized = (company || '').trim().toLowerCase()

  if (normalized.includes('google')) {
    return (
      <div className={`${className} rounded-xl bg-white border border-slate-200/80 p-1.5 flex items-center justify-center shrink-0 shadow-xs`}>
        <svg viewBox="0 0 24 24" className="w-full h-full">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
      </div>
    )
  }

  if (normalized.includes('microsoft')) {
    return (
      <div className={`${className} rounded-xl bg-white border border-slate-200/80 p-1.5 flex items-center justify-center shrink-0 shadow-xs`}>
        <svg viewBox="0 0 23 23" className="w-full h-full">
          <path fill="#f35325" d="M1 1h10v10H1z" />
          <path fill="#81bc06" d="M12 1h10v10H12z" />
          <path fill="#05a6f0" d="M1 12h10v10H1z" />
          <path fill="#ffba08" d="M12 12h10v10H12z" />
        </svg>
      </div>
    )
  }

  if (normalized.includes('amazon')) {
    return (
      <div className={`${className} rounded-xl bg-white border border-slate-200/80 p-1.5 flex items-center justify-center shrink-0 shadow-xs`}>
        <svg viewBox="0 0 24 24" className="w-full h-full text-slate-900" fill="currentColor">
          <path d="M13.9 14.3c-1.8 1.4-4.4 2.1-6.7 2.1-3.2 0-6.1-1.2-8.2-3.2-.2-.2 0-.5.2-.3 2.4 1.3 5.3 2.1 8.2 2.1 2 0 4.3-.5 6.2-1.7.3-.2.6.2.3.4v-.9zm.9-.8c-.2-.3-1.6-.2-2.3-.1-.2 0-.3-.2-.1-.3 1.1-.9 2.9-.6 3.2-.3.3.3.1 2.2-.9 3.2-.2.2-.4.1-.3-.1.3-.7.6-2.1.4-2.4zM10.8 4.7C8.1 4.7 6 6.8 6 9.5c0 1.5.7 2.8 1.8 3.6.3.2.6.1.7-.2l.8-1.1c.1-.2.1-.4-.1-.6-.6-.5-.9-1.1-.9-1.8 0-1.5 1.1-2.7 2.5-2.7 1.4 0 2.5 1.2 2.5 2.7 0 .7-.3 1.4-.9 1.8-.2.2-.2.4-.1.6l.8 1.1c.1.2.4.3.7.2 1.1-.8 1.8-2.1 1.8-3.6 0-2.7-2.1-4.8-4.8-4.8z" />
        </svg>
      </div>
    )
  }

  if (normalized.includes('atlassian')) {
    return (
      <div className={`${className} rounded-xl bg-white border border-slate-200/80 p-1.5 flex items-center justify-center shrink-0 shadow-xs`}>
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <path
            fill="#0052CC"
            d="M15.4 14.8c-.4-.5-1-.7-1.6-.5-1.9.7-3.1 2.5-3.1 4.5 0 2.2 1.3 4.2 3.3 5.1.7.3 1.5-.1 1.7-.8 1.5-4 1.5-6.3-.3-8.3z"
          />
          <path
            fill="#2684FF"
            d="M16.6 6.5c-.7-.8-2-.8-2.7 0L7.5 13.9c-.6.6-.6 1.6 0 2.2l6.4 6.4c.7.7 1.8.7 2.5 0 3.3-3.3 3.3-8.7.2-12.2v-3.8z"
          />
        </svg>
      </div>
    )
  }

  if (normalized.includes('apple')) {
    return (
      <div className={`${className} rounded-xl bg-white border border-slate-200/80 p-1.5 flex items-center justify-center shrink-0 shadow-xs`}>
        <svg viewBox="0 0 24 24" className="w-full h-full text-slate-800" fill="currentColor">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 1.01-2.87-.96.04-2.12.64-2.8 1.44-.59.69-.96 1.76-.92 2.83 1.07.08 2.09-.65 2.71-1.4z" />
        </svg>
      </div>
    )
  }

  if (normalized.includes('meta') || normalized.includes('facebook')) {
    return (
      <div className={`${className} rounded-xl bg-white border border-slate-200/80 p-1.5 flex items-center justify-center shrink-0 shadow-xs`}>
        <svg viewBox="0 0 24 24" className="w-full h-full" fill="#0081FB">
          <path d="M12 6.5C8.4 6.5 5.5 8.9 5.5 12c0 2 1.1 3.7 2.8 4.6.4.2.8.1 1-.3.2-.4.1-.8-.3-1C7.7 14.5 7 13.3 7 12c0-2.2 2.2-4 5-4s5 1.8 5 4c0 1.3-.7 2.5-2 3.3-.4.2-.5.6-.3 1 .2.4.6.5 1 .3 1.7-.9 2.8-2.6 2.8-4.6 0-3.1-2.9-5.5-6.5-5.5z" />
        </svg>
      </div>
    )
  }

  const initial = (company?.trim() || 'JD').slice(0, 2).toUpperCase()

  return (
    <div
      className={`${className} rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white ${textClassName} flex items-center justify-center shrink-0 shadow-xs select-none`}
    >
      {initial}
    </div>
  )
}
