import { useEffect } from 'react'
import Button from './common/Button'

export default function DemoModal({ isOpen, onClose, onNavigate }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.body.style.overflow = 'unset'
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div
        className="fixed inset-0 bg-[#070B1D]/80 backdrop-blur-xl"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-3xl rounded-3xl bg-[#0B1025] border border-violet-500/30 p-6 sm:p-8 shadow-2xl shadow-violet-950/80 z-10 overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-violet-500/15 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6545FF] to-[#38BDF8] flex items-center justify-center text-white font-bold text-sm">
              AI
            </div>
            <div>
              <h3 className="text-base font-bold text-[#F8FAFC]">
                Live Interview Simulation
              </h3>
              <p className="text-xs text-[#B6C0D4]">
                Sample Project Defense & Adaptive Evaluation Turn
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#B6C0D4] hover:text-white hover:bg-white/5 border border-violet-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            aria-label="Close demo modal"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl p-4 sm:p-5 bg-[#070B1D]/80 border border-violet-500/20">
            <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-[#8B5CF6] uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#8B5CF6] animate-pulse" />
              <span>AI Interviewer Question</span>
            </div>
            <p className="text-sm sm:text-base text-[#F8FAFC] font-medium leading-relaxed">
              "In your distributed URL shortener project, how did you guarantee data consistency during high-concurrency redirection bursts without introducing bottlenecks?"
            </p>
          </div>

          <div className="rounded-2xl p-4 sm:p-5 bg-violet-950/20 border border-violet-500/25">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#38BDF8] uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
                Candidate Response (Voice-to-Text)
              </span>
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                Transcribed Audio
              </span>
            </div>
            <p className="text-sm sm:text-base text-[#B6C0D4] leading-relaxed">
              "We separated reads from writes using a Redis cache in front of PostgreSQL with a cache-aside pattern. For redirect bursts, we serviced 98% of requests directly from memory, while utilizing atomic counter increments to prevent race conditions."
            </p>
          </div>

          <div className="rounded-2xl p-5 bg-[#070B1D]/90 border border-emerald-500/20">
            <div className="flex items-center justify-between pb-3 border-b border-violet-500/15 mb-3">
              <span className="text-xs font-bold uppercase text-emerald-400 tracking-wider flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Instant Rubric Evaluation
              </span>
              <span className="text-xs font-bold text-white bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                Score: 8.8 / 10
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 text-xs">
              <div className="p-2.5 rounded-xl bg-[#0B1025] border border-violet-500/15">
                <span className="text-[#B6C0D4] block mb-1">Architecture</span>
                <span className="font-bold text-[#F8FAFC]">Solid cache-aside model</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0B1025] border border-violet-500/15">
                <span className="text-[#B6C0D4] block mb-1">Depth</span>
                <span className="font-bold text-emerald-400">Atomic counter reasoning</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0B1025] border border-violet-500/15">
                <span className="text-[#B6C0D4] block mb-1">Next Step</span>
                <span className="font-bold text-[#38BDF8]">Adaptive follow-up generated</span>
              </div>
            </div>

            <p className="text-xs text-[#B6C0D4] leading-relaxed">
              <strong className="text-white">Actionable Insight:</strong> Strong articulation of memory tiering. In a real interview, also mention cache invalidation strategies when URLs are revoked or modified.
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-violet-500/15 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-[#8E9BAE]">
            Ready to experience full adaptive sessions tailored to your resume?
          </span>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button onClick={onClose} variant="ghost" size="sm" className="w-full sm:w-auto">
              Close
            </Button>
            <Button
              href="/register"
              variant="primary"
              size="sm"
              className="w-full sm:w-auto"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  onClose()
                  onNavigate('/register')
                }
              }}
            >
              Try It Free
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
