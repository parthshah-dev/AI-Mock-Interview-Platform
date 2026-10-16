export default function QuestionCountSlider({
  value = 10,
  onChange,
  min = 5,
  max = 20,
}) {
  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))

  return (
    <div className="w-full">
      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
        Number of Questions
      </label>

      <div className="flex items-center gap-4 sm:gap-5 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="w-11 h-11 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0 border border-violet-100/60">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <circle cx="12" cy="14" r="2" />
          </svg>
        </div>

        <div className="flex-1 min-w-0">
          <div className="relative flex items-center py-1">
            <input
              type="range"
              min={min}
              max={max}
              step={1}
              value={value}
              onChange={(e) => onChange(Number(e.target.value))}
              style={{
                background: `linear-gradient(to right, #7C3AED 0%, #6366F1 ${percentage}%, #F1F5F9 ${percentage}%, #F1F5F9 100%)`,
              }}
              className="w-full h-2 rounded-full appearance-none cursor-pointer focus:outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-600 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_2px_8px_rgba(109,40,217,0.4)] [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:transition-transform hover:[&::-webkit-slider-thumb]:scale-110 active:[&::-webkit-slider-thumb]:scale-95 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-violet-600 [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:shadow-[0_2px_8px_rgba(109,40,217,0.4)] [&::-moz-range-thumb]:cursor-pointer"
            />
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 px-1 mt-1">
            <span>{min}</span>
            <span>{max}</span>
          </div>
        </div>

        <div className="w-12 h-11 bg-white border border-slate-200/90 rounded-2xl flex items-center justify-center font-extrabold text-slate-900 text-base shadow-2xs shrink-0">
          {value}
        </div>
      </div>
    </div>
  )
}
