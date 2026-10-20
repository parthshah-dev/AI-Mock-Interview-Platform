export default function QuickActionCard({
  title,
  description,
  buttonText,
  buttonVariant = 'primary',
  imageSrc,
  imageAlt,
  icon,
  iconBg = 'bg-orange-50 text-orange-500',
  onClick,
}) {
  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:border-violet-300 hover:shadow-md transition-all duration-200 relative overflow-hidden flex flex-col justify-between group">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex-1 pr-2 z-10">
          <div className="flex items-center gap-3 mb-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
              {icon}
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              {title}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mb-5 leading-relaxed">
            {description}
          </p>
          <button
            type="button"
            onClick={onClick}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${buttonVariant === 'primary'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-md shadow-violet-500/20 hover:shadow-lg hover:shadow-violet-500/30'
                : 'bg-white hover:bg-violet-50 text-violet-600 border border-violet-200 hover:border-violet-300 shadow-xs'
              }`}
          >
            <span>{buttonText}</span>
            <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
          </button>
        </div>

        {imageSrc && (
          <div className="w-full sm:w-48 md:w-52 lg:w-48 xl:w-56 h-36 sm:h-38 xl:h-40 shrink-0 flex items-center justify-center mt-3 sm:mt-0 select-none">
            <img
              src={imageSrc}
              alt={imageAlt || title}
              className="max-h-full max-w-full object-contain filter drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          </div>
        )}
      </div>
    </div>
  )
}
