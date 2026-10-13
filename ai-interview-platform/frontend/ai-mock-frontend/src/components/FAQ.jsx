import { useState } from 'react'
import SectionHeading from './common/SectionHeading'

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0)

  const faqs = [
    {
      question: 'What is PrepBuddy?',
      answer:
        'PrepBuddy is an AI-powered mock interview platform designed to help technical professionals and students prepare for real-world hiring rounds through realistic question generation, adaptive follow-ups, project defense discussions, and rubric-based evaluations.',
    },
    {
      question: 'How does an AI mock interview work?',
      answer:
        'Once you choose your target role, difficulty, and job description, PrepBuddy dynamically generates interview questions tailored to that position. As you provide answers, the AI listens, evaluates your technical depth, and generates conversational follow-up questions just like a human interviewer.',
    },
    {
      question: 'Can I practice questions based on my resume?',
      answer:
        'Yes. You can upload your PDF resume, and PrepBuddy extracts your technical skills, work experience, education, and projects to craft personalized interview questions matched against specific job requirements.',
    },
    {
      question: 'Can I prepare for project-defense interviews?',
      answer:
        'Yes. PrepBuddy features dedicated Project Defense interviews where the AI scrutinizes projects from your resume, asking you to defend system architecture, technical trade-offs, scalability considerations, and your personal engineering contributions.',
    },
    {
      question: 'Can I answer questions using my voice?',
      answer:
        'Yes. PrepBuddy supports both voice-driven and text-based responses. You can speak into your microphone to record verbal answers, which are transcribed into text using AI speech recognition for natural interview simulations.',
    },
    {
      question: 'How is my interview performance evaluated?',
      answer:
        'Answers are scored across structured rubric criteria including technical accuracy, depth of reasoning, completeness, and clarity. After the session, you receive a detailed breakdown of strengths, weaknesses, and actionable suggestions.',
    },
    {
      question: 'Can I use my own Google Gemini API key?',
      answer:
        'Yes. PrepBuddy supports Bring Your Own Key (BYOK) for Google Gemini. You can securely configure your personal Gemini API key in settings. When active, your key is encrypted at rest and used for your AI operations without platform mock limits. Standard Google AI Studio quotas and billing apply to your key.',
    },
  ]

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? -1 : index)
  }

  return (
    <section id="faq" className="py-24 relative overflow-hidden bg-[#0B1025]/30 border-t border-violet-500/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="FAQ"
          title="Frequently Asked"
          gradientWord="Questions"
          description="Everything you need to know about preparing for technical rounds with PrepBuddy."
        />

        <div className="mt-14 space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx
            return (
              <div
                key={faq.question}
                className="rounded-2xl bg-[#0B1025]/85 border border-violet-500/20 overflow-hidden transition-colors hover:border-violet-500/40"
              >
                <button
                  type="button"
                  onClick={() => toggleFAQ(idx)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-inset cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="text-base sm:text-lg font-semibold text-[#F8FAFC]">
                    {faq.question}
                  </span>
                  <span
                    className={`ml-4 w-7 h-7 rounded-full bg-violet-600/15 border border-violet-500/30 flex items-center justify-center shrink-0 transition-transform duration-200 text-[#38BDF8] ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-sm sm:text-base text-[#B6C0D4] leading-relaxed border-t border-violet-500/10 animate-in fade-in duration-200">
                    {faq.answer}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
