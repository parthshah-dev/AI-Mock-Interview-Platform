export default function AiProviderHowItWorksModal({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150 text-slate-800 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                How Gemini BYOK Works
              </h3>
              <p className="text-xs text-slate-500">
                Understanding Bring Your Own Key configuration.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <div className="p-3.5 rounded-2xl bg-violet-50/70 border border-violet-100 space-y-1">
            <h4 className="font-bold text-violet-900 flex items-center gap-2">
              <span>1. What is BYOK?</span>
            </h4>
            <p className="text-slate-600">
              Bring Your Own Key (BYOK) allows you to connect your personal Google Gemini API key to PrepBuddy. When connected, all your mock interviews and AI evaluations use your key directly.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-1">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <span>2. Unlimited Mock Starts</span>
            </h4>
            <p className="text-slate-600">
              The platform&apos;s standard quota (2 mock interviews per 24 hours) is completely bypassed when using your personal key. You can conduct as many practice and defense sessions as you like.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-1">
            <h4 className="font-bold text-emerald-900 flex items-center gap-2">
              <span>3. Military-Grade Security</span>
            </h4>
            <p className="text-slate-600">
              Your API key is never stored in browser storage, never sent to third parties, and is encrypted at rest using AES-GCM encryption with isolated per-user keys on the backend.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100 space-y-1">
            <h4 className="font-bold text-amber-900 flex items-center gap-2">
              <span>4. Google Billing &amp; Quotas</span>
            </h4>
            <p className="text-slate-600">
              Your usage is billed directly by Google according to your Google AI Studio plan. Google provides free tiers and pay-as-you-go pricing.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all cursor-pointer shadow-md shadow-violet-500/20"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  )
}
