import SectionHeading from './common/SectionHeading'

export default function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Upload Your Resume',
      description: 'Add your resume so PrepBuddy can understand your skills, experience, and projects.',
      icon: (
        <svg className="w-5 h-5 text-[#38BDF8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
      ),
    },
    {
      number: '02',
      title: 'Choose Your Interview',
      description: 'Select your role, difficulty, interview type, and relevant job description.',
      icon: (
        <svg className="w-5 h-5 text-[#8B5CF6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      ),
    },
    {
      number: '03',
      title: 'Practice with AI',
      description: 'Answer questions through the interview interface and receive adaptive follow-up questions.',
      icon: (
        <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
        </svg>
      ),
    },
    {
      number: '04',
      title: 'Learn and Improve',
      description: 'Review your evaluation, understand weak areas, and practice targeted topics.',
      icon: (
        <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
    },
  ]

  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden bg-[#0B1025]/40 border-y border-violet-500/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="How It Works"
          title="Your Journey to"
          gradientWord="Interview Confidence"
          description="A structured four-step path designed to prepare you for actual technical discussions and behavioral rounds."
        />

        <div className="mt-20 relative">
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-600/30 via-[#38BDF8]/40 to-violet-600/30 -translate-y-8 pointer-events-none" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
            {steps.map((step, idx) => (
              <div
                key={step.number}
                className="group relative rounded-2xl p-6 bg-[#0B1025]/90 border border-violet-500/20 hover:border-violet-400/50 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-600/10"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6545FF]/20 to-[#38BDF8]/20 border border-violet-500/30 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
                    {step.icon}
                  </div>
                  <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-[#38BDF8]">
                    {step.number}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#F8FAFC] mb-2.5">
                  {step.title}
                </h3>
                <p className="text-sm text-[#B6C0D4] leading-relaxed">
                  {step.description}
                </p>

                <div className="mt-6 flex items-center gap-2">
                  <div className={`h-1 flex-1 rounded-full ${idx === 0 ? 'bg-gradient-to-r from-[#6545FF] to-violet-500' : idx === 1 ? 'bg-violet-500' : idx === 2 ? 'bg-emerald-400' : 'bg-[#38BDF8]'}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
