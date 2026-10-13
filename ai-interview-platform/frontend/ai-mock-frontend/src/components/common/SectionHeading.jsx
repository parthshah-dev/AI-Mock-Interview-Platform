export default function SectionHeading({
  badge,
  title,
  gradientWord,
  titleSuffix = '',
  description,
  align = 'center',
  className = '',
}) {
  const alignClasses = {
    center: 'text-center mx-auto items-center',
    left: 'text-left items-start',
  }

  return (
    <div className={`flex flex-col max-w-3xl ${alignClasses[align] || alignClasses.center} ${className}`}>
      {badge && (
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#0B1025]/90 border border-violet-500/30 text-[#8B5CF6] shadow-sm mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
          {badge}
        </div>
      )}
      <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#F8FAFC] leading-tight">
        {title}{' '}
        {gradientWord && (
          <span className="bg-gradient-to-r from-[#6545FF] via-[#8B5CF6] to-[#38BDF8] bg-clip-text text-transparent">
            {gradientWord}
          </span>
        )}{' '}
        {titleSuffix}
      </h2>
      {description && (
        <p className="mt-4 text-base sm:text-lg text-[#B6C0D4] leading-relaxed max-w-2xl">
          {description}
        </p>
      )}
    </div>
  )
}
