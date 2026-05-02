'use client'

import { motion } from 'framer-motion'
import { Shield, Zap, Eye, Cpu, Waves, Fingerprint, Thermometer, Layers, FileText, Link2, GitBranch } from 'lucide-react'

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
    title: 'Inconsistencias de Fase',
    description: 'Análisis avanzado de errores de reconstrucción de señal típicos en decodificadores de Suno y Udio.',
    color: 'from-amber-500 to-orange-500',
    shadowColor: 'shadow-amber-500/20',
  },
  {
    icon: Zap,
    title: 'Análisis de Corte de Frecuencia',
    description: 'Detección de aliasing y ruido metálico por encima de 16kHz-18kHz, señal de IA generativa.',
    color: 'from-rose-500 to-pink-500',
    shadowColor: 'shadow-rose-500/20',
  },
  {
    icon: Fingerprint,
    title: 'Marcas de Agua & Esteganografía',
    description: 'Sistema de esteganografía para identificar firmas digitales inaudibles embebidas por modelos generativos.',
    color: 'from-violet-500 to-purple-500',
    shadowColor: 'shadow-violet-500/20',
  },
  {
    icon: Eye,
    title: 'Heatmap de Anomalías',
    description: 'Visualización espectral que resalta las zonas exactas donde se detectan artefactos graves.',
    color: 'from-cyan-500 to-blue-500',
    shadowColor: 'shadow-cyan-500/20',
  },
  {
    icon: Thermometer,
    title: 'Fatiga Biológica (Timbre)',
    description: 'Detecta la falta de variación vocal natural. La IA mantiene un timbre estático; los humanos cambian sutilmente.',
    color: 'from-rose-400 to-red-500',
    shadowColor: 'shadow-rose-400/20',
    badge: 'Nuevo',
  },
  {
    icon: Layers,
    title: 'Separación de Stems',
    description: 'Separa voz e instrumentos para analizar por separado. Detecta contenido híbrido: "Voz: Humana 90% | Pista: IA 99%".',
    color: 'from-orange-500 to-amber-500',
    shadowColor: 'shadow-orange-500/20',
    badge: 'Nuevo',
  },
  {
    icon: FileText,
    title: 'Residuo de Prompt (Letra)',
    description: 'Transcripción y análisis de patrones de rima predecibles, clichés y alucinaciones léxicas típicas de LLMs.',
    color: 'from-teal-500 to-cyan-500',
    shadowColor: 'shadow-teal-500/20',
    badge: 'Nuevo',
  },
  {
    icon: GitBranch,
    title: 'Huella del Modelo (Versión)',
    description: 'Identifica si es Suno v3, v3.5, Udio v1.2, v1.5 o RVC. Cada versión tiene firma de encoder única.',
    color: 'from-violet-500 to-fuchsia-500',
    shadowColor: 'shadow-violet-500/20',
    badge: 'Nuevo',
  },
  {
    icon: Link2,
    title: 'Certificado Blockchain',
    description: 'Cada verificación genera un registro inmutable en cadena de bloques con valor legal forense.',
    color: 'from-emerald-600 to-green-500',
    shadowColor: 'shadow-emerald-600/20',
    badge: 'Nuevo',
  },
  {
    icon: Cpu,
    title: 'Normalización LUFS',
    description: 'Todos los audios se normalizan a -14 LUFS y 44.1kHz, eliminando sesgos por volumen.',
    color: 'from-lime-500 to-green-500',
    shadowColor: 'shadow-lime-500/20',
  },
  {
    icon: Zap,
    title: 'Atribución Forense',
    description: 'No solo dice "es IA", sino quién la hizo: modelo, versión, preset de masterización.',
    color: 'from-amber-600 to-yellow-500',
    shadowColor: 'shadow-amber-600/20',
  },
]

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } }

export function Features() {
  return (
    <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-4 py-1.5 text-sm font-medium text-emerald-600 mb-6">
            <Shield className="h-4 w-4" />
            Super-IA de Detección
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-4">
            5 Módulos de{' '}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Análisis Avanzado
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Desde detección de fatiga biológica hasta certificados blockchain — el sistema más completo para proteger contenido musical.
          </p>
        </motion.div>

        <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <motion.div key={feature.title} variants={item} className="group relative rounded-2xl border border-border/50 bg-card p-6 hover:border-border hover:shadow-xl transition-all duration-300">
              {feature.badge && (
                <div className="absolute top-3 right-3">
                  <span className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-2.5 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                    {feature.badge}
                  </span>
                </div>
              )}
              <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} shadow-lg ${feature.shadowColor} mb-5`}>
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-emerald-600 transition-colors">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
