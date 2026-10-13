import SectionHeading from './common/SectionHeading'

export default function FeatureOverview() {
  const features = [
    {
      title: 'AI Mock Interviews',
      description: 'Practice realistic technical, behavioral, and role-specific interview questions.',
      badge: 'Interactive Sessions',
      icon: (
        <svg className="w-6 h-6 text-[#38BDF8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      ),
      glowColor: 'from-[#6545FF]/20 to-[#38BDF8]/20',
    },
    {
      title: 'Resume Intelligence',
      description: 'Extract your skills, experience, education, and projects to build a stronger preparation plan.',
      badge: 'Smart Parsing',
      icon: (
        <svg className="w-6 h-6 text-[#8B5CF6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      glowColor: 'from-[#8B5CF6]/20 to-[#6545FF]/20',
    },
    {
      title: 'Adaptive Interviews',
      description: 'Experience follow-up questions that respond to your answers and explore your understanding.',
      badge: 'Dynamic AI',
      icon: (
        <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      glowColor: 'from-emerald-500/20 to-[#38BDF8]/20',
    },
    {
      title: 'Project Defense',
      description: 'Prepare to explain your architecture, technical decisions, trade-offs, and personal contributions.',
      badge: 'Signature Feature',
      icon: (
        <svg className="w-6 h-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      glowColor: 'from-amber-500/20 to-[#8B5CF6]/20',
    },
    {
      title: 'Answer Evaluation',
      description: 'Understand your strengths and weaknesses through structured AI-powered feedback.',
      badge: 'Rubric Scoring',
      icon: (
        <svg className="w-6 h-6 text-[#38BDF8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
      glowColor: 'from-[#38BDF8]/20 to-[#6545FF]/20',
    },
    {
      title: 'Performance Analytics',
      description: 'Track your progress, identify weak topics, and focus your practice where it matters most.',
      badge: 'Insights Hub',
      icon: (
        <svg className="w-6 h-6 text-[#8B5CF6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      glowColor: 'from-[#8B5CF6]/20 to-pink-500/20',
    },
  ]

  return (
    <section id="features" className="py-24 relative overflow-hidden">
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#6545FF]/10 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#38BDF8]/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Features"
          title="Everything You Need to Ace Your"
          gradientWord="Next Interview"
          description="From understanding your resume to defending your projects, PrepBuddy helps you prepare with focused, personalized practice."
        />

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group relative rounded-2xl p-7 bg-[#0B1025]/75 border border-violet-500/20 hover:border-violet-400/50 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-600/10 flex flex-col justify-between"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-600/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.glowColor} border border-violet-500/30 flex items-center justify-center shadow-inner`}>
                    {feature.icon}
                  </div>
                  <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-[#B6C0D4]">
                    {feature.badge}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#F8FAFC] group-hover:text-white transition-colors mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm text-[#B6C0D4] leading-relaxed">
                  {feature.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-violet-500/10 flex items-center gap-1.5 text-xs font-semibold text-[#8B5CF6] group-hover:text-[#38BDF8] transition-colors">
                <span>Learn more</span>
                <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
