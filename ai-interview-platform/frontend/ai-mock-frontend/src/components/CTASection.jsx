import Button from './common/Button'

export default function CTASection({ onNavigate }) {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-r from-[#6545FF]/25 via-[#8B5CF6]/20 to-[#38BDF8]/20 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div className="rounded-3xl p-8 sm:p-14 bg-gradient-to-b from-[#0B1025]/90 to-[#070B1D]/90 border border-violet-500/30 backdrop-blur-2xl shadow-2xl shadow-violet-950/60 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#38BDF8]/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#6545FF]/15 blur-3xl pointer-events-none" />

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-violet-500/10 border border-violet-500/30 text-[#8B5CF6] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
            <span>Ready for Real Preparation?</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F8FAFC] tracking-tight leading-tight mb-5">
            Your Next Interview{' '}
            <span className="bg-gradient-to-r from-[#6545FF] via-[#8B5CF6] to-[#38BDF8] bg-clip-text text-transparent">
              Starts Here
            </span>
          </h2>

          <p className="text-base sm:text-lg text-[#B6C0D4] max-w-2xl mx-auto mb-10 leading-relaxed">
            Build confidence, sharpen your answers, and walk into your next interview better prepared.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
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
              Get Started Free
            </Button>
            <Button
              href="/login"
              variant="ghost"
              size="lg"
              className="w-full sm:w-auto text-[#B6C0D4]"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  onNavigate('/login')
                }
              }}
            >
              Already have an account? Sign In
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
