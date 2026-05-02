'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, Menu, X, ChevronRight, FolderOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAegisStore } from '@/lib/store'

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { currentView, setCurrentView, resetAnalysis } = useAegisStore()

  const handleNavClick = (view: 'home' | 'results' | 'library') => {
    if (view === 'home') resetAnalysis()
    setCurrentView(view)
    setMobileOpen(false)
  }

  const scrollToSection = (id: string) => {
    setMobileOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl"
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button onClick={() => handleNavClick('home')} className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-foreground leading-none">
              Aegis Audio
            </span>
            <span className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase">
              AI Detection
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          <button
            onClick={() => scrollToSection('features')}
            className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent"
          >
            Características
          </button>
          <button
            onClick={() => scrollToSection('how-it-works')}
            className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent"
          >
            Cómo Funciona
          </button>
          <button
            onClick={() => handleNavClick('library')}
            className={`px-3 py-2 text-sm font-medium transition-colors rounded-md hover:bg-accent ${
              currentView === 'library'
                ? 'text-emerald-600 hover:text-emerald-500'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Biblioteca
          </button>
          <button
            onClick={() => scrollToSection('pricing')}
            className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent"
          >
            Precios
          </button>
          {currentView === 'results' && (
            <button
              onClick={() => handleNavClick('results')}
              className="px-3 py-2 text-sm font-medium text-emerald-600 hover:text-emerald-500 transition-colors rounded-md hover:bg-emerald-50"
            >
              Resultados
            </button>
          )}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
          >
            Iniciar Sesión
          </Button>
          <Button
            size="sm"
            onClick={() => scrollToSection('analyze')}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/20"
          >
            Analizar Audio
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-md hover:bg-accent transition-colors"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border/40 bg-background/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              <button
                onClick={() => handleNavClick('library')}
                className={`block w-full text-left px-3 py-2.5 text-sm font-medium hover:bg-accent rounded-md transition-colors ${
                  currentView === 'library'
                    ? 'text-emerald-600'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Biblioteca
              </button>
              {['features', 'how-it-works', 'pricing'].map((section) => (
                <button
                  key={section}
                  onClick={() => scrollToSection(section)}
                  className="block w-full text-left px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors capitalize"
                >
                  {section === 'how-it-works' ? 'Cómo Funciona' : section === 'features' ? 'Características' : 'Precios'}
                </button>
              ))}
              <div className="pt-3 border-t border-border/40 space-y-2">
                <Button variant="ghost" size="sm" className="w-full">Iniciar Sesión</Button>
                <Button
                  size="sm"
                  onClick={() => scrollToSection('analyze')}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white"
                >
                  Analizar Audio
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
