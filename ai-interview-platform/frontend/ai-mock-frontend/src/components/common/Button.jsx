export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  href,
  onClick,
  type = 'button',
  icon = null,
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-200 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B1D] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer'

  const sizes = {
    sm: 'text-xs px-3.5 py-2 gap-1.5',
    md: 'text-sm px-5 py-2.5 gap-2',
    lg: 'text-base px-6 py-3.5 gap-2.5 font-semibold',
  }

  const variants = {
    primary:
      'bg-gradient-to-r from-[#6545FF] to-[#8B5CF6] hover:from-[#5839ee] hover:to-[#7c4def] text-white shadow-lg shadow-violet-600/25 hover:shadow-violet-600/40 border border-violet-400/30 focus-visible:ring-[#8B5CF6]',
    secondary:
      'bg-[#0B1025]/80 hover:bg-[#131b3e] text-[#F8FAFC] border border-violet-500/25 hover:border-violet-400/50 backdrop-blur-md shadow-sm focus-visible:ring-[#38BDF8]',
    ghost:
      'text-[#B6C0D4] hover:text-white hover:bg-white/5 focus-visible:ring-[#8B5CF6]',
    cyan:
      'bg-gradient-to-r from-[#38BDF8] to-[#0284C7] hover:from-[#0EA5E9] hover:to-[#0369A1] text-slate-950 font-semibold shadow-lg shadow-sky-500/20 focus-visible:ring-[#38BDF8]',
  }

  const classes = `${baseStyles} ${sizes[size] || sizes.md} ${variants[variant] || variants.primary} ${className}`

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        onClick={(e) => {
          if (onClick) {
            onClick(e)
          }
        }}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <span>{children}</span>
      </a>
    )
  }

  return (
    <button type={type} onClick={onClick} className={classes} {...props}>
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </button>
  )
}
