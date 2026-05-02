'use client'

import { motion } from 'framer-motion'
import { Check, X, Zap, Shield, Crown } from 'lucide-react'
import { Button } from '@/components/ui/button'

const plans = [
  {
    name: 'Starter',
    icon: Zap,
    price: '$0',
    period: '/mes',
    description: 'Perfecto para productores que quieren probar la plataforma.',
    features: [
      { text: '5 análisis por mes', included: true },
      { text: 'Score de probabilidad básico', included: true },
      { text: 'Atribución de modelo', included: true },
      { text: 'Heatmap espectral', included: false },
      { text: 'API Access', included: false },
      { text: 'Análisis por lotes', included: false },
    ],
    cta: 'Comenzar Gratis',
    popular: false,
    gradient: 'from-gray-600 to-gray-700',
  },
  {
    name: 'Pro',
    icon: Shield,
    price: '$29',
    period: '/mes',
    description: 'Para productores profesionales y sellos discográficos.',
    features: [
      { text: '100 análisis por mes', included: true },
      { text: 'Score de probabilidad detallado', included: true },
      { text: 'Atribución de modelo completa', included: true },
      { text: 'Heatmap espectral interactivo', included: true },
      { text: 'API Access (REST)', included: true },
      { text: 'Análisis por lotes', included: false },
    ],
    cta: 'Comenzar Prueba',
    popular: true,
    gradient: 'from-emerald-600 to-teal-600',
  },
  {
    name: 'Enterprise',
    icon: Crown,
    price: '$99',
    period: '/mes',
    description: 'Para plataformas de distribución y streaming.',
    features: [
      { text: 'Análisis ilimitados', included: true },
      { text: 'Score de probabilidad avanzado', included: true },
      { text: 'Atribución de modelo completa', included: true },
      { text: 'Heatmap espectral interactivo', included: true },
      { text: 'API Access (REST + Webhooks)', included: true },
      { text: 'Análisis por lotes', included: true },
    ],
    cta: 'Contactar Ventas',
    popular: false,
    gradient: 'from-amber-600 to-orange-600',
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-4 py-1.5 text-sm font-medium text-emerald-600 mb-6">
            <Crown className="h-4 w-4" />
            Planes y Precios
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-4">
            Elige tu Plan de{' '}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Protección
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Desde productores independientes hasta plataformas de streaming.
          </p>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-3 max-w-5xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className={`relative rounded-2xl border bg-card p-8 transition-all duration-300 ${
                plan.popular 
                  ? 'border-emerald-500/50 shadow-2xl shadow-emerald-500/10 scale-105' 
                  : 'border-border/50 hover:border-border hover:shadow-lg'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-1 text-xs font-semibold text-white shadow-lg shadow-emerald-600/30">
                    Más Popular
                  </span>
                </div>
              )}

              <div className="mb-6">
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${plan.gradient} mb-4 shadow-lg`}>
                  <plan.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature.text} className="flex items-center gap-3 text-sm">
                    {feature.included ? (
                      <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : (
                      <X className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                    )}
                    <span className={feature.included ? 'text-foreground' : 'text-muted-foreground/50'}>
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                className={`w-full ${
                  plan.popular
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/20'
                    : ''
                }`}
                variant={plan.popular ? 'default' : 'outline'}
              >
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
