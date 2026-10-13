import SectionHeading from './common/SectionHeading'

export default function WhyPrepBuddy() {
  const differentiators = [
    {
      title: 'Resume-Aware Preparation',
      description: 'Questions tailored directly to your actual projects, tech stacks, and career trajectory.',
    },
    {
      title: 'Adaptive Follow-Up Questions',
      description: 'The AI probes deeper into your reasoning, challenging assumptions just like a senior interviewer.',
    },
    {
      title: 'Project Defense Focus',
      description: 'Prepare to rigorously justify architecture choices, trade-offs, and your direct engineering contributions.',
    },
    {
      title: 'Voice and Text Answer Support',
      description: 'Practice articulating answers verbally with real-time speech transcription or via structured text.',
    },
    {
      title: 'Structured Evaluation Rubrics',
      description: 'Understand performance through clear criteria: correctness, communication, and technical depth.',
    },
    {
      title: 'Targeted Practice Engine',
      description: 'Reinforce identified weak spots through customized drill questions based on past interview rounds.',
    },
  ]

  return (
    <section id="why-prepbuddy" className="py-24 relative overflow-hidden">
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-[#6545FF]/15 blur-[140px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 flex flex-col items-start">
            <SectionHeading
              align="left"
              badge="Why PrepBuddy"
              title="Built for Depth, Not"
              gradientWord="Generic Questions"
              description="Traditional interview tools ask static lists of trivia. PrepBuddy acts as an intelligent partner that listens, adapts, and challenges your actual technical claims."
              className="mb-8"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full">
              {differentiators.map((diff) => (
                <div
                  key={diff.title}
                  className="rounded-xl p-4 bg-[#0B1025]/80 border border-violet-500/15 hover:border-violet-500/35 transition-colors"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 rounded-md bg-[#6545FF]/20 border border-violet-500/30 flex items-center justify-center shrink-0">
                      <svg className="w-3.5 h-3.5 text-[#38BDF8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h4 className="text-sm font-bold text-[#F8FAFC]">{diff.title}</h4>
                  </div>
                  <p className="text-xs text-[#B6C0D4] leading-relaxed pl-7">
                    {diff.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#6545FF]/20 via-[#38BDF8]/15 to-transparent blur-2xl rounded-3xl -z-10" />

            <div className="relative w-full rounded-2xl overflow-hidden border border-violet-500/25 bg-[#0B1025]/60 shadow-2xl backdrop-blur-xl p-3 sm:p-5">
              <div className="flex items-center justify-between pb-4 border-b border-violet-500/15 mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-xs font-semibold text-[#B6C0D4]">Project Defense & Live Evaluation</span>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#6545FF]/20 text-[#38BDF8] border border-violet-500/30">
                  Active Session
                </span>
              </div>

              <div className="rounded-xl overflow-hidden border border-violet-500/15 mb-4 relative aspect-[16/10] bg-[#070B1D]">
                <img
                  src="/Interactive AI Dashboard Illustration.png"
                  alt="Interactive AI Interview & Dashboard Illustration"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1025] via-transparent to-transparent pointer-events-none" />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-[#070B1D]/80 border border-violet-500/15 text-center">
                  <span className="block text-xs text-[#B6C0D4] mb-1">Architecture</span>
                  <span className="text-sm font-bold text-emerald-400">High Depth</span>
                </div>
                <div className="p-3 rounded-xl bg-[#070B1D]/80 border border-violet-500/15 text-center">
                  <span className="block text-xs text-[#B6C0D4] mb-1">Trade-offs</span>
                  <span className="text-sm font-bold text-[#38BDF8]">Well Defended</span>
                </div>
                <div className="p-3 rounded-xl bg-[#070B1D]/80 border border-violet-500/15 text-center">
                  <span className="block text-xs text-[#B6C0D4] mb-1">Feedback</span>
                  <span className="text-sm font-bold text-[#8B5CF6]">Structured</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
