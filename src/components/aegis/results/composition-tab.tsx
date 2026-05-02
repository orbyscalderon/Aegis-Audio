'use client'

import { motion } from 'framer-motion'
import { Activity, Thermometer, Timer, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import type { AnalysisResult } from '@/lib/store'

function MiniBar({ label, value, icon: Icon, color, desc }: {
  label: string; value: number; icon: React.ElementType; color: string; desc: string
}) {
  const isBad = value > 65, isMid = value > 35
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`h-3.5 w-3.5 ${color}`} />
          <span className="text-xs font-medium">{label}</span>
        </div>
        <span className={`text-xs font-bold ${isBad ? 'text-red-500' : isMid ? 'text-amber-500' : 'text-emerald-500'}`}>
          {value}%
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8 }}
          className={`h-full rounded-full ${isBad ? 'bg-red-500' : isMid ? 'bg-amber-500' : 'bg-emerald-500'}`}
        />
      </div>
      <p className="text-[10px] text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  )
}

export function CompositionTab({ result }: { result: AnalysisResult }) {
  const isAI = result.timbreFatigueScore > 60
  const verdict = result.timbreFatigueScore > 70
    ? { label: 'Timbre estático — patrón AI detectado', color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20', icon: AlertTriangle }
    : result.timbreFatigueScore > 40
      ? { label: 'Variación parcial — posible post-procesamiento', color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/20', icon: Activity }
      : { label: 'Fatiga biológica natural detectada', color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/20', icon: CheckCircle2 }
  const VerdictIcon = verdict.icon

  return (
    <div className="space-y-6">
      {/* Verdict */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex items-center gap-3 p-4 rounded-xl border ${verdict.bg}`}
      >
        <VerdictIcon className={`h-5 w-5 shrink-0 ${verdict.color}`} />
        <div>
          <p className={`text-sm font-semibold ${verdict.color}`}>{verdict.label}</p>
          <p className="text-xs text-muted-foreground">
            {isAI
              ? 'La voz mantiene un brillo y calidez constantes — sin la fatiga natural de un cantante humano.'
              : 'Se detectan variaciones sutiles de timbre consistentes con la fatiga biológica vocal.'}
          </p>
        </div>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Scores */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4 text-rose-500" />
              Métricas de Composición
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <MiniBar
              label="Fatiga Biológica (Timbre)"
              value={result.timbreFatigueScore}
              icon={Thermometer}
              color="text-rose-500"
              desc="0% = fatiga natural (humano) · 100% = timbre estático (IA)"
            />
            <MiniBar
              label="Variación Interpretativa"
              value={result.variationScore}
              icon={Activity}
              color="text-violet-500"
              desc="Micro-variaciones en ritmo, dinámica y articulación."
            />
            <MiniBar
              label="Drift Rítmico"
              value={result.driftScore}
              icon={Timer}
              color="text-amber-500"
              desc="Desviaciones naturales del tempo. IA suele ser perfecta = 0%"
            />
          </CardContent>
        </Card>

        {/* Timbre Evolution Chart */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-cyan-500" />
              Evolución del Timbre a lo largo del track
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {['brightness', 'warmth', 'consistency'].map((metric) => (
                <div key={metric}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                      {metric === 'brightness' ? 'Brillo' : metric === 'warmth' ? 'Calidez' : 'Consistencia'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted-foreground">
                        {metric === 'consistency' ? (isAI ? '→ Plano (IA)' : '↘ Decae (Humano)') : ''}
                      </span>
                    </div>
                  </div>
                  <div className="h-16 rounded-lg bg-muted/50 overflow-hidden relative">
                    <svg viewBox="0 0 100 40" className="w-full h-full" preserveAspectRatio="none">
                      <polyline
                        fill="none"
                        stroke={metric === 'brightness' ? '#f59e0b' : metric === 'warmth' ? '#ef4444' : '#14b8a6'}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={result.timbreData.map((p, i) => {
                          const x = (i / (result.timbreData.length - 1)) * 100
                          const y = 40 - (p[metric as keyof typeof p] as number) * 36 - 2
                          return `${x},${y}`
                        }).join(' ')}
                      />
                    </svg>
                    {/* Zone indicators */}
                    <div className="absolute left-2 top-1 text-[8px] text-muted-foreground/50">100%</div>
                    <div className="absolute left-2 bottom-1 text-[8px] text-muted-foreground/50">0%</div>
                    <div className="absolute right-2 bottom-1 text-[8px] text-muted-foreground/50">
                      {Math.round(result.duration)}s
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Insight */}
      <div className="rounded-xl border border-border/50 bg-muted/20 p-4">
        <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Insight del Análisis</p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {isAI
            ? `La evolución del timbre muestra una línea <strong>plana y constante</strong> en brillo y calidez durante los ${Math.round(result.duration)}s del track. Un cantante humano presenta variaciones causadas por fatiga vocal, cambios de respiración y emoción. La IA genera un modelo matemático estático que no replica estos micro-cambios.`
            : `Se observa una <strong>evolución orgánica del timbre</strong> con decaimiento natural de brillo y fluctuaciones de calidez consistentes con fatiga biológica. Las variaciones interpretativas (${result.variationScore}%) y el drift rítmico (${result.driftScore}%) refuerzan el origen humano.`}
        </p>
      </div>
    </div>
  )
}
