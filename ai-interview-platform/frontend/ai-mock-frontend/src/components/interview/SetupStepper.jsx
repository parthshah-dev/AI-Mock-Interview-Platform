export default function SetupStepper({ currentStep, onSelectStep, maxAccessibleStep = 4 }) {
  const steps = [
    { number: 1, label: 'Interview Type' },
    { number: 2, label: 'Resume & JD' },
    { number: 3, label: 'Preferences' },
    { number: 4, label: 'Review' },
  ]

  return (
    <div className="w-full py-2">
      <div className="flex items-center justify-between max-w-3xl mx-auto px-2">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.number
          const isActive = currentStep === step.number
          const isAccessible = step.number <= maxAccessibleStep

          return (
            <div key={step.number} className="flex items-center flex-1 last:flex-none">
              <button
                type="button"
                disabled={!isAccessible}
                onClick={() => isAccessible && onSelectStep(step.number)}
                className={`flex items-center gap-2.5 transition-all text-left group select-none ${
                  isAccessible ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                }`}
              >
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-all shadow-xs ${
                    isActive
                      ? 'bg-violet-600 text-white ring-4 ring-violet-100 shadow-violet-500/20'
                      : isCompleted
                      ? 'bg-violet-100 text-violet-700 hover:bg-violet-200'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {isCompleted ? (
                    <svg
                      className="w-4 h-4 stroke-[2.5]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    step.number
                  )}
                </div>
                <span
                  className={`text-xs sm:text-sm whitespace-nowrap transition-colors ${
                    isActive
                      ? 'font-bold text-slate-900'
                      : isCompleted
                      ? 'font-medium text-slate-700 group-hover:text-violet-700'
                      : 'font-normal text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </button>

              {index < steps.length - 1 && (
                <div className="flex-1 flex items-center justify-center px-2 sm:px-4">
                  <svg
                    className={`w-4 h-4 transition-colors ${
                      currentStep > step.number ? 'text-violet-400' : 'text-slate-300'
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
