'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useAegisStore } from '@/lib/store'
import { Navbar } from '@/components/aegis/navbar'
import { Hero } from '@/components/aegis/hero'
import { Features } from '@/components/aegis/features'
import { HowItWorks } from '@/components/aegis/how-it-works'
import { AudioUpload } from '@/components/aegis/audio-upload'
import { AnalysisResults } from '@/components/aegis/analysis-results'
import { AudioLibrary } from '@/components/aegis/audio-library'
import { ApplicationAreas } from '@/components/aegis/application-areas'
import { Pricing } from '@/components/aegis/pricing'
import { Footer } from '@/components/aegis/footer'

export default function Home() {
  const { currentView } = useAegisStore()

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {currentView === 'results' ? (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="pt-16"
            >
              <AnalysisResults />
            </motion.div>
          ) : currentView === 'library' ? (
            <motion.div
              key="library"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <AudioLibrary />
            </motion.div>
          ) : (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Hero />
              <Features />
              <HowItWorks />
              <ApplicationAreas />
              <AudioUpload />
              <Pricing />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  )
}
