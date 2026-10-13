export default function Footer({ onNavigate }) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-violet-500/15 bg-[#070B1D] pt-16 pb-12 text-[#B6C0D4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-violet-500/10">
          <div className="md:col-span-5 flex flex-col items-start">
            <a
              href="/"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  onNavigate('/')
                }
              }}
              className="flex items-center gap-3 mb-4 group focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-lg"
            >
              <img
                src="/logo.png"
                alt="PrepBuddy"
                className="h-9 w-auto object-contain transition-transform group-hover:scale-105"
              />
            </a>
            <p className="text-sm text-[#B6C0D4] max-w-sm leading-relaxed mb-4">
              AI-powered mock interviews, adaptive evaluations, and project defense designed to help you prepare smarter and land your dream tech role.
            </p>
            <p className="text-xs text-[#8E9BAE] max-w-sm">
              Note: AI-generated evaluations and follow-ups are intended for interview preparation and may occasionally produce minor inaccuracies.
            </p>
          </div>

          <div className="md:col-span-3 sm:col-span-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC] mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#why-prepbuddy" className="hover:text-white transition-colors">
                  Why PrepBuddy
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 sm:col-span-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC] mb-4">
              Get Started
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/register"
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault()
                      onNavigate('/register')
                    }
                  }}
                  className="hover:text-white transition-colors"
                >
                  Create Account
                </a>
              </li>
              <li>
                <a
                  href="/login"
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault()
                      onNavigate('/login')
                    }
                  }}
                  className="hover:text-white transition-colors"
                >
                  Sign In
                </a>
              </li>
              <li className="pt-2">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Systems Operational
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#8E9BAE] gap-4">
          <p>© {currentYear} PrepBuddy. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-white transition-colors">
              Platform Features
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              Help & FAQ
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
