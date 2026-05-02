'use client'

import { motion } from 'framer-motion'
import { Mic, Music, Guitar, Drum, Volume2, Shuffle, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { AnalysisResult } from '@/lib/store'

const stemIcons: Record<string, React.ElementType> = {
  'Voz / Lead': Mic,
  'Instrumental': Music,
  'Batería / Percusión': Drum,
  'Bajo': Guitar,
  'Mezcla / Master': Volume2,
}

function StemBar({ label, aiScore, humanScore, details, icon: Icon }: {
  label: string; aiScore: number; humanScore: number; details: string; icon: React.ElementType
}) {
  const isAI = aiScore > 60
  const isHybrid = aiScore > 30 && aiScore <= 60

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="rounded-xl border border-border/50 bg-card p-4"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${
          isAI ? 'bg-red-500/10' : isHybrid ? 'bg-amber-500/10' : 'bg-emerald-500/10'
        }`}>
          <Icon className={`h-4 w-4 ${isAI ? 'text-red-500' : isHybrid ? 'text-amber-500' : 'text-emerald-500'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground">{label}</p>
          <p className="text-[10px] text-muted-foreground truncate">{details}</p>
        </div>
        <Badge className={`text-xs px-2 py-0.5 shrink-0 ${
          isAI ? 'bg-red-500/10 text-red-600 border border-red-500/20' 
            : isHybrid ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
            : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
        }`}>
          {isAI ? 'IA' : isHybrid ? 'Híbrido' : 'Humano'}
        </Badge>
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">IA</span>
          <span className={`font-bold ${isAI ? 'text-red-500' : isHybrid ? 'text-amber-500' : 'text-emerald-500'}`}>
            {aiScore}%
          </span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${aiScore}%` }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className={`h-full rounded-full ${isAI ? 'bg-red-500' : isHybrid ? 'bg-amber-500' : 'bg-emerald-500'}`}
          />
        </div>
      </div>
    </motion.div>
  )
}

export function StemsTab({ result }: { result: AnalysisResult }) {
  const isHybrid = result.stemVerdict.toLowerCase().includes('híbrido') || result.stemVerdict.toLowerCase().includes('parcial')
  const isAllAI = result.stemVerdict.toLowerCase().includes('ambas capas generadas')
  const isAllHuman = result.stemVerdict.toLowerCase().includes('ambas capas')

  return (
    <div className="space-y-6">
      {/* Verdict Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex items-start gap-3 p-4 rounded-xl border ${
          isAllAI ? 'bg-red-500/5 border-red-500/20'
            : isHybrid ? 'bg-amber-500/5 border-amber-500/20'
            : 'bg-emerald-500/5 border-emerald-500/20'
        }`}
      >
        <Shuffle className={`h-5 w-5 shrink-0 mt-0.5 ${isAllAI ? 'text-red-500' : isHybrid ? 'text-amber-500' : 'text-emerald-500'}`} />
        <div>
          <p className={`text-sm font-semibold ${isAllAI ? 'text-red-500' : isHybrid ? 'text-amber-500' : 'text-emerald-500'}`}>
            {result.stemVerdict}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {isAllAI
              ? 'Todas las capas del audio muestran patrones consistentes con generación por IA.'
              : isHybrid
                ? 'Se detectó una mezcla de contenido humano y generado por IA en diferentes capas.'
                : 'Todas las capas analizadas muestran patrones de origen humano.'}
          </p>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-border/50 bg-card p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">Voz / Lead</p>
          <p className={`text-3xl font-bold ${result.voiceAiScore > 60 ? 'text-red-500' : result.voiceAiScore > 30 ? 'text-amber-500' : 'text-emerald-500'}`}>
            {result.voiceAiScore}%
          </p>
          <p className="text-[10px] text-muted-foreground mt-1">Probabilidad IA</p>
        </div>
        <div className="rounded-xl border border-border/50 bg-card p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">Instrumental</p>
          <p className={`text-3xl font-bold ${result.instrumentalAiScore > 60 ? 'text-red-500' : result.instrumentalAiScore > 30 ? 'text-amber-500' : 'text-emerald-500'}`}>
            {result.instrumentalAiScore}%
          </p>
          <p className="text-[10px] text-muted-foreground mt-1">Probabilidad IA</p>
        </div>
      </div>

      {/* Individual Stems */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Análisis por Capa</p>
        {result.stems.map((stem, i) => (
          <StemBar
            key={stem.label}
            label={stem.label}
            aiScore={stem.aiScore}
            humanScore={stem.humanScore}
            details={stem.details}
            icon={stemIcons[stem.label] || Music}
          />
        ))}
      </div>

      {/* Info */}
      <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/30">
        <Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          La separación de capas (stems) se realiza mediante un modelo de source separation. Los scores indican la probabilidad de que cada capa individual fue generada por IA. Un resultado "Híbrido" es común cuando productores usan pistas instrumentales de IA con voces grabadas en estudio.
        </p>
      </div>
    </div>
  )
}
