'use client'

import { motion } from 'framer-motion'
import { FileText, Shield, MessageCircle, ShieldCheck, Scale, Bot, Mic, Lock, Store, Building, Users, Phone } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const areas = [
  {
    id: 'distribution',
    title: 'Distribución y Propiedad Intelectual',
    subtitle: 'Plataformas como H6M Distributions',
    icon: Store,
    gradient: 'from-emerald-600 to-teal-600',
    bgGlow: 'bg-emerald-500/5',
    features: [
      { icon: Shield, label: 'Filtro Anti-Spam', desc: 'Bloquea automáticamente canciones de Suno/Udio que intenten entrar a tiendas digitales como Spotify, Apple Music.' },
      { icon: Bot, label: 'Separador de Stems', desc: 'Identifica si el artista es real pero usó una pista de IA (Contenido Híbrido) para aplicar políticas diferenciadas.' },
      { icon: ShieldCheck, label: 'Sello de Autenticidad', desc: 'Genera un código único que certifica que el audio es 100% de origen humano, adjuntable al release.' },
    ],
  },
  {
    id: 'legal',
    title: 'Administrativa, Contable y Legal',
    subtitle: 'Bancos, firmas legales, auditorías',
    icon: Building,
    gradient: 'from-violet-600 to-purple-600',
    bgGlow: 'bg-violet-500/5',
    features: [
      { icon: Mic, label: 'Filtro de Auditoría de Voz', desc: 'Antes de autorizar un pago solicitado por nota de voz, el sistema confirma que no es un Deepfake vocal.' },
      { icon: FileText, label: 'Certificado Notarial Digital', desc: 'Documento PDF con validez legal que incluye Hash SHA-256 y probabilidad de IA, útil para juicios.' },
      { icon: Scale, label: 'Evidencia Forense', desc: 'Reporte detallado con cadena de custodia digital y sello de tiempo inmutable para procedimientos legales.' },
    ],
  },
  {
    id: 'citizen',
    title: 'Uso Ciudadano y Seguridad Personal',
    subtitle: 'Protección familiar contra estafas',
    icon: Users,
    gradient: 'from-amber-600 to-orange-600',
    bgGlow: 'bg-amber-500/5',
    features: [
      { icon: MessageCircle, label: 'Bot WhatsApp / Telegram', desc: 'El usuario reenvía cualquier audio y recibe un semáforo: 🟢 Real | 🟡 Sospechoso | 🔴 IA / Deepfake.' },
      { icon: Lock, label: 'Firewall de Voz', desc: 'Alerta en tiempo real sobre posibles estafas de secuestro virtual con voces clonadas de familiares.' },
      { icon: Phone, label: 'Validación de Llamadas', desc: 'Integración con PBX para verificar en tiempo real si una llamada entrante es de voz real o sintética.' },
    ],
  },
]

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.12 } } }
const item = { hidden: { opacity: 0, y: 25 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } }

export function ApplicationAreas() {
  return (
    <section id="areas" className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-4 py-1.5 text-sm font-medium text-emerald-600 mb-6">
            <Shield className="h-4 w-4" />
            SIVIO — Sistema Integrado
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-4">
            3 Áreas de{' '}
            <span className="bg-gradient-to-r from-emerald-600 via-violet-600 to-amber-600 bg-clip-text text-transparent">
              Aplicación
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Desde plataformas de distribución hasta protección familiar — Aegis Audio se adapta a cada industria.
          </p>
        </motion.div>

        <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true }} className="space-y-8">
          {areas.map((area) => (
            <motion.div key={area.id} variants={item}>
              <Card className="overflow-hidden">
                {/* Header */}
                <div className={`bg-gradient-to-r ${area.gradient} px-6 py-5`}>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                      <area.icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{area.title}</h3>
                      <p className="text-sm text-white/70">{area.subtitle}</p>
                    </div>
                  </div>
                </div>
                {/* Features */}
                <CardContent className="p-6">
                  <div className="grid gap-4 md:grid-cols-3">
                    {area.features.map((feat) => (
                      <div key={feat.label} className="rounded-xl border border-border/50 bg-card p-5 hover:border-border hover:shadow-md transition-all">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted/80 mb-3">
                          <feat.icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <h4 className="text-sm font-semibold text-foreground mb-1.5">{feat.label}</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">{feat.desc}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
