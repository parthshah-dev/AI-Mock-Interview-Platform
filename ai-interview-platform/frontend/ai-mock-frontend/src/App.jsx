import { useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import FeatureOverview from './components/FeatureOverview'
import HowItWorks from './components/HowItWorks'
import WhyPrepBuddy from './components/WhyPrepBuddy'
import FAQ from './components/FAQ'
import CTASection from './components/CTASection'
import Footer from './components/Footer'
import DemoModal from './components/DemoModal'

export default function App() {
  const [demoOpen, setDemoOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#070B1D] text-[#F8FAFC] flex flex-col selection:bg-[#6545FF] selection:text-white">
      <Navbar />
      <main className="flex-1">
        <Hero onWatchDemo={() => setDemoOpen(true)} />
        <FeatureOverview />
        <HowItWorks />
        <WhyPrepBuddy />
        <FAQ />
        <CTASection />
      </main>
      <Footer />
      <DemoModal isOpen={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  )
}
