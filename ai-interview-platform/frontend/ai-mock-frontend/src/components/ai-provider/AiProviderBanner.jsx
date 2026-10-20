export default function AiProviderBanner() {
  return (
    <div className="bg-gradient-to-r from-violet-50/90 via-indigo-50/60 to-purple-50/40 rounded-3xl p-6 sm:p-7 md:p-8 border border-violet-100/90 shadow-xs relative overflow-hidden flex flex-col justify-center min-h-[190px] sm:min-h-[205px]">
      <div className="absolute right-0 bottom-0 pointer-events-none select-none hidden sm:flex items-end justify-end">
        <img
          src="/Developer Exploring Google Gemini AI.png"
          alt="Developer Exploring Google Gemini AI"
          className="h-[175px] sm:h-[190px] md:h-[200px] w-auto object-contain object-bottom object-right"
        />
      </div>

      <div className="space-y-2 max-w-full sm:max-w-[44%] md:max-w-[40%] lg:max-w-[44%] z-10 relative">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Power Your Interviews <br className="hidden sm:inline" /> with Google Gemini
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Use your own Google Gemini API key for unlimited mock interviews. If you don&apos;t add a key, we&apos;ll use our default key with a limited number of mock starts.
        </p>
      </div>
    </div>
  )
}
