'use client'

import { motion } from 'framer-motion'
import { Upload, Waves, BarChart3, Shield } from 'lucide-react'

const steps = [
  {
    icon: Upload,
    step: '01',
    title: 'Sube tu Audio',
    description: 'Arrastra y suelta tu archivo MP3, WAV, FLAC u OGG. El sistema lo normaliza automáticamente a -14 LUFS y 44.1kHz.',
  },
  {
    icon: Waves,
    step: '02',
    title: 'Análisis Espectral',
    description: 'Nuestro modelo híbrido CNN+AST analiza el espectrograma Mel, buscando artefactos de fase, aliasing y marcas de agua.',
  },
  {
    icon: BarChart3,
    step: '03',
    title: 'Atribución de Modelo',
    description: 'El sistema identifica si el audio fue generado por Suno v3/v3.5, Udio, RVC/Diff-SVC o si es producción humana.',
  },
  {
    icon: Shield,
    step: '04',
    title: 'Reporte Detallado',
    description: 'Recibe un score de probabilidad, atribución del modelo, y un heatmap espectral con las anomalías detectadas.',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/5 px-4 py-1.5 text-sm font-medium text-teal-600 mb-6">
            <Waves className="h-4 w-4" />
            Pipeline de Detección
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-4">
            Cómo Funciona{' '}
            <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
              Aegis Audio
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Un pipeline de análisis de 4 etapas que examina tu audio bajo el microscopio.
          </p>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="relative"
            >
              {/* Connector line */}
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-[calc(50%+40px)] w-[calc(100%-40px)] h-px bg-gradient-to-r from-border to-border/20" />
              )}
              
              <div className="text-center">
                <div className="relative inline-flex mb-6">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-card border border-border/50 shadow-lg mx-auto">
                    <step.icon className="h-8 w-8 text-emerald-600" />
                  </div>
                  <div className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 text-xs font-bold text-white shadow-lg shadow-emerald-600/30">
                    {step.step}
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
