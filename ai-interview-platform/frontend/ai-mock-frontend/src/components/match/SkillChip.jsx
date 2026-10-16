export default function SkillChip({ skill, variant = 'matching', context, reason }) {
  const isMatching = variant === 'matching'

  return (
    <div
      title={isMatching ? context || undefined : reason || undefined}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all select-none ${
        isMatching
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100/70'
          : 'bg-rose-50 text-rose-700 border border-rose-200/80 hover:bg-rose-100/70'
      }`}
    >
      <span>{typeof skill === 'string' ? skill : skill?.skill || ''}</span>
      {isMatching ? (
        <svg className="w-3 h-3 text-emerald-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg className="w-3 h-3 text-rose-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      )}
    </div>
  )
}
