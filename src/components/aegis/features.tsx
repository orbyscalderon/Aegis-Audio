'use client'

import { motion } from 'framer-motion'
import { Shield, Zap, Eye, Cpu, Waves, Fingerprint } from 'lucide-react'

const features = [
  {
    icon: Shield,
    title: 'Modelo Híbrido CNN + AST',
    description: 'Arquitectura que combina ResNet para espectrogramas Mel y Audio Spectrogram Transformer para capturar dependencias temporales.',
    color: 'from-emerald-500 to-teal-500',
    shadowColor: 'shadow-emerald-500/20',
  },
  {
    icon: Waves,
    title: 'Detección de Inconsistencias de Fase',
    description: 'Análisis avanzado de errores de reconstrucción de señal típicos en decodificadores de Suno y Udio.',
    color: 'from-amber-500 to-orange-500',
    shadowColor: 'shadow-amber-500/20',
  },
  {
    icon: Zap,
    title: 'Análisis de Corte de Frecuencia',
    description: 'Detección de aliasing y ruido metálico por encima de 16kHz-18kHz, señal característica de IA generativa.',
    color: 'from-rose-500 to-pink-500',
    shadowColor: 'shadow-rose-500/20',
  },
  {
    icon: Fingerprint,
    title: 'Decodificador de Marcas de Agua',
    description: 'Sistema de esteganografía para identificar firmas digitales inaudibles embebidas por los modelos generativos.',
    color: 'from-violet-500 to-purple-500',
    shadowColor: 'shadow-violet-500/20',
  },
  {
    icon: Eye,
    title: 'Heatmap de Anomalías',
    description: 'Visualización espectral que resalta las zonas exactas del audio donde se detectan los artefactos más graves.',
    color: 'from-cyan-500 to-blue-500',
    shadowColor: 'shadow-cyan-500/20',
  },
  {
    icon: Cpu,
    title: 'Normalización LUFS',
    description: 'Todos los audios se normalizan a -14 LUFS y 44.1kHz, eliminando sesgos por volumen o calidad de masterización.',
    color: 'from-lime-500 to-green-500',
    shadowColor: 'shadow-lime-500/20',
  },
]

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
}

export function Features() {
  return (
    <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-4 py-1.5 text-sm font-medium text-emerald-600 mb-6">
            <Shield className="h-4 w-4" />
            Tecnología de Detección
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-4">
            Análisis Profundo de{' '}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Señal de Audio
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Nuestro motor de detección analiza múltiples dimensiones de la señal de audio 
            para identificar con precisión patrones generativos de IA.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={item}
              className="group relative rounded-2xl border border-border/50 bg-card p-6 hover:border-border hover:shadow-xl transition-all duration-300"
            >
              <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} shadow-lg ${feature.shadowColor} mb-5`}>
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-emerald-600 transition-colors">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
