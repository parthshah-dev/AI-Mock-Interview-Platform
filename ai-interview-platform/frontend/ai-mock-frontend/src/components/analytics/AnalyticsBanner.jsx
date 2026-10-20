export default function AnalyticsBanner() {
  return (
    <div className="bg-gradient-to-r from-violet-50/90 via-indigo-50/60 to-purple-50/40 rounded-3xl p-6 sm:p-7 md:p-8 border border-violet-100/90 shadow-xs relative overflow-hidden flex flex-col justify-center min-h-[190px] sm:min-h-[200px]">
      <div className="absolute right-0 bottom-0 top-0 w-[50%] pointer-events-none select-none hidden sm:flex items-end justify-end pr-3 sm:pr-6">
        <img
          src="/Gradient Analytics Workspace.png"
          alt="Analytics Workspace"
          className="h-full max-h-none w-auto object-contain object-right-bottom drop-shadow-xs transition-transform duration-300"
        />
      </div>

      <div className="space-y-2 max-w-full sm:max-w-[50%] z-10 relative">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Your Interview Journey <br className="hidden sm:inline" /> in Numbers
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          See how you&apos;ve performed across different interview types, topics, and skills. Identify areas to improve and track your progress over time.
        </p>
      </div>
    </div>
  )
}
