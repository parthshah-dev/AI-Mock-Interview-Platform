import Button from './common/Button'

export default function Hero({ onWatchDemo, onNavigate }) {
  return (
    <section className="relative min-h-[92vh] lg:min-h-screen pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden flex items-center">
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          src="/landing.png"
          alt=""
          className="w-full h-full object-cover object-[78%_center] lg:object-[82%_center] opacity-60 sm:opacity-70 lg:opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070B1D] via-[#070B1D]/90 sm:via-[#070B1D]/75 lg:via-[#070B1D]/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070B1D] via-transparent to-[#070B1D]/65" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070B1D]/70 via-transparent to-[#070B1D]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-7 xl:col-span-6 flex flex-col items-start text-left z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase bg-[#0B1025]/85 border border-violet-500/35 text-[#8B5CF6] shadow-sm mb-6 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse" />
              <span>AI-Powered Mock Interviews for Your Dream Career</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-[68px] font-extrabold tracking-tight text-[#F8FAFC] leading-[1.08] mb-6 drop-shadow-md">
              Practice Smarter.{' '}
              <span className="block mt-1 bg-gradient-to-r from-[#6545FF] via-[#8B5CF6] to-[#38BDF8] bg-clip-text text-transparent">
                Get Hired Faster.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#B6C0D4] leading-relaxed max-w-xl mb-8 drop-shadow">
              Practice with realistic AI-powered interviews, get personalized feedback, and discover exactly how to improve before your next real interview.
            </p>

            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
              <Button
                href="/register"
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault()
                    onNavigate('/register')
                  }
                }}
              >
                Start Free Now
              </Button>
              <Button
                onClick={onWatchDemo}
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto group"
                icon={
                  <svg className="w-5 h-5 text-[#38BDF8] group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                }
              >
                Watch Demo
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5 xl:col-span-6 relative min-h-[380px] sm:min-h-[460px] lg:min-h-[540px] flex items-center justify-center">
            <div className="absolute top-8 left-2 sm:top-12 sm:left-6 animate-float flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0B1025]/85 border border-violet-500/35 backdrop-blur-md text-xs sm:text-sm font-semibold text-white shadow-xl shadow-black/50 hover:scale-105 transition-transform">
              <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8] shadow-sm shadow-[#38BDF8]" />
              <span>Realistic Questions</span>
            </div>

            <div className="absolute top-12 right-2 sm:top-16 sm:right-6 animate-float-reverse flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0B1025]/85 border border-violet-500/35 backdrop-blur-md text-xs sm:text-sm font-semibold text-white shadow-xl shadow-black/50 hover:scale-105 transition-transform">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8B5CF6] shadow-sm shadow-[#8B5CF6]" />
              <span>Instant Feedback</span>
            </div>

            <div className="absolute top-1/2 -translate-y-6 left-0 sm:left-4 animate-float flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0B1025]/85 border border-emerald-500/35 backdrop-blur-md text-xs sm:text-sm font-semibold text-white shadow-xl shadow-black/50 hover:scale-105 transition-transform">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400" />
              <span>Adaptive Interviews</span>
            </div>

            <div className="absolute bottom-14 left-2 sm:bottom-16 sm:left-8 animate-float-reverse flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0B1025]/85 border border-orange-500/35 backdrop-blur-md text-xs sm:text-sm font-semibold text-white shadow-xl shadow-black/50 hover:scale-105 transition-transform">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-400 shadow-sm shadow-orange-400" />
              <span>Detailed Analytics</span>
            </div>

            <div className="absolute bottom-6 right-2 sm:bottom-8 sm:right-6 animate-float flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0B1025]/85 border border-cyan-500/35 backdrop-blur-md text-xs sm:text-sm font-semibold text-white shadow-xl shadow-black/50 hover:scale-105 transition-transform">
              <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8] shadow-sm shadow-[#38BDF8]" />
              <span>Personalized Practice</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
