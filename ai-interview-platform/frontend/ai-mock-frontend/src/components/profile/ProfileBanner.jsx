export default function ProfileBanner() {
  return (
    <div className="bg-gradient-to-r from-violet-50/90 via-indigo-50/60 to-purple-50/40 rounded-3xl p-6 sm:p-7 md:p-8 border border-violet-100/90 shadow-xs relative overflow-hidden flex flex-col justify-center min-h-[190px] sm:min-h-[205px]">
      <div className="absolute right-0 bottom-0 pointer-events-none select-none hidden sm:flex items-end justify-end">
        <img
          src="/User Profile Dashboard Illustration.png"
          alt="Profile Settings Illustration"
          className="h-[175px] sm:h-[190px] md:h-[200px] w-auto object-contain object-bottom object-right"
        />
      </div>

      <div className="space-y-2 max-w-full sm:max-w-[42%] md:max-w-[38%] lg:max-w-[40%] z-10 relative">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Keep Your Profile <br className="hidden sm:inline" /> Up to Date
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          A complete profile helps us personalize your interview experience and provide better recommendations.
        </p>
      </div>
    </div>
  )
}
